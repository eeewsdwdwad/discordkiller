import {
  KeyHelper,
  SignalProtocolAddress,
  SessionBuilder,
  SessionCipher,
  MessageType,
} from '@privacyresearch/libsignal-protocol-typescript';
import { encryptionStorage } from './storage';
import type { KeyBundle, StoredIdentityKey, StoredPreKey, StoredSignedPreKey } from './types';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

class EncryptionService {
  private deviceId: string | null = null;
  private registrationId: number | null = null;

  async initialize(userId: string): Promise<void> {
    await encryptionStorage.init();

    // Generate device ID if not exists
    this.deviceId = localStorage.getItem('deviceId');
    if (!this.deviceId) {
      this.deviceId = this.generateDeviceId();
      localStorage.setItem('deviceId', this.deviceId);
    }

    // Check if keys exist
    const identityKey = await encryptionStorage.getIdentityKey(this.deviceId);
    if (!identityKey) {
      await this.generateAndUploadKeys(userId);
    } else {
      this.registrationId = identityKey.registrationId;
    }
  }

  private generateDeviceId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  async generateAndUploadKeys(userId: string): Promise<void> {
    if (!this.deviceId) throw new Error('Device ID not initialized');

    // Generate identity key pair
    const identityKeyPair = await KeyHelper.generateIdentityKeyPair();
    this.registrationId = KeyHelper.generateRegistrationId();

    // Generate pre-keys (100 keys)
    const preKeys = await Promise.all(
      Array.from({ length: 100 }, (_, i) => KeyHelper.generatePreKey(i + 1))
    );

    // Generate signed pre-key
    const signedPreKey = await KeyHelper.generateSignedPreKey(
      identityKeyPair,
      1
    );

    // Store locally
    const identityKey: StoredIdentityKey = {
      publicKey: this.arrayBufferToBase64(identityKeyPair.pubKey),
      privateKey: this.arrayBufferToBase64(identityKeyPair.privKey),
      registrationId: this.registrationId,
    };

    await encryptionStorage.storeIdentityKey(this.deviceId, identityKey);

    const storedPreKeys: StoredPreKey[] = preKeys.map((key) => ({
      keyId: key.keyId,
      publicKey: this.arrayBufferToBase64(key.keyPair.pubKey),
      privateKey: this.arrayBufferToBase64(key.keyPair.privKey),
    }));

    await encryptionStorage.storePreKeys(storedPreKeys);

    const storedSignedPreKey: StoredSignedPreKey = {
      keyId: signedPreKey.keyId,
      publicKey: this.arrayBufferToBase64(signedPreKey.keyPair.pubKey),
      privateKey: this.arrayBufferToBase64(signedPreKey.keyPair.privKey),
      signature: this.arrayBufferToBase64(signedPreKey.signature),
    };

    await encryptionStorage.storeSignedPreKey(storedSignedPreKey);

    // Upload to server
    const token = localStorage.getItem('token');
    await axios.post(
      `${API_URL}/encryption/keys`,
      {
        deviceId: this.deviceId,
        identityKey: {
          publicKey: identityKey.publicKey,
          privateKey: identityKey.privateKey,
          registrationId: this.registrationId,
        },
        preKeys: storedPreKeys.map((k) => ({
          keyId: k.keyId,
          publicKey: k.publicKey,
        })),
        signedPreKey: {
          keyId: storedSignedPreKey.keyId,
          publicKey: storedSignedPreKey.publicKey,
          signature: storedSignedPreKey.signature,
        },
      },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
  }

  private arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  private base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  }

  getDeviceId(): string | null {
    return this.deviceId;
  }

  getRegistrationId(): number | null {
    return this.registrationId;
  }
}

export const encryptionService = new EncryptionService();
