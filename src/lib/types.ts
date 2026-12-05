export type ThemeId = 'sipario' | 'busta' | 'glitter';
export type EventType = 'diciottesimo' | 'compleanno' | 'laurea';
/** draft = bozza; pending = in attesa di attivazione; published = link pubblico attivo. */
export type InviteStatus = 'draft' | 'pending' | 'published';

export type ProgramIcon = 'brindisi' | 'cena' | 'torta' | 'ballo';

export interface ProgramItem {
  time: string;
  title: string;
  icon?: ProgramIcon;
}

export interface Invite {
  /** Parte finale dell'indirizzo: casuale, non indovinabile. */
  slug: string;
  theme: ThemeId;
  eventType: EventType;
  /** Solo per i compleanni: gli anni che si compiono. */
  age?: number;
  /** Solo il nome di battesimo: niente cognomi sulla pagina. */
  firstName: string;
  /** Data e ora della festa in formato ISO. */
  date: string;
  venue: { name: string; address: string; mapsQuery: string };
  dressCode?: string;
  /** Giorno entro cui confermare, es. 2027-03-25 */
  rsvpDeadline: string;
  /** Numero WhatsApp di chi riceve le conferme, con prefisso e senza +, es. 393331234567 */
  whatsapp: string;
  /** Solo tema sipario: titolo in due righe sopra la location. */
  locationHeadline?: [string, string];
  /** Solo tema sipario: scaletta della serata. */
  program?: ProgramItem[];
  /** Solo tema sipario: frase finale in due righe. */
  closingLine?: [string, string];
  /** Solo tema busta: colore della busta, es. '#5E1626'. */
  accent?: string;
  /** Se presente, la pagina chiede la password. */
  passwordHash?: string;
  /** Giorno dopo il quale l'invito non è più visibile. Se manca: 3 giorni dopo la festa. */
  expiresAt?: string;
}

/** Quello che arriva al browser: mai l'impronta della password. */
export type PublicInvite = Omit<Invite, 'passwordHash' | 'expiresAt'>;
