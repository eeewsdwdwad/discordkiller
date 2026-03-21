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

export interface EncryptedMessage {
  type: number;
  body: string;
  registrationId: number;
}

export interface DeviceInfo {
  deviceId: string;
  registrationId: number;
}
