'use client';

import '@fontsource/great-vibes/400.css';
import '@fontsource/cinzel/400.css';
import '@fontsource/cinzel/600.css';
import '@fontsource/jost/400.css';
import '@fontsource/jost/500.css';
import { useState } from 'react';
import { dayLabel } from '@/lib/format';
import type { PublicInvite } from '@/lib/types';
import { useCountdown, useRsvp } from '../shared';
import s from './glitter.module.css';

export default function Glitter({ invite }: { invite: PublicInvite }) {
  const [open, setOpen] = useState(false);
  const r = useRsvp(invite);
  const { when } = r;
  const count = useCountdown(invite.date);

  return (
    <main className={s.page}>
      <section className={s.hero}>
        <div aria-hidden="true" className={s.strands} />
        <div aria-hidden="true" className={s.sparkle} />
        <div aria-hidden="true" className={s.bloom} />

        <div className={`${s.closed} ${open ? s.gone : ''}`} aria-hidden={open}>
          <p className={s.tap}>Tocca la busta<br />per aprire l’invito</p>
          <button type="button" className={s.envelope} aria-label="Apri l'invito" onClick={() => setOpen(true)} tabIndex={open ? -1 : 0}>
            <svg aria-hidden="true" width="320" height="220" viewBox="0 0 320 220">
              <defs>
                <pattern id="glitter-trama" width="9" height="9" patternUnits="userSpaceOnUse">
                  <rect width="9" height="9" fill="#E79AAB" /><circle cx="2" cy="2" r="1.2" fill="#FFE9EE" /><circle cx="6.5" cy="5.5" r="1" fill="#F8C6D0" /><circle cx="3.5" cy="7.5" r=".7" fill="#FFFFFF" />
                </pattern>
              </defs>
              <rect width="320" height="220" rx="6" fill="url(#glitter-trama)" />
              <path d="M0 220 L160 96 L320 220" fill="none" stroke="rgba(122,59,76,.25)" strokeWidth="1.5" />
              <path className={s.flap} d="M0 0 L320 0 L160 128 Z" fill="url(#glitter-trama)" stroke="rgba(255,255,255,.7)" strokeWidth="1.5" />
            </svg>
            <span className={s.seal}>{r.copy.mark}</span>
          </button>
        </div>

        {open && (
          <div className={s.opened}>
            <span className={s.big}>{r.copy.mark}</span>
            <h1 className={s.name}>{invite.firstName}</h1>
            <p className={s.when}>Ti aspetto<br /><strong>{when.weekday} {when.short} {when.year}</strong><br />alle ore {when.time}</p>
            <div className={s.stamps}>
              <a className={s.stamp} href={r.mapsLink} target="_blank" rel="noopener noreferrer">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.500C19 14.800 12 21 12 21z" /><circle cx="12" cy="9.500" r="2.500" /></svg>
                Location
              </a>
              <a className={s.stamp} href="#conferma">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="1.500" /><path d="M8.500 10l2 2 4-4M8.500 16h7" /></svg>
                Conferma
              </a>
            </div>
            <p className={s.deadline}>Conferma entro il {dayLabel(invite.rsvpDeadline)}</p>
          </div>
        )}
      </section>

      <section className={s.details}>
        <p className={s.script}>Dove e quando</p>
        <p className={s.venue}>{invite.venue.name}</p>
        <p className={s.text}>{invite.venue.address}<br />{when.long}</p>
        <div className={s.countdown} aria-label="Tempo che manca alla festa">
          <div><span>{count.days}</span><small>giorni</small></div>
          <div><span>{count.hours}</span><small>ore</small></div>
          <div><span>{count.mins}</span><small>minuti</small></div>
          <div><span>{count.secs}</span><small>secondi</small></div>
        </div>
        {invite.dressCode && <p className={s.text}>Dress code: {invite.dressCode}</p>}
      </section>

      <section id="conferma" className={s.rsvp}>
        <p className={s.rsvpTitle}>Conferma</p>
        <div className={s.card}>
          {!r.sent ? (
            <div className={s.form}>
              <label className={s.field}>Nome e cognome
                <input value={r.name} onChange={(e) => r.setName(e.target.value)} maxLength={60} autoComplete="name" />
              </label>
              <span className={s.fieldLabel}>Sarai presente?</span>
              <div className={s.pair}>
                <button type="button" aria-pressed={r.choice === 'si'} className={r.choice === 'si' ? s.pillOn : s.pill} onClick={() => r.pick('si')}>Sì, ci sarò</button>
                <button type="button" aria-pressed={r.choice === 'no'} className={r.choice === 'no' ? s.pillOn : s.pill} onClick={() => r.pick('no')}>Non posso</button>
              </div>
              {r.choice === 'si' && (
                <div className={s.guests}>
                  <span className={s.fieldLabel}>Quante persone?</span>
                  <div className={s.stepper}>
                    <button type="button" aria-label="Una persona in meno" onClick={r.minus}>−</button>
                    <span aria-live="polite">{r.guests}</span>
                    <button type="button" aria-label="Una persona in più" onClick={r.plus}>+</button>
                  </div>
                </div>
              )}
              <label className={s.field}>Allergie o intolleranze (facoltativo)
                <input value={r.note} onChange={(e) => r.setNote(e.target.value)} placeholder="Nessuna" maxLength={200} />
              </label>
              <a className={s.send} href={r.waLink} target="_blank" rel="noopener noreferrer" onClick={r.onSend}>Conferma su WhatsApp</a>
              <p className={s.hint}>Si apre WhatsApp con il messaggio già scritto: ti basta premere invia.</p>
              {r.error && <p role="alert" className={s.error}>Scrivi il nome e scegli una risposta.</p>}
            </div>
          ) : (
            <div className={s.done}>
              <p className={s.thanks}>Grazie!</p>
              <p>WhatsApp si è aperto con il messaggio pronto. Premi invia per far arrivare la risposta a {invite.firstName}.</p>
              <button type="button" className={s.link} onClick={r.reset}>Modifica la risposta</button>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
