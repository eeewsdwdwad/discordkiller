export interface KeyBundle {
  identityKey: string;
  registrationId: number;
  preKey: {
    keyId: number;
    publicKey: string;
  };
  signedPreKey: {
    keyId: number;
    publicKey: string;
    signature: string;
  };
}

export interface DeviceInfo {
  deviceId: string;
  registrationId: number;
}

export interface EncryptedMessage {
  type: number;
  body: string;
  registrationId: number;
}

export interface StoredIdentityKey {
  publicKey: string;
  privateKey: string;
  registrationId: number;
}

export interface StoredPreKey {
  keyId: number;
  publicKey: string;
  privateKey: string;
}

export interface StoredSignedPreKey {
  keyId: number;
  publicKey: string;
  privateKey: string;
  signature: string;
}
