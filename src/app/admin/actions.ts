'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { ADMIN_COOKIE, adminToken, checkAdminPassword, hashPassword, isValidAdminToken } from '@/lib/auth';
import { createInvite, deleteInvite, updateInvite, type InviteInput } from '@/lib/invites';
import { clearFailures, isBlocked, recordFailure } from '@/lib/rate-limit';
import type { ProgramIcon, ProgramItem, ThemeId } from '@/lib/types';

export interface FormState {
  error?: string;
}

const THEMES: ThemeId[] = ['sipario', 'busta', 'glitter'];
const ICONS: ProgramIcon[] = ['brindisi', 'cena', 'torta', 'ballo'];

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

const text = (f: FormData, k: string, max: number) => String(f.get(k) ?? '').trim().slice(0, max);

function parse(f: FormData): InviteInput | string {
  const theme = text(f, 'theme', 20) as ThemeId;
  if (!THEMES.includes(theme)) return 'Scegli un tema.';
  const firstName = text(f, 'firstName', 40);
  const eventLocal = text(f, 'eventLocal', 16);
  const venueName = text(f, 'venueName', 80);
  const venueAddress = text(f, 'venueAddress', 120);
  const rsvpDeadline = text(f, 'rsvpDeadline', 10);
  const whatsapp = text(f, 'whatsapp', 20).replace(/\D/g, '');
  const expiresAt = text(f, 'expiresAt', 10) || null;
  const accent = text(f, 'accent', 7);
  if (!firstName || !venueName || !venueAddress) return 'Compila nome, luogo e indirizzo.';
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(eventLocal)) return 'Indica data e ora della festa.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(rsvpDeadline)) return 'Indica entro quando confermare.';
  if (expiresAt && !/^\d{4}-\d{2}-\d{2}$/.test(expiresAt)) return 'La data di scadenza non è valida.';
  if (whatsapp.length < 9 || whatsapp.length > 15) return 'Il numero WhatsApp va scritto con il prefisso, es. 393331234567.';
  if (accent && !/^#[0-9a-fA-F]{6}$/.test(accent)) return 'Il colore va scritto come #5E1626.';

  const extra: InviteInput['extra'] = {};
  if (theme === 'sipario') {
    const h1 = text(f, 'headline1', 40), h2 = text(f, 'headline2', 40);
    if (h1 || h2) extra.locationHeadline = [h1, h2];
    const c1 = text(f, 'closing1', 40), c2 = text(f, 'closing2', 40);
    if (c1 || c2) extra.closingLine = [c1, c2];
    // Una riga per tappa: "21:30 | Il primo brindisi | brindisi" (l'icona è facoltativa)
    const program: ProgramItem[] = [];
    for (const line of text(f, 'program', 1000).split('\n')) {
      const [time, title, icon] = line.split('|').map((p) => p.trim());
      if (!time || !title) continue;
      program.push({ time: time.slice(0, 5), title: title.slice(0, 60), ...(ICONS.includes(icon as ProgramIcon) ? { icon: icon as ProgramIcon } : {}) });
    }
    if (program.length) extra.program = program.slice(0, 8);
  }

  return {
    theme, firstName, eventLocal, venueName, venueAddress,
    mapsQuery: text(f, 'mapsQuery', 160) || `${venueName} ${venueAddress}`,
    dressCode: text(f, 'dressCode', 120) || null,
    rsvpDeadline, whatsapp, accent: theme === 'busta' && accent ? accent : null, extra, expiresAt,
  };
}

function passwordFrom(f: FormData): { hash: string | null | undefined; error?: string } {
  if (f.get('removePassword') === 'on') return { hash: null };
  const password = String(f.get('password') ?? '').trim();
  if (!password) return { hash: undefined };
  if (password.length < 6 || password.length > 100) return { hash: undefined, error: 'La password deve avere almeno 6 caratteri.' };
  return { hash: hashPassword(password) };
}

export async function create(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const input = parse(formData);
  if (typeof input === 'string') return { error: input };
  const pw = passwordFrom(formData);
  if (pw.error) return { error: pw.error };
  const slug = await createInvite(input, pw.hash ?? null);
  redirect(`/admin/${slug}?creato=1`);
}

export async function update(slug: string, _prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const input = parse(formData);
  if (typeof input === 'string') return { error: input };
  const pw = passwordFrom(formData);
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
