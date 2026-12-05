import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import type { Invite } from './types';

function secret(): string {
  const value = process.env.INVITE_SECRET;
  if (value && value.length >= 32) return value;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('INVITE_SECRET mancante o troppo corta: impostala nelle variabili di ambiente (vedi .env.example).');
  }
  return 'chiave-solo-per-sviluppo-locale-non-usare-in-produzione';
}

export function cookieName(slug: string): string {
  return `inv_${slug.replace(/[^a-z0-9-]/gi, '')}`;
}

/** Confronta la password con l'impronta scrypt salvata nell'invito. */
export function checkPassword(password: string, stored: string): boolean {
  const [scheme, saltHex, hashHex] = stored.split(':');
  if (scheme !== 'scrypt' || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, 'hex');
  const actual = scryptSync(password.normalize('NFKC'), Buffer.from(saltHex, 'hex'), expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

/**
 * Valore del cookie di accesso. Dipende dall'impronta della password:
 * se cambi la password, tutti i vecchi accessi smettono di valere.
 */
export function accessToken(invite: Invite): string {
  return createHmac('sha256', secret()).update(`${invite.slug}:${invite.passwordHash ?? ''}`).digest('hex');
}

export function isValidToken(invite: Invite, token: string | undefined): boolean {
  if (!token) return false;
  const expected = Buffer.from(accessToken(invite), 'hex');
  const actual = Buffer.from(token, 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

/** Impronta scrypt di una password, da salvare al posto della password. */
export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  return `scrypt:${salt.toString('hex')}:${scryptSync(password.normalize('NFKC'), salt, 32).toString('hex')}`;
}

/* ---- Pannello di amministrazione ---- */

export const ADMIN_COOKIE = 'admin_session';

function adminHash(): string {
  const value = process.env.ADMIN_PASSWORD_HASH;
  if (!value) throw new Error('ADMIN_PASSWORD_HASH mancante: generala con "npm run hash" e impostala nelle variabili di ambiente.');
  return value;
}

export function checkAdminPassword(password: string): boolean {
  return checkPassword(password, adminHash());
}

/** Il valore del cookie dipende dall'impronta: cambiando la password del pannello, le sessioni aperte decadono. */
export function adminToken(): string {
  return createHmac('sha256', secret()).update(`admin:${adminHash()}`).digest('hex');
}

export function isValidAdminToken(token: string | undefined): boolean {
  if (!token) return false;
  const expected = Buffer.from(adminToken(), 'hex');
  const actual = Buffer.from(token, 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
