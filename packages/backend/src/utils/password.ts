import bcrypt from 'bcrypt';

/**
 * Number of salt rounds for bcrypt hashing.
 * 12 rounds provides a good balance between security and performance.
 */
const SALT_ROUNDS = 12;

/**
 * Hash a plain text password using bcrypt.
 *
 * @param password - Plain text password to hash
 * @returns Promise resolving to the hashed password
 *
 * @example
 * const hash = await hashPassword('mypassword123');
 * // Returns: $2b$12$...
 */
export const hashPassword = async (password: string): Promise<string> => {
  return bcrypt.hash(password, SALT_ROUNDS);
};

/**
 * Compare a plain text password with a bcrypt hash.
 *
 * @param password - Plain text password to verify
 * @param hash - Bcrypt hash to compare against
 * @returns Promise resolving to true if password matches, false otherwise
 *
 * @example
 * const isValid = await comparePassword('mypassword123', storedHash);
 * if (isValid) {
 *   // Password is correct
 * }
 */
export const comparePassword = async (
  password: string,
  hash: string
): Promise<boolean> => {
  return bcrypt.compare(password, hash);
};
