import Link from 'next/link';
import { requireAdminPage } from '@/lib/admin';
import { eventParts } from '@/lib/format';
import { isExpired, listInvites } from '@/lib/invites';
import { logout } from './actions';
import s from '@/components/panel.module.css';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Pannello inviti', robots: { index: false, follow: false } };

export default async function AdminHome() {
  await requireAdminPage();
  const invites = await listInvites();
  return (
    <div className={s.shell}>
      <div className={s.inner}>
        <header className={s.top}>
          <h1 className={s.title}>Inviti</h1>
          <div className={s.actions}>
            <Link href="/admin/new" className={s.primary}>Nuovo invito</Link>
            <form action={logout}><button type="submit" className={s.secondary}>Esci</button></form>
          </div>
        </header>
        {invites.length === 0 ? (
          <p className={`${s.tableWrap} ${s.empty}`}>Nessun invito. Crea il primo con “Nuovo invito”.</p>
        ) : (
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead><tr><th>Festeggiato</th><th>Festa</th><th>Modello</th><th>Cliente</th><th>Stato</th><th>Indirizzo</th></tr></thead>
              <tbody>
                {invites.map((i) => {
                  const when = eventParts(i.date);
                  return (
                    <tr key={i.slug}>
                      <td><Link href={`/admin/${i.slug}`}>{i.firstName}</Link></td>
                      <td>{when.day} {when.monthName} {when.year}, {when.time}</td>
                      <td><span className={s.tag}>{i.theme}</span></td>
                      <td>{i.ownerEmail ?? 'creato da te'}</td>
                      <td>{isExpired(i) ? <span className={`${s.tag} ${s.tagOff}`}>Scaduto</span> : i.status === 'published' ? <span className={s.tag}>Pubblicato</span> : i.status === 'pending' ? <span className={`${s.tag} ${s.tagWait}`}>Da attivare</span> : <span className={s.tag}>Bozza</span>}</td>
                      <td><a href={`/i/${i.slug}`} target="_blank" rel="noopener noreferrer">/i/{i.slug}</a></td>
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
