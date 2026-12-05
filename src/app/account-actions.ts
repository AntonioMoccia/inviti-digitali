'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { checkPassword, hashPassword } from '@/lib/auth';
import type { FormState } from '@/components/InviteForm';
import { clearFailures, isBlocked, recordFailure } from '@/lib/rate-limit';
import { SESSION_COOKIE } from '@/lib/session';
import { createSession, createUser, deleteSession, findUserByEmail } from '@/lib/users';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

async function startSession(userId: string): Promise<void> {
  const token = await createSession(userId);
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 30,
  });
}

async function clientKey(prefix: string): Promise<string> {
  const h = await headers();
  return `${prefix}:${(h.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'sconosciuto'}`;
}

export async function register(_prev: FormState, f: FormData): Promise<FormState> {
  const key = await clientKey('registrazione');
  if (isBlocked(key)) return { error: 'Troppi tentativi. Riprova tra dieci minuti.' };
  const name = String(f.get('name') ?? '').trim().slice(0, 60);
  const email = String(f.get('email') ?? '').trim().toLowerCase().slice(0, 160);
  const password = String(f.get('password') ?? '');
  if (!name) return { error: 'Scrivi il tuo nome.' };
  if (!EMAIL.test(email)) return { error: 'L’indirizzo email non è valido.' };
  if (password.length < 8 || password.length > 200) return { error: 'La password deve avere almeno 8 caratteri.' };
  if (f.get('adult') !== 'on') return { error: 'Per registrarti devi avere almeno 18 anni e accettare termini e privacy.' };
  const user = await createUser(email, name, hashPassword(password));
  if (!user) {
    recordFailure(key);
    return { error: 'Esiste già un account con questa email. Accedi.' };
  }
  await startSession(user.id);
  redirect('/dashboard');
}

export async function signIn(_prev: FormState, f: FormData): Promise<FormState> {
  const key = await clientKey('accesso');
  if (isBlocked(key)) return { error: 'Troppi tentativi. Riprova tra dieci minuti.' };
  const email = String(f.get('email') ?? '').trim().toLowerCase().slice(0, 160);
  const password = String(f.get('password') ?? '').slice(0, 200);
  const user = EMAIL.test(email) ? await findUserByEmail(email) : undefined;
  // Stesso messaggio per email sconosciuta e password errata: non si rivela chi è registrato.
  if (!user || !checkPassword(password, user.passwordHash)) {
    recordFailure(key);
    return { error: 'Email o password non corretti.' };
  }
  clearFailures(key);
  await startSession(user.id);
  redirect('/dashboard');
}

export async function signOut(): Promise<void> {
  const jar = await cookies();
  await deleteSession(jar.get(SESSION_COOKIE)?.value);
  jar.delete(SESSION_COOKIE);
  redirect('/');
}
