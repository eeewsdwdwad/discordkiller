import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import crypto from 'crypto';
import prisma from '../../config/database.js';
import { hashPassword } from '../../utils/password.js';

const APP_NAME = 'NEXUS';
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || crypto.randomBytes(32).toString('hex');

/**
 * Encrypt TOTP secret for storage
 */
function encryptSecret(secret: string): string {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY.slice(0, 64), 'hex'), iv);
  let encrypted = cipher.update(secret, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return iv.toString('hex') + ':' + encrypted;
}

/**
 * Decrypt TOTP secret from storage
 */
function decryptSecret(encryptedSecret: string): string {
  const parts = encryptedSecret.split(':');
  const iv = Buffer.from(parts[0], 'hex');
  const encrypted = parts[1];
  const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY.slice(0, 64), 'hex'), iv);
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}

/**
 * Generate backup codes
 */
export function generateBackupCodes(count: number = 10): string[] {
  const codes: string[] = [];
  for (let i = 0; i < count; i++) {
    const code = crypto.randomBytes(4).toString('hex').toUpperCase();
    codes.push(code);
  }
  return codes;
}

/**
 * Hash backup codes for storage
 */
export async function hashBackupCodes(codes: string[]): Promise<string[]> {
  return Promise.all(codes.map(code => hashPassword(code)));
}

/**
 * Generate TOTP secret and QR code
 */
export async function generateTOTPSecret(userId: string, email: string) {
  const secret = speakeasy.generateSecret({
    name: `${APP_NAME} (${email})`,
    issuer: APP_NAME,
    length: 32,
  });

  const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url!);

  return {
    secret: secret.base32,
    qrCode: qrCodeUrl,
  };
}

/**
 * Verify TOTP token
 */
export function verifyTOTP(secret: string, token: string): boolean {
  return speakeasy.totp.verify({
    secret,
    encoding: 'base32',
    token,
    window: 2, // Allow 2 time steps before/after for clock drift
  });
}

/**
 * Setup 2FA for user
 */
export async function setup2FA(userId: string, email: string) {
  const { secret, qrCode } = await generateTOTPSecret(userId, email);
  const backupCodes = generateBackupCodes();
  const hashedBackupCodes = await hashBackupCodes(backupCodes);

  const encryptedSecret = encryptSecret(secret);

  // Create or update 2FA record (not enabled yet)
  await prisma.twoFactorAuth.upsert({
    where: { userId },
    create: {
      userId,
      secret: encryptedSecret,
      enabled: false,
      backupCodes: hashedBackupCodes,
    },
    update: {
      secret: encryptedSecret,
      enabled: false,
      backupCodes: hashedBackupCodes,
    },
  });

  return {
    secret,
    qrCode,
    backupCodes, // Return plain codes for user to save
  };
}

/**
 * Enable 2FA after verification
 */
export async function enable2FA(userId: string, token: string): Promise<boolean> {
  const twoFA = await prisma.twoFactorAuth.findUnique({
    where: { userId },
  });

  if (!twoFA) {
    throw new Error('2FA not set up');
  }

  const secret = decryptSecret(twoFA.secret);
  const isValid = verifyTOTP(secret, token);

  if (isValid) {
    await prisma.twoFactorAuth.update({
      where: { userId },
      data: { enabled: true },
    });
  }

  return isValid;
}

/**
 * Disable 2FA
 */
export async function disable2FA(userId: string): Promise<void> {
  await prisma.twoFactorAuth.delete({
    where: { userId },
  });
}

/**
 * Verify 2FA token during login
 */
export async function verify2FAToken(userId: string, token: string): Promise<boolean> {
  const twoFA = await prisma.twoFactorAuth.findUnique({
    where: { userId },
  });

  if (!twoFA || !twoFA.enabled) {
    return false;
  }

  const secret = decryptSecret(twoFA.secret);
  return verifyTOTP(secret, token);
}

/**
 * Verify backup code
 */
export async function verifyBackupCode(userId: string, code: string): Promise<boolean> {
  const twoFA = await prisma.twoFactorAuth.findUnique({
    where: { userId },
  });

  if (!twoFA || !twoFA.enabled) {
    return false;
  }

  // Check if code matches any backup code
  const bcrypt = await import('bcrypt');
  for (let i = 0; i < twoFA.backupCodes.length; i++) {
    const isMatch = await bcrypt.compare(code, twoFA.backupCodes[i]);
    if (isMatch) {
      // Remove used backup code
      const updatedCodes = twoFA.backupCodes.filter((_, index) => index !== i);
      await prisma.twoFactorAuth.update({
        where: { userId },
        data: { backupCodes: updatedCodes },
      });
      return true;
    }
  }

  return false;
}

/**
 * Generate new backup codes
 */
export async function regenerateBackupCodes(userId: string): Promise<string[]> {
  const twoFA = await prisma.twoFactorAuth.findUnique({
    where: { userId },
  });

  if (!twoFA || !twoFA.enabled) {
    throw new Error('2FA not enabled');
  }

  const backupCodes = generateBackupCodes();
  const hashedBackupCodes = await hashBackupCodes(backupCodes);

  await prisma.twoFactorAuth.update({
    where: { userId },
    data: { backupCodes: hashedBackupCodes },
  });

  return backupCodes;
}

/**
 * Check if user has 2FA enabled
 */
export async function is2FAEnabled(userId: string): Promise<boolean> {
  const twoFA = await prisma.twoFactorAuth.findUnique({
    where: { userId },
  });

  return twoFA?.enabled || false;
}
