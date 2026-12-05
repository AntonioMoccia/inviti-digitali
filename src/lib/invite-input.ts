import { hashPassword } from './auth';
import type { InviteInput } from './invites';
import type { EventType, ProgramIcon, ProgramItem, ThemeId } from './types';

const THEMES: ThemeId[] = ['sipario', 'busta', 'glitter'];
const TYPES: EventType[] = ['diciottesimo', 'compleanno', 'laurea'];
const ICONS: ProgramIcon[] = ['brindisi', 'cena', 'torta', 'ballo'];

const text = (f: FormData, k: string, max: number) => String(f.get(k) ?? '').trim().slice(0, max);

/** Controlla e ripulisce i dati di un invito. Restituisce il messaggio di errore se qualcosa non va. */
export function parseInvite(f: FormData): InviteInput | string {
  const theme = text(f, 'theme', 20) as ThemeId;
  if (!THEMES.includes(theme)) return 'Scegli un modello.';
  const eventType = text(f, 'eventType', 20) as EventType;
  if (!TYPES.includes(eventType)) return 'Scegli il tipo di evento.';
  const firstName = text(f, 'firstName', 40);
  const eventLocal = text(f, 'eventLocal', 16);
  const venueName = text(f, 'venueName', 80);
  const venueAddress = text(f, 'venueAddress', 120);
  const rsvpDeadline = text(f, 'rsvpDeadline', 10);
  const whatsapp = text(f, 'whatsapp', 20).replace(/\D/g, '');
  const expiresAt = text(f, 'expiresAt', 10) || null;
  const accent = text(f, 'accent', 7);
  if (!firstName || !venueName || !venueAddress) return 'Compila nome, luogo e indirizzo.';
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(eventLocal)) return 'Indica data e ora della festa.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(rsvpDeadline)) return 'Indica entro quando confermare.';
  if (expiresAt && !/^\d{4}-\d{2}-\d{2}$/.test(expiresAt)) return 'La data di scadenza non è valida.';
  if (whatsapp.length < 9 || whatsapp.length > 15) return 'Il numero WhatsApp va scritto con il prefisso, es. 393331234567.';
  if (accent && !/^#[0-9a-fA-F]{6}$/.test(accent)) return 'Il colore va scritto come #5E1626.';

  const extra: InviteInput['extra'] = {};
  if (eventType === 'compleanno') {
    const age = Number(text(f, 'age', 3));
    if (Number.isInteger(age) && age > 0 && age < 120) extra.age = age;
  }
  if (theme === 'sipario') {
    const h1 = text(f, 'headline1', 40), h2 = text(f, 'headline2', 40);
    if (h1 || h2) extra.locationHeadline = [h1, h2];
    const c1 = text(f, 'closing1', 40), c2 = text(f, 'closing2', 40);
    if (c1 || c2) extra.closingLine = [c1, c2];
    // Una riga per tappa: "21:30 | Il primo brindisi | brindisi" (l'icona è facoltativa)
    const program: ProgramItem[] = [];
    for (const line of text(f, 'program', 1000).split('\n')) {
      const [time, title, icon] = line.split('|').map((p) => p.trim());
      if (!time || !title) continue;
      program.push({ time: time.slice(0, 5), title: title.slice(0, 60), ...(ICONS.includes(icon as ProgramIcon) ? { icon: icon as ProgramIcon } : {}) });
    }
    if (program.length) extra.program = program.slice(0, 8);
  }

  return {
    theme, eventType, firstName, eventLocal, venueName, venueAddress,
    mapsQuery: text(f, 'mapsQuery', 160) || `${venueName} ${venueAddress}`,
    dressCode: text(f, 'dressCode', 120) || null,
    rsvpDeadline, whatsapp, accent: theme === 'busta' && accent ? accent : null, extra, expiresAt,
  };
}

/** hash: stringa = nuova password, null = togli la password, undefined = lascia com'è. */
export function parseInvitePassword(f: FormData): { hash: string | null | undefined; error?: string } {
  if (f.get('removePassword') === 'on') return { hash: null };
  const password = String(f.get('password') ?? '').trim();
  if (!password) return { hash: undefined };
  if (password.length < 6 || password.length > 100) return { hash: undefined, error: 'La password deve avere almeno 6 caratteri.' };
  return { hash: hashPassword(password) };
}
