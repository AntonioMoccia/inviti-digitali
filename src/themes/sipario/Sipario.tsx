'use client';

import { useMemo, useState } from 'react';
import { dayLabel, monthGrid } from '@/lib/format';
import type { ProgramIcon, PublicInvite } from '@/lib/types';
import { useCountdown, useRsvp } from '../shared';
import s from './sipario.module.css';

function Icon({ name }: { name: ProgramIcon }) {
  if (name === 'brindisi')
    return (
      <svg aria-hidden="true" width="200" height="120" viewBox="0 0 200 120" className={s.icon}>
        <g fill="#F2D9A6" stroke="#B48B4F" strokeWidth="2"><path d="M30 20h56c0 30-12 44-28 44S30 50 30 20z" /><path d="M114 20h56c0 30-12 44-28 44s-28-14-28-44z" /></g>
        <g stroke="#B48B4F" strokeWidth="2.5" fill="none" strokeLinecap="round"><path d="M58 64v40M40 106h36M142 64v40M124 106h36" /></g>
        <g fill="#FFFFFF"><circle cx="50" cy="34" r="2.5" /><circle cx="64" cy="44" r="2" /><circle cx="136" cy="32" r="2.5" /><circle cx="150" cy="46" r="2" /></g>
      </svg>
    );
  if (name === 'cena')
    return (
      <svg aria-hidden="true" width="200" height="110" viewBox="0 0 200 110" className={s.icon}>
        <path d="M30 86a70 62 0 0 1 140 0z" fill="#DADADA" stroke="#8E8E8E" strokeWidth="2" />
        <path d="M52 70a50 44 0 0 1 40-36" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
        <circle cx="100" cy="20" r="7" fill="#DADADA" stroke="#8E8E8E" strokeWidth="2" />
        <rect x="14" y="86" width="172" height="10" rx="5" fill="#C4C4C4" stroke="#8E8E8E" strokeWidth="2" />
      </svg>
    );
  if (name === 'torta')
    return (
      <svg aria-hidden="true" width="200" height="130" viewBox="0 0 200 130" className={s.icon}>
        <rect x="40" y="76" width="120" height="44" rx="6" fill="#F3D9CF" stroke="#B48B4F" strokeWidth="2" />
        <rect x="62" y="44" width="76" height="34" rx="6" fill="#FFF6EE" stroke="#B48B4F" strokeWidth="2" />
        <path d="M40 92c15 12 25-10 40 0s25 10 40 0 25 8 40 0" fill="none" stroke="#B48B4F" strokeWidth="2" />
        <g stroke="#B48B4F" strokeWidth="2"><path d="M88 44V26M112 44V26" /></g>
        <g fill="#F2B24A"><ellipse cx="88" cy="20" rx="4" ry="7" /><ellipse cx="112" cy="20" rx="4" ry="7" /></g>
      </svg>
    );
  return (
    <div aria-hidden="true" className={s.discoWrap}>
      <div className={s.discoString} />
      <div className={s.disco} />
    </div>
  );
}

