import { notFound } from 'next/navigation';
import { requireAdminPage } from '@/lib/admin';
import { siteUrl } from '@/lib/site';
import { getInvite } from '@/lib/invites';
import { publish, remove, update } from '../actions';
import s from '@/components/panel.module.css';
import { CopyLink, DeleteForm } from '../Extras';
import InviteForm from '@/components/InviteForm';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Modifica invito', robots: { index: false, follow: false } };

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ creato?: string; salvato?: string }> };

export default async function EditInvite({ params, searchParams }: Props) {
  await requireAdminPage();
  const { slug } = await params;
  const flags = await searchParams;
  const invite = await getInvite(slug);
  if (!invite) notFound();
  return (
    <div className={s.shell}>
      <div className={s.inner}>
        <header className={s.top}><h1 className={s.title}>Invito di {invite.firstName}</h1></header>
        {flags.creato && <p className={s.ok}>Invito creato. Copia il link e mandalo al cliente.</p>}
        {flags.salvato && <p className={s.ok}>Modifiche salvate.</p>}
        <CopyLink url={`${siteUrl()}/i/${invite.slug}`} />
        <div className={s.linkBox}>
          <span>Stato: <strong>{invite.status === 'published' ? 'pubblicato' : invite.status === 'pending' ? 'in attesa di attivazione' : 'bozza'}</strong>{invite.ownerEmail ? ` · cliente: ${invite.ownerEmail}` : ''}</span>
          <form action={publish.bind(null, invite.slug, invite.status !== 'published')}>
            <button type="submit" className={invite.status === 'published' ? s.secondary : s.primary}>{invite.status === 'published' ? 'Sospendi il link' : 'Pubblica'}</button>
          </form>
        </div>
        <InviteForm action={update.bind(null, invite.slug)} invite={invite} cancelHref="/admin" />
        <DeleteForm action={remove.bind(null, invite.slug)} />
      </div>
    </div>
  );
}
