'use client';

import '@fontsource/pinyon-script/400.css';
import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/cormorant-garamond/600.css';
import { useMemo, useState, type CSSProperties } from 'react';
import { dayLabel, monthGrid } from '@/lib/format';
import type { PublicInvite } from '@/lib/types';
import { useCountdown, useRsvp } from '../shared';
import s from './busta.module.css';

export default function Busta({ invite }: { invite: PublicInvite }) {
  const [open, setOpen] = useState(false);
  const r = useRsvp(invite);
  const { when } = r;
  const grid = useMemo(() => monthGrid(when.year, when.month), [when.year, when.month]);
  const count = useCountdown(invite.date);
  const dotted = `${String(when.day).padStart(2, '0')}.${String(when.month).padStart(2, '0')}.${when.year}`;

  return (
    <main className={s.page} style={{ '--accent': invite.accent ?? '#5E1626' } as CSSProperties}>
      <section className={s.hero}>
        {/* Scena aperta: il collage che esce dalla busta */}
        <div className={`${s.sceneB} ${open ? s.show : ''}`} aria-hidden={!open}>
          <div className={s.collage}>
            <div className={`${s.card} ${open ? s.cardIn : ''}`}>
              <span className={s.caps}>Save the date</span>
              <span className={s.cardName}>{invite.firstName}</span>
              <span className={s.caps}>{r.copy.cardLine}</span>
            </div>
            <div className={`${s.oval} ${open ? s.ovalIn : ''}`}><span>{r.copy.mark}</span></div>
            <div className={`${s.badge} ${open ? s.badgeIn : ''}`}>
              <svg aria-hidden="true" width="150" height="104" viewBox="0 0 150 104">
                <ellipse cx="75" cy="52" rx="62" ry="40" fill="var(--accent)" stroke="var(--accent)" strokeWidth="20" strokeDasharray="0 21" strokeLinecap="round" />
              </svg>
              <span>{dotted}</span>
            </div>
          </div>
          <svg aria-hidden="true" className={s.pocket} viewBox="0 0 390 330" preserveAspectRatio="none">
            <path d="M24 40 L195 190 L366 40 L366 330 L24 330 Z" fill="var(--accent)" />
            <path d="M24 330 L195 170 L366 330" fill="none" stroke="rgba(0,0,0,.2)" strokeWidth="1.5" />
            <path d="M24 40 L195 190 L366 40" fill="none" stroke="rgba(255,255,255,.16)" strokeWidth="3" strokeDasharray="0 9" strokeLinecap="round" />
          </svg>
          <p className={s.scrollHint}>Scorri verso il basso</p>
        </div>

        {/* Scena chiusa: la busta con il sigillo */}
        <div className={`${s.sceneA} ${open ? s.gone : ''}`} aria-hidden={open}>
          <svg aria-hidden="true" className={s.flap} viewBox="0 0 390 844" preserveAspectRatio="none">
            <path d="M0 844 L195 500 L390 844" fill="none" stroke="rgba(0,0,0,.22)" strokeWidth="2" />
            <g className={s.flapShadow}>
              <path d="M-10 318 L195 492 L400 318" fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="30" strokeDasharray="0 24" strokeLinecap="round" />
              <path d="M0 0 L390 0 L390 318 L195 492 L0 318 Z" fill="var(--accent)" />
              <path d="M0 0 L390 0 L390 318 L195 492 L0 318 Z" fill="rgba(255,255,255,.07)" />
            </g>
            <path d="M0 296 L195 464 L390 296" fill="none" stroke="rgba(255,255,255,.2)" strokeWidth="4" strokeDasharray="0 10" strokeLinecap="round" />
            <path d="M0 276 L195 440 L390 276" fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="2" strokeDasharray="0 7" strokeLinecap="round" />
          </svg>
          <div className={s.from}>
            <span className={s.caps}>Un invito da parte di</span>
            <h1 className={s.fromName}>{invite.firstName}</h1>
          </div>
          <button type="button" className={s.seal} aria-label="Apri l'invito" onClick={() => setOpen(true)} tabIndex={open ? -1 : 0}>
            <span>{r.copy.mark}</span>
          </button>
          <p className={s.tapHint}>Tocca il sigillo per aprire</p>
        </div>

        <svg aria-hidden="true" className={s.grain}>
          <filter id="busta-grana"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" /><feColorMatrix type="saturate" values="0" /></filter>
          <rect width="100%" height="100%" filter="url(#busta-grana)" />
        </svg>
      </section>

      <section className={s.intro}>
        <span className={s.caps}>Il momento è arrivato</span>
        <p className={s.script}>{r.copy.scriptLine}</p>
        <div aria-hidden="true" className={s.rule} />
        <span className={s.caps}>Festeggia con me a</span>
        <p className={s.venue}>{invite.venue.name}<br /><em>{invite.venue.address}</em></p>
        <span className={s.capsWide}>{when.long}</span>
        <a className={s.outline} href={r.mapsLink} target="_blank" rel="noopener noreferrer">Apri la mappa</a>
      </section>

      <section className={s.band}>
        <span className={s.month}>{when.monthName} {when.year}</span>
        <div className={s.calendar}>
          {grid.map((d, i) => <span key={i} className={d === when.day ? s.calToday : s.calDay}>{d ?? ''}</span>)}
        </div>
        <div className={s.countdown} aria-label="Tempo che manca alla festa">
          <div><span>{count.days}</span><small>giorni</small></div>
          <div><span>{count.hours}</span><small>ore</small></div>
          <div><span>{count.mins}</span><small>minuti</small></div>
          <div><span>{count.secs}</span><small>secondi</small></div>
        </div>
        {invite.dressCode && <p className={s.dress}>{invite.dressCode}</p>}
      </section>

      <section className={s.rsvp}>
        <p className={s.rsvpLead}>Mi farebbe piacere sapere se ci sarai.<br />Rispondi entro il {dayLabel(invite.rsvpDeadline)}</p>
        <div className={s.panel}>
          {!r.sent ? (
            <div className={s.form}>
              <label className={s.field}>Il tuo nome
                <input value={r.name} onChange={(e) => r.setName(e.target.value)} maxLength={60} autoComplete="name" />
              </label>
              <span className={s.fieldLabel}>Ci sarai alla festa?</span>
              <button type="button" aria-pressed={r.choice === 'si'} className={r.choice === 'si' ? s.optOn : s.opt} onClick={() => r.pick('si')}>Con gioia, ci sarò</button>
              <button type="button" aria-pressed={r.choice === 'no'} className={r.choice === 'no' ? s.optOn : s.opt} onClick={() => r.pick('no')}>Purtroppo non posso</button>
              {r.choice === 'si' && (
                <div className={s.guests}>
                  <span className={s.fieldLabel}>Quante persone in tutto?</span>
                  <div className={s.stepper}>
                    <button type="button" aria-label="Una persona in meno" onClick={r.minus}>−</button>
                    <span aria-live="polite">{r.guests}</span>
                    <button type="button" aria-label="Una persona in più" onClick={r.plus}>+</button>
                  </div>
                </div>
              )}
              <label className={s.field}>Allergie o un messaggio (facoltativo)
                <input value={r.note} onChange={(e) => r.setNote(e.target.value)} maxLength={200} />
              </label>
              <a className={s.send} href={r.waLink} target="_blank" rel="noopener noreferrer" onClick={r.onSend}>Conferma su WhatsApp</a>
              <p className={s.hint}>Si apre WhatsApp con il messaggio già scritto: ti basta premere invia.</p>
              {r.error && <p role="alert" className={s.error}>Scrivi il tuo nome e scegli una risposta.</p>}
            </div>
          ) : (
            <div className={s.done}>
              <p className={s.thanks}>Grazie</p>
              <p>WhatsApp si è aperto con il messaggio pronto. Premi invia per far arrivare la risposta a {invite.firstName}.</p>
              <button type="button" className={s.link} onClick={r.reset}>Modifica la risposta</button>
            </div>
          )}
        </div>
      </section>

      <section className={s.closing}>
        <div className={s.lace}>
          <svg aria-hidden="true" width="270" height="200" viewBox="0 0 270 200">
            <rect x="14" y="14" width="242" height="172" fill="#FFFDF9" stroke="#FFFDF9" strokeWidth="22" strokeDasharray="0 23" strokeLinecap="round" />
            <rect x="26" y="26" width="218" height="148" fill="none" stroke="#D9C7B8" strokeWidth="3" strokeDasharray="0 8" strokeLinecap="round" />
          </svg>
          <div className={s.laceText}>
            <span className={s.caps}>Con affetto</span>
            <span className={s.laceName}>{invite.firstName}</span>
          </div>
        </div>
      </section>
    </main>
  );
}
