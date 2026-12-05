'use client';

import { useEffect, useMemo, useState } from 'react';
import { eventCopy } from '@/lib/copy';
import { eventParts } from '@/lib/format';
import type { PublicInvite } from '@/lib/types';

const two = (n: number) => String(n).padStart(2, '0');

/** Conto alla rovescia. Parte da "–": si calcola solo nel browser, così server e client coincidono. */
export function useCountdown(iso: string) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const target = new Date(iso).getTime();
    const tick = () => setLeft(Math.max(0, target - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [iso]);
  if (left === null) return { days: '–', hours: '–', mins: '–', secs: '–' };
  return {
    days: String(Math.floor(left / 86_400_000)),
    hours: two(Math.floor((left % 86_400_000) / 3_600_000)),
    mins: two(Math.floor((left % 3_600_000) / 60_000)),
    secs: two(Math.floor((left % 60_000) / 1000)),
  };
}

/** Stato del modulo di conferma e link WhatsApp con il messaggio già scritto. Uguale per tutti i temi. */
export function useRsvp(invite: PublicInvite) {
  const [name, setName] = useState('');
  const [choice, setChoice] = useState<'si' | 'no' | ''>('');
  const [guests, setGuests] = useState(1);
  const [note, setNote] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(false);

  const when = useMemo(() => eventParts(invite.date), [invite.date]);
  const copy = eventCopy(invite);
  const trimmed = name.trim();
  const valid = trimmed.length > 0 && choice !== '';
  const message =
    (choice === 'si'
      ? `Ciao ${invite.firstName}! Sono ${trimmed} e confermo: ${copy.waEvent} del ${when.short} ci sarò. Persone in tutto: ${guests}.`
      : `Ciao ${invite.firstName}! Sono ${trimmed}. Purtroppo ${copy.waEvent} del ${when.short} non potrò esserci.`) +
    (note.trim() ? ` Note: ${note.trim()}` : '');

  return {
    when, copy,
    name, choice, guests, note, sent, error,
    firstWord: trimmed.split(' ')[0],
    waLink: `https://wa.me/${invite.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`,
    mapsLink: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(invite.venue.mapsQuery)}`,
    setName: (v: string) => { setName(v); setError(false); },
    setNote,
    pick: (v: 'si' | 'no') => { setChoice(v); setError(false); },
    plus: () => setGuests((g) => Math.min(10, g + 1)),
    minus: () => setGuests((g) => Math.max(1, g - 1)),
    /** Da mettere su onClick del link WhatsApp: blocca l'apertura se mancano nome o risposta. */
    onSend: (e: { preventDefault: () => void }) => { if (valid) setSent(true); else { e.preventDefault(); setError(true); } },
    reset: () => setSent(false),
  };
}
