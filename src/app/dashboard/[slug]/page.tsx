import { notFound } from 'next/navigation';
import { CopyLink, DeleteForm } from '@/app/admin/Extras';
import InviteForm from '@/components/InviteForm';
import s from '@/components/panel.module.css';
import { eventCopy } from '@/lib/copy';
import { getInvite } from '@/lib/invites';
import { requireUser } from '@/lib/session';
import { siteUrl } from '@/lib/site';
import { removeMine, requestPublish, updateMine } from '../actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Modifica invito', robots: { index: false, follow: false } };

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ creato?: string; salvato?: string; richiesto?: string }> };

export default async function EditMine({ params, searchParams }: Props) {
  const user = await requireUser();
  const { slug } = await params;
  const flags = await searchParams;
  const invite = await getInvite(slug);
  // Chi non è il proprietario riceve "non trovato": non si rivela nemmeno che l'invito esiste.
  if (!invite || invite.ownerId !== user.id) notFound();
  const url = `${siteUrl()}/i/${invite.slug}`;
  return (
    <div className={s.shell}>
      <div className={s.inner}>
        <header className={s.top}>
          <h1 className={s.title}>{eventCopy(invite).title(invite.firstName)}</h1>
          <a href="/dashboard" className={s.secondary}>I miei inviti</a>
        </header>
        {flags.creato && <p className={s.ok}>Invito creato come bozza. Guarda l’anteprima, poi chiedi la pubblicazione.</p>}
        {flags.salvato && <p className={s.ok}>Modifiche salvate.</p>}
        {flags.richiesto && <p className={s.ok}>Richiesta inviata. Ti avvisiamo quando il link è attivo.</p>}

        {invite.status === 'published' ? (
          <CopyLink url={url} />
        ) : (
          <div className={s.linkBox}>
            <span style={{ flex: '1 1 240px' }}>
              {invite.status === 'pending'
                ? 'In attesa di attivazione: il link non è ancora pubblico.'
                : 'Bozza: la vedi solo tu. Il link diventa pubblico dopo l’attivazione.'}
            </span>
            <a href={`/i/${invite.slug}`} target="_blank" rel="noopener noreferrer" className={s.secondary}>Anteprima</a>
            {invite.status === 'draft' && (
              <form action={requestPublish.bind(null, invite.slug)}><button type="submit" className={s.primary}>Chiedi la pubblicazione</button></form>
            )}
          </div>
        )}

        <InviteForm action={updateMine.bind(null, invite.slug)} invite={invite} cancelHref="/dashboard" />
        <DeleteForm action={removeMine.bind(null, invite.slug)} />
      </div>
    </div>
  );
}
