import Link from 'next/link';
import { signOut } from '@/app/account-actions';
import s from '@/components/panel.module.css';
import { eventCopy } from '@/lib/copy';
import { eventParts } from '@/lib/format';
import { isExpired, listInvitesByOwner } from '@/lib/invites';
import { requireUser } from '@/lib/session';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'I miei inviti', robots: { index: false, follow: false } };

const STATUS = { draft: 'Bozza', pending: 'In attesa di attivazione', published: 'Pubblicato' } as const;

export default async function Dashboard() {
  const user = await requireUser();
  const invites = await listInvitesByOwner(user.id);
  return (
    <div className={s.shell}>
      <div className={s.inner}>
        <header className={s.top}>
          <h1 className={s.title}>I miei inviti</h1>
          <div className={s.actions}>
            <Link href="/dashboard/nuovo" className={s.primary}>Nuovo invito</Link>
            <form action={signOut}><button type="submit" className={s.secondary}>Esci</button></form>
          </div>
        </header>
        <p className={s.lead}>Ciao {user.name}. Scegli un modello, inserisci i dati della festa e chiedi la pubblicazione quando è pronto.</p>
        {invites.length === 0 ? (
          <p className={`${s.tableWrap} ${s.empty}`}>Non hai ancora inviti. Parti da “Nuovo invito”.</p>
        ) : (
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead><tr><th>Invito</th><th>Festa</th><th>Modello</th><th>Stato</th></tr></thead>
              <tbody>
                {invites.map((i) => {
                  const when = eventParts(i.date);
                  return (
                    <tr key={i.slug}>
                      <td><Link href={`/dashboard/${i.slug}`}>{eventCopy(i).title(i.firstName)}</Link></td>
                      <td>{when.day} {when.monthName} {when.year}, {when.time}</td>
                      <td><span className={s.tag}>{i.theme}</span></td>
                      <td>{isExpired(i) ? <span className={`${s.tag} ${s.tagOff}`}>Scaduto</span> : <span className={`${s.tag} ${i.status === 'pending' ? s.tagWait : ''}`}>{STATUS[i.status]}</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
