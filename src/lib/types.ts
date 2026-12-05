export type ThemeId = 'sipario' | 'busta' | 'glitter';

export type ProgramIcon = 'brindisi' | 'cena' | 'torta' | 'ballo';

export interface ProgramItem {
  time: string;
  title: string;
  icon?: ProgramIcon;
}

export interface Invite {
  /** Parte finale dell'indirizzo: casuale, non indovinabile (la genera il pannello). */
  slug: string;
  theme: ThemeId;
  /** Solo il nome di battesimo: niente cognomi sulla pagina. */
  firstName: string;
  /** Data e ora della festa in formato ISO con fuso orario, es. 2027-04-10T21:30:00+02:00 */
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
  /** Solo tema busta: colore della busta, es. '#5E1626' (bordeaux), '#55602F' (oliva), '#1F2E4D' (blu notte). */
  accent?: string;
  /** Se presente, la pagina chiede la password. Si genera con: npm run hash -- "la-password" */
  passwordHash?: string;
  /** Giorno dopo il quale l'invito non è più visibile. Se manca: 3 giorni dopo la festa. */
  expiresAt?: string;
}

/** Quello che arriva al browser: mai l'impronta della password. */
export type PublicInvite = Omit<Invite, 'passwordHash' | 'expiresAt'>;
