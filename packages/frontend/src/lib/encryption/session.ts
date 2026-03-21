import {
  SignalProtocolAddress,
  SessionBuilder,
  SessionCipher,
} from '@privacyresearch/libsignal-protocol-typescript';
import { encryptionStorage } from './storage';
import type { KeyBundle } from './types';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export class SessionManager {
  private async getKeyBundle(userId: string, deviceId: string): Promise<KeyBundle> {
    const token = localStorage.getItem('token');
    const response = await axios.get(
      `${API_URL}/encryption/keys/${userId}/${deviceId}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return response.data;
  }

  async buildSession(recipientId: string, recipientDeviceId: string): Promise<void> {
    const address = new SignalProtocolAddress(recipientId, parseInt(recipientDeviceId));

    // Check if session already exists
    const existingSession = await encryptionStorage.getSession(address.toString());
    if (existingSession) {
      return;
    }

    // Fetch recipient's key bundle
    const keyBundle = await this.getKeyBundle(recipientId, recipientDeviceId);

    // Build session
    const sessionBuilder = new SessionBuilder(
      encryptionStorage as any,
      address
    );

    await sessionBuilder.processPreKey({
      registrationId: keyBundle.registrationId,
      identityKey: this.base64ToArrayBuffer(keyBundle.identityKey),
      signedPreKey: {
        keyId: keyBundle.signedPreKey.keyId,
        publicKey: this.base64ToArrayBuffer(keyBundle.signedPreKey.publicKey),
        signature: this.base64ToArrayBuffer(keyBundle.signedPreKey.signature),
      },
      preKey: {
        keyId: keyBundle.preKey.keyId,
        publicKey: this.base64ToArrayBuffer(keyBundle.preKey.publicKey),
      },
    });
  }

  async encryptMessage(
    recipientId: string,
    recipientDeviceId: string,
    message: string
  ): Promise<{ type: number; body: string }> {
    const address = new SignalProtocolAddress(recipientId, parseInt(recipientDeviceId));

    // Ensure session exists
    await this.buildSession(recipientId, recipientDeviceId);

    const sessionCipher = new SessionCipher(
      encryptionStorage as any,
      address
    );

    const ciphertext = await sessionCipher.encrypt(
      this.stringToArrayBuffer(message)
    );

    return {
      type: ciphertext.type,
      body: this.arrayBufferToBase64(ciphertext.body!),
    };
  }

  async decryptMessage(
    senderId: string,
    senderDeviceId: string,
    type: number,
    body: string
  ): Promise<string> {
    const address = new SignalProtocolAddress(senderId, parseInt(senderDeviceId));

    const sessionCipher = new SessionCipher(
      encryptionStorage as any,
      address
    );

    const plaintext = await sessionCipher.decryptPreKeyWhisperMessage(
      this.base64ToArrayBuffer(body),
      'binary'
    );

    return this.arrayBufferToString(plaintext);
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

  private stringToArrayBuffer(str: string): ArrayBuffer {
    const encoder = new TextEncoder();
    return encoder.encode(str).buffer;
  }

  private arrayBufferToString(buffer: ArrayBuffer): string {
    const decoder = new TextDecoder();
    return decoder.decode(buffer);
  }
}

export const sessionManager = new SessionManager();
