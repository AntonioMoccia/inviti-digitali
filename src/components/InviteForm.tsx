'use client';

import { startTransition, useActionState, useState, type FormEvent } from 'react';
import { EVENT_TYPES } from '@/lib/copy';
import type { StoredInvite } from '@/lib/invites';
import type { EventType, ThemeId } from '@/lib/types';
import { templates } from '@/themes/catalog';
import s from './panel.module.css';

export interface FormState { error?: string }
type Action = (prev: FormState, formData: FormData) => Promise<FormState>;

interface Props { action: Action; invite?: StoredInvite; cancelHref: string; initialTheme?: ThemeId; initialType?: EventType }

export default function InviteForm({ action, invite, cancelHref, initialTheme, initialType }: Props) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(action, {});
  const [theme, setTheme] = useState<ThemeId>(invite?.theme ?? initialTheme ?? 'sipario');
  const [eventType, setEventType] = useState<EventType>(invite?.eventType ?? initialType ?? 'diciottesimo');
  const program = (invite?.program ?? []).map((p) => [p.time, p.title, p.icon].filter(Boolean).join(' | ')).join('\n');
  const available = templates.filter((t) => t.eventTypes.includes(eventType));

  // Invio manuale: con action={...} React svuoterebbe i campi a ogni errore di validazione.
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => formAction(data));
  };

  return (
    <form onSubmit={onSubmit} className={s.form}>
      <div className={s.grid}>
        <label className={s.field}>Tipo di evento
          <select
            name="eventType" value={eventType}
            onChange={(e) => {
              const next = e.target.value as EventType;
              setEventType(next);
              if (!templates.find((t) => t.id === theme)?.eventTypes.includes(next)) setTheme('sipario');
            }}
          >
            {EVENT_TYPES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
          </select>
        </label>
        <label className={s.field}>Modello
          <select name="theme" value={theme} onChange={(e) => setTheme(e.target.value as ThemeId)}>
            {available.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </label>
        <label className={s.field}>Nome del festeggiato
          <input name="firstName" required maxLength={40} defaultValue={invite?.firstName} />
          <small>Solo il nome, senza cognome.</small>
        </label>
        {eventType === 'compleanno' && (
          <label className={s.field}>Anni che compie
            <input name="age" type="number" min={1} max={119} defaultValue={invite?.age} />
          </label>
        )}
        <label className={s.field}>Data e ora della festa
          <input name="eventLocal" type="datetime-local" required defaultValue={invite?.eventLocal} />
        </label>
        <label className={s.field}>Confermare entro
          <input name="rsvpDeadline" type="date" required defaultValue={invite?.rsvpDeadline} />
        </label>
        <label className={s.field}>Nome del locale
          <input name="venueName" required maxLength={80} defaultValue={invite?.venue.name} />
        </label>
        <label className={s.field}>Indirizzo
          <input name="venueAddress" required maxLength={120} defaultValue={invite?.venue.address} />
        </label>
        <label className={s.field}>Ricerca su Google Maps
          <input name="mapsQuery" maxLength={160} defaultValue={invite?.venue.mapsQuery} />
          <small>Se vuoto, uso locale e indirizzo.</small>
        </label>
        <label className={s.field}>Numero WhatsApp per le conferme
          <input name="whatsapp" required inputMode="tel" placeholder="393331234567" defaultValue={invite?.whatsapp} />
          <small>Con prefisso 39, senza + e senza spazi.</small>
        </label>
        <label className={s.field}>Dress code
          <input name="dressCode" maxLength={120} defaultValue={invite?.dressCode} />
        </label>
      </div>

      {theme === 'busta' && (
        <label className={s.field}>Colore della busta
          <input name="accent" placeholder="#5E1626" maxLength={7} defaultValue={invite?.accent} />
          <small>Bordeaux #5E1626, oliva #55602F, blu notte #1F2E4D. Se vuoto: bordeaux.</small>
        </label>
      )}

      {theme === 'sipario' && (
        <fieldset className={s.group}>
          <legend>Testi del modello Sipario</legend>
          <div className={s.grid}>
            <label className={s.field}>Titolo location, riga 1<input name="headline1" maxLength={40} defaultValue={invite?.locationHeadline?.[0]} /></label>
            <label className={s.field}>Titolo location, riga 2<input name="headline2" maxLength={40} defaultValue={invite?.locationHeadline?.[1]} /></label>
            <label className={s.field}>Frase finale, riga 1<input name="closing1" maxLength={40} defaultValue={invite?.closingLine?.[0]} /></label>
            <label className={s.field}>Frase finale, riga 2<input name="closing2" maxLength={40} defaultValue={invite?.closingLine?.[1]} /></label>
          </div>
          <label className={s.field}>Programma della serata
            <textarea name="program" rows={5} defaultValue={program} placeholder={'21:30 | Il primo brindisi | brindisi\n22:00 | La cena | cena'} />
            <small>Una riga per tappa: ora | titolo | icona. Icone: brindisi, cena, torta, ballo (facoltativa).</small>
          </label>
        </fieldset>
      )}

      <fieldset className={s.group}>
        <legend>Impostazioni</legend>
        <div className={s.grid}>
          <label className={s.field}>{invite?.passwordHash ? 'Nuova password della pagina' : 'Password della pagina'}
            <input name="password" type="text" autoComplete="off" minLength={6} maxLength={100} />
            <small>{invite?.passwordHash ? 'L’invito ha già una password. Lascia vuoto per non cambiarla.' : 'Lascia vuoto per un invito senza password. Almeno 6 caratteri.'}</small>
          </label>
          <label className={s.field}>Scadenza dell’invito
            <input name="expiresAt" type="date" defaultValue={invite?.expiresAt} />
            <small>Se vuoto: 3 giorni dopo la festa.</small>
          </label>
        </div>
        {invite?.passwordHash && (
          <label className={s.check}><input type="checkbox" name="removePassword" /> Togli la password</label>
        )}
      </fieldset>

      {state.error && <p role="alert" className={s.error}>{state.error}</p>}
      <div className={s.actions}>
        <button type="submit" disabled={pending} className={s.primary}>{pending ? 'Salvo…' : invite ? 'Salva le modifiche' : 'Crea l’invito'}</button>
        <a href={cancelHref} className={s.secondary}>Annulla</a>
      </div>
    </form>
  );
}
