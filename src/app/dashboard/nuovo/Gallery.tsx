'use client';

import Link from 'next/link';
import { useState } from 'react';
import s from '@/components/panel.module.css';
import { EVENT_TYPES } from '@/lib/copy';
import type { EventType } from '@/lib/types';
import { allTags, templates } from '@/themes/catalog';

export default function Gallery() {
  const [type, setType] = useState<EventType>('diciottesimo');
  const [tag, setTag] = useState<string | null>(null);
  const shown = templates.filter((t) => t.eventTypes.includes(type) && (!tag || t.tags.includes(tag)));
  return (
    <>
      <p className={s.sub}>Che cosa festeggi?</p>
      <div className={s.chips} role="group" aria-label="Tipo di evento">
        {EVENT_TYPES.map((t) => (
          <button key={t.id} type="button" aria-pressed={type === t.id} className={type === t.id ? s.chipOn : s.chip} onClick={() => setType(t.id)}>{t.label}</button>
        ))}
      </div>
      <p className={s.sub}>Stile</p>
      <div className={s.chips} role="group" aria-label="Stile">
        <button type="button" aria-pressed={tag === null} className={tag === null ? s.chipOn : s.chip} onClick={() => setTag(null)}>Tutti</button>
        {allTags.map((t) => (
          <button key={t} type="button" aria-pressed={tag === t} className={tag === t ? s.chipOn : s.chip} onClick={() => setTag(t)}>{t}</button>
        ))}
      </div>
      {shown.length === 0 ? (
        <p className={`${s.tableWrap} ${s.empty}`}>Nessun modello con questi filtri. Togli lo stile o cambia tipo di evento.</p>
      ) : (
        <div className={s.cards}>
          {shown.map((t) => (
            <Link key={t.id} href={`/dashboard/nuovo?tema=${t.id}&tipo=${type}`} className={s.card}>
              <img src={t.image} alt={`Anteprima del modello ${t.name}`} loading="lazy" />
              <h3>{t.name}</h3>
              <p>{t.description}</p>
              <div className={s.tags}>{t.tags.map((x) => <span key={x} className={s.tag}>{x}</span>)}</div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
