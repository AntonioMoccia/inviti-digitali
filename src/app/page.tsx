import Link from 'next/link';
import s from '@/components/panel.module.css';
import { currentUser } from '@/lib/session';
import { templates } from '@/themes/catalog';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const user = await currentUser();
  return (
    <div className={s.shell}>
      <div className={s.inner}>
        <header className={s.top}>
          <strong style={{ fontSize: 18 }}>[NOME DEL SERVIZIO]</strong>
          <div className={s.actions}>
            {user
              ? <Link href="/dashboard" className={s.primary}>I miei inviti</Link>
              : <><Link href="/accedi" className={s.secondary}>Accedi</Link><Link href="/registrati" className={s.primary}>Registrati</Link></>}
          </div>
        </header>
        <h1 className={s.title} style={{ fontSize: 'clamp(36px, 8vw, 56px)', lineHeight: 1.05, margin: '24px 0 14px' }}>
          L’invito alla tua festa, in un link da mandare su WhatsApp.
        </h1>
        <p className={s.lead}>
          Scegli un modello, inserisci data e luogo, decidi se proteggerlo con una password. Gli invitati confermano con un messaggio.
        </p>
        <p><Link href={user ? '/dashboard/nuovo' : '/registrati'} className={s.primary}>Crea il tuo invito</Link></p>
        <h2 className={s.title} style={{ fontSize: 28, margin: '48px 0 18px' }}>I modelli</h2>
        <div className={s.cards}>
          {templates.map((t) => (
            <div key={t.id} className={s.card}>
              <img src={t.image} alt={`Anteprima del modello ${t.name}`} loading="lazy" />
              <h3>{t.name}</h3>
              <p>{t.description}</p>
              <div className={s.tags}>{t.tags.map((x) => <span key={x} className={s.tag}>{x}</span>)}</div>
            </div>
          ))}
        </div>
        <p style={{ marginTop: 48, fontSize: 14 }}>
          <Link href="/termini">Termini</Link> · <Link href="/privacy">Privacy</Link>
        </p>
      </div>
    </div>
  );
}
