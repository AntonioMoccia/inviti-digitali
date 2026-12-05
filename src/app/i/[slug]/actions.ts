'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { accessToken, checkPassword, cookieName } from '@/lib/auth';
import { getInvite, isExpired } from '@/lib/invites';
import { clearFailures, isBlocked, recordFailure } from '@/lib/rate-limit';

export interface UnlockState {
  error?: string;
}

export async function unlock(slug: string, _prev: UnlockState, formData: FormData): Promise<UnlockState> {
  const invite = await getInvite(slug);
  if (!invite || invite.status !== 'published' || !invite.passwordHash || isExpired(invite)) return { error: 'Questo invito non è disponibile.' };

  const h = await headers();
  const ip = (h.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'sconosciuto';
  const key = `${slug}:${ip}`;
  if (isBlocked(key)) return { error: 'Troppi tentativi. Riprova tra dieci minuti.' };

  const password = String(formData.get('password') ?? '').trim();
  if (!password || password.length > 200 || !checkPassword(password, invite.passwordHash)) {
    recordFailure(key);
    return { error: 'Password non corretta. Controlla il messaggio con cui hai ricevuto l’invito.' };
  }

  clearFailures(key);
  const jar = await cookies();
  jar.set(cookieName(slug), accessToken(invite), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: `/i/${slug}`,
    maxAge: 60 * 60 * 24 * 30,
  });
  redirect(`/i/${slug}`);
}
