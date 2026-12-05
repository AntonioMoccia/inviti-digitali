'use server';

import { redirect } from 'next/navigation';
import type { FormState } from '@/components/InviteForm';
import { parseInvite, parseInvitePassword } from '@/lib/invite-input';
import { createInvite, deleteInvite, getInvite, listInvitesByOwner, setStatus, updateInvite } from '@/lib/invites';
import { requireUser } from '@/lib/session';

const MAX_INVITES = 20;

/** Carica l'invito solo se appartiene a chi è collegato: ogni azione passa da qui. */
async function ownInvite(slug: string) {
  const user = await requireUser();
  const invite = await getInvite(slug);
  if (!invite || invite.ownerId !== user.id) redirect('/dashboard');
  return invite;
}

export async function createMine(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const input = parseInvite(formData);
  if (typeof input === 'string') return { error: input };
  const pw = parseInvitePassword(formData);
  if (pw.error) return { error: pw.error };
  if ((await listInvitesByOwner(user.id)).length >= MAX_INVITES) return { error: `Puoi avere al massimo ${MAX_INVITES} inviti.` };
  const slug = await createInvite(input, pw.hash ?? null, { id: user.id, status: 'draft' });
  redirect(`/dashboard/${slug}?creato=1`);
}

export async function updateMine(slug: string, _prev: FormState, formData: FormData): Promise<FormState> {
  await ownInvite(slug);
  const input = parseInvite(formData);
  if (typeof input === 'string') return { error: input };
  const pw = parseInvitePassword(formData);
  if (pw.error) return { error: pw.error };
  await updateInvite(slug, input, pw.hash);
  redirect(`/dashboard/${slug}?salvato=1`);
}

export async function removeMine(slug: string, _prev: FormState, formData: FormData): Promise<FormState> {
  await ownInvite(slug);
  if (formData.get('confirm') !== 'on') return { error: 'Spunta la casella per confermare l’eliminazione.' };
  await deleteInvite(slug);
  redirect('/dashboard');
}

/** Il cliente chiede la pubblicazione; il link diventa pubblico quando viene attivato dal pannello. */
export async function requestPublish(slug: string): Promise<void> {
  const invite = await ownInvite(slug);
  if (invite.status === 'draft') await setStatus(slug, 'pending');
  redirect(`/dashboard/${slug}?richiesto=1`);
}
