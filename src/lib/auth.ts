import crypto from 'crypto';

/**
 * Hashes a plain-text password using SHA-256 and the system session secret as salt.
 */
export function hashPassword(password: string): string {
  const salt = process.env.SESSION_SECRET || 'default-ralix-cyber-salt-key';
  return crypto.createHmac('sha256', salt).update(password).digest('hex');
}