export default function Sipario({ invite }: { invite: PublicInvite }) {
  const [open, setOpen] = useState(false);
  const r = useRsvp(invite);
  const { when } = r;
  const grid = useMemo(() => monthGrid(when.year, when.month), [when.year, when.month]);
  const count = useCountdown(invite.date);
  const headline = invite.locationHeadline;
  const closing = invite.closingLine ?? ['Ti aspetto.', ''];
  const program = invite.program ?? [];

  return (
    <main className={s.page}>
      <section className={s.hero}>
        <div className={s.heroText}>
          <span className={s.kicker}>I diciott’anni di</span>
          <div className={s.clip}><h1 className={`${s.name} ${open ? s.nameIn : ''}`}>{invite.firstName}</h1></div>
          <span className={s.heroDate}>{when.long}</span>
          <span className={`${s.kicker} ${s.scroll}`}>Scorri</span>
          <div aria-hidden="true" className={s.scrollLine} />
        </div>
        <div aria-hidden="true" className={`${s.curtain} ${s.left} ${open ? s.gathered : ''}`} />
        <div aria-hidden="true" className={`${s.curtain} ${s.right} ${open ? s.gathered : ''}`} />
        <button type="button" className={`${s.openBtn} ${open ? s.hidden : ''}`} onClick={() => setOpen(true)} tabIndex={open ? -1 : 0}>
          Apri la tenda
        </button>
      </section>

      <section className={`${s.section} ${s.light}`}>
        <span className={s.kicker}>Segna la data</span>
        <div className={s.bigDate}>
          <span className={s.bigDay}>{when.day}</span>
          <span className={s.bigMonth}>{when.monthName}<br />{when.year}</span>
        </div>
        <div className={s.calendar}>
          {grid.map((d, i) => (
            <span key={i} className={d === when.day ? s.calToday : s.calDay}>{d ?? ''}</span>
          ))}
        </div>
        <div className={s.countdown} aria-label="Tempo che manca alla festa">
          <span>{count.days}<small> giorni</small></span>
          <span>{count.hours}<small> ore</small></span>
          <span>{count.mins}<small> min</small></span>
          <span>{count.secs}<small> sec</small></span>
        </div>
      </section>

      <section className={`${s.section} ${s.dark}`}>
        <span className={s.kicker}>La location</span>
        {headline && <p className={s.headline}>{headline[0]}<br />{headline[1]}</p>}
        <div aria-hidden="true" className={s.arch}><div className={s.sun} /><div className={s.waves} /></div>
        <p className={s.venue}>{invite.venue.name}</p>
        <p className={s.address}>{invite.venue.address}</p>
        <a className={s.outline} href={r.mapsLink} target="_blank" rel="noopener noreferrer">Apri la mappa</a>
        {invite.dressCode && <p className={s.dress}><span className={s.kicker}>Dress code</span>{invite.dressCode}</p>}
      </section>

      {program.length > 0 && (
        <section className={`${s.section} ${s.light} ${s.program}`}>
          <p className={s.programTitle}>La serata<br />prende vita.</p>
          {program.map((item) => (
            <div key={item.time + item.title} className={s.step}>
              <div className={s.stepHead}><span className={s.stepTime}>{item.time}</span><span className={s.stepTitle}>{item.title}</span></div>
              {item.icon && <Icon name={item.icon} />}
            </div>
          ))}
        </section>
      )}

      <section className={`${s.section} ${s.dark}`}>
        <span className={s.kicker}>Il tuo posto è qui</span>
        <h2 className={s.rsvpTitle}>Ci sarai?</h2>
        <p className={s.muted}>Fammi sapere entro il {dayLabel(invite.rsvpDeadline)}.</p>
        {!r.sent ? (
          <div className={s.form}>
            <div className={s.segment} role="group" aria-label="La tua risposta">
              <button type="button" aria-pressed={r.choice === 'si'} className={r.choice === 'si' ? s.segOn : s.seg} onClick={() => r.pick('si')}>Ci sarò</button>
              <button type="button" aria-pressed={r.choice === 'no'} className={r.choice === 'no' ? s.segOn : s.seg} onClick={() => r.pick('no')}>Non posso</button>
            </div>
            <label className={s.field}>Nome e cognome
              <input value={r.name} onChange={(e) => r.setName(e.target.value)} placeholder="Il tuo nome" maxLength={60} autoComplete="name" />
            </label>
            {r.choice === 'si' && (
              <div className={s.guests}>
                <span className={s.fieldLabel}>Quante persone</span>
                <div className={s.stepper}>
                  <button type="button" aria-label="Una persona in meno" onClick={r.minus}>−</button>
                  <span aria-live="polite">{r.guests}</span>
                  <button type="button" aria-label="Una persona in più" onClick={r.plus}>+</button>
                </div>
              </div>
            )}
            <label className={s.field}>Note (facoltative)
              <input value={r.note} onChange={(e) => r.setNote(e.target.value)} placeholder="Allergie, una canzone…" maxLength={200} />
            </label>
            <a
              className={s.send} href={r.waLink} target="_blank" rel="noopener noreferrer"
              onClick={r.onSend}
            >
              Conferma su WhatsApp
            </a>
            <p className={s.hint}>Si apre WhatsApp con il messaggio già scritto: ti basta premere invia.</p>
            {r.error && <p role="alert" className={s.error}>Scrivi il nome e scegli una risposta.</p>}
          </div>
        ) : (
          <div className={s.done}>
            <p className={s.doneTitle}>{r.choice === 'si' ? 'A presto' : 'Mi mancherai'}, {r.firstWord}.</p>
            <p>WhatsApp si è aperto con il messaggio pronto. Premi invia per far arrivare la risposta a {invite.firstName}.</p>
            <button type="button" className={s.link} onClick={r.reset}>Modifica la risposta</button>
          </div>
        )}
      </section>

      <section className={s.closing}>
        <div aria-hidden="true" className={`${s.curtain} ${s.left}`} />
        <div aria-hidden="true" className={`${s.curtain} ${s.right}`} />
        <div className={s.plate}>
          <p className={s.closingLine}>{closing[0]}<br />{closing[1]}</p>
          <p className={s.signature}>{invite.firstName}</p>
        </div>
      </section>
    </main>
  );
}
