import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import ExpiredInvite from '@/components/ExpiredInvite';
import PasswordGate from '@/components/PasswordGate';
import { cookieName, isValidToken } from '@/lib/auth';
import { getInvite, isExpired, toPublic } from '@/lib/invites';
import { themes } from '@/themes';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const invite = await getInvite(slug);
  const robots = { index: false, follow: false };
  if (!invite || isExpired(invite)) return { title: 'Invito', robots };
  // Negli inviti protetti l'anteprima del link non rivela nulla.
  if (invite.passwordHash) return { title: 'Invito riservato', description: 'Apri il link e inserisci la password.', robots };
  return { title: `I 18 anni di ${invite.firstName}`, description: 'Sei invitato. Apri per scoprire i dettagli.', robots };
}

export default async function InvitePage({ params }: Props) {
  const { slug } = await params;
  const invite = await getInvite(slug);
  if (!invite) notFound();
  if (isExpired(invite)) return <ExpiredInvite />;

  if (invite.passwordHash) {
    const jar = await cookies();
    if (!isValidToken(invite, jar.get(cookieName(slug))?.value)) {
      // Finché la password non è stata inserita, al browser non arriva nessun dato della festa.
      return <PasswordGate slug={slug} />;
    }
  }

  const Theme = themes[invite.theme];
  return <Theme invite={toPublic(invite)} />;
}
