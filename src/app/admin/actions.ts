'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { ADMIN_COOKIE, adminToken, checkAdminPassword, isValidAdminToken } from '@/lib/auth';
import { parseInvite, parseInvitePassword } from '@/lib/invite-input';
import { createInvite, deleteInvite, setStatus, updateInvite } from '@/lib/invites';
import { clearFailures, isBlocked, recordFailure } from '@/lib/rate-limit';

import type { FormState } from '@/components/InviteForm';

/** Ogni azione del pannello richiama questo controllo: senza sessione valida si torna al login. */
async function requireAdmin(): Promise<void> {
  const jar = await cookies();
  if (!isValidAdminToken(jar.get(ADMIN_COOKIE)?.value)) redirect('/admin/login');
}

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const h = await headers();
  const key = `admin:${(h.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'sconosciuto'}`;
  if (isBlocked(key)) return { error: 'Troppi tentativi. Riprova tra dieci minuti.' };
  const password = String(formData.get('password') ?? '');
  if (!password || password.length > 200 || !checkAdminPassword(password)) {
    recordFailure(key);
    return { error: 'Password non corretta.' };
  }
  clearFailures(key);
  const jar = await cookies();
  jar.set(ADMIN_COOKIE, adminToken(), {
    httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/admin', maxAge: 60 * 60 * 12,
  });
  redirect('/admin');
}

export async function logout(): Promise<void> {
  const jar = await cookies();
  jar.delete({ name: ADMIN_COOKIE, path: '/admin' });
  redirect('/admin/login');
}

export async function create(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const input = parseInvite(formData);
  if (typeof input === 'string') return { error: input };
  const pw = parseInvitePassword(formData);
  if (pw.error) return { error: pw.error };
  const slug = await createInvite(input, pw.hash ?? null, { id: null, status: 'published' });
  redirect(`/admin/${slug}?creato=1`);
}

export async function update(slug: string, _prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const input = parseInvite(formData);
  if (typeof input === 'string') return { error: input };
  const pw = parseInvitePassword(formData);
  if (pw.error) return { error: pw.error };
  await updateInvite(slug, input, pw.hash);
  redirect(`/admin/${slug}?salvato=1`);
}

export async function remove(slug: string, _prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  if (formData.get('confirm') !== 'on') return { error: 'Spunta la casella per confermare l’eliminazione.' };
  await deleteInvite(slug);
  redirect('/admin');
}

/** Attiva o sospende il link pubblico di un invito. */
export async function publish(slug: string, on: boolean): Promise<void> {
  await requireAdmin();
  await setStatus(slug, on ? 'published' : 'draft');
  redirect(`/admin/${slug}?salvato=1`);
}
