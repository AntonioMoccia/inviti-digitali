import { randomBytes } from 'node:crypto';
import { db } from './db';
import type { Invite, ProgramItem, PublicInvite, ThemeId } from './types';

const DAY = 86_400_000;

interface Row {
  slug: string; theme: ThemeId; first_name: string; event_at: Date; event_local: string;
  venue_name: string; venue_address: string; maps_query: string; dress_code: string | null;
  rsvp_deadline: string; whatsapp: string; accent: string | null;
  extra: { locationHeadline?: [string, string]; program?: ProgramItem[]; closingLine?: [string, string] };
  password_hash: string | null; expires_at: string | null;
}

// Date e orari tornano come testo già nel fuso italiano, così non dipendono dal fuso del server.
const COLUMNS = `slug, theme, first_name, event_at,
  to_char(event_at at time zone 'Europe/Rome', 'YYYY-MM-DD"T"HH24:MI') as event_local,
  venue_name, venue_address, maps_query, dress_code,
  to_char(rsvp_deadline, 'YYYY-MM-DD') as rsvp_deadline, whatsapp, accent, extra, password_hash,
  to_char(expires_at, 'YYYY-MM-DD') as expires_at`;

function toInvite(r: Row): Invite & { eventLocal: string } {
  return {
    slug: r.slug, theme: r.theme, firstName: r.first_name, date: r.event_at.toISOString(), eventLocal: r.event_local,
    venue: { name: r.venue_name, address: r.venue_address, mapsQuery: r.maps_query },
    dressCode: r.dress_code ?? undefined, rsvpDeadline: r.rsvp_deadline, whatsapp: r.whatsapp, accent: r.accent ?? undefined,
    locationHeadline: r.extra.locationHeadline, program: r.extra.program, closingLine: r.extra.closingLine,
    passwordHash: r.password_hash ?? undefined, expiresAt: r.expires_at ?? undefined,
  };
}

export type StoredInvite = ReturnType<typeof toInvite>;

export async function getInvite(slug: string): Promise<StoredInvite | undefined> {
  if (!/^[a-z0-9-]{1,40}$/.test(slug)) return undefined;
  const { rows } = await db().query<Row>(`select ${COLUMNS} from invites where slug = $1`, [slug]);
  return rows[0] ? toInvite(rows[0]) : undefined;
}

export async function listInvites(): Promise<StoredInvite[]> {
  const { rows } = await db().query<Row>(`select ${COLUMNS} from invites order by event_at desc`);
  return rows.map(toInvite);
}

/** Dati che arrivano dal pannello. eventLocal è l'ora italiana, es. 2027-04-10T21:30 */
export interface InviteInput {
  theme: ThemeId; firstName: string; eventLocal: string;
  venueName: string; venueAddress: string; mapsQuery: string; dressCode: string | null;
  rsvpDeadline: string; whatsapp: string; accent: string | null; extra: Row['extra']; expiresAt: string | null;
}

/** Indirizzo casuale di 10 caratteri, senza lettere e cifre ambigue. */
export function newSlug(): string {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
  let slug = '';
  for (const b of randomBytes(10)) slug += alphabet[b % alphabet.length];
  return slug;
}

export async function createInvite(input: InviteInput, passwordHash: string | null): Promise<string> {
  const slug = newSlug();
  await db().query(
    `insert into invites (slug, theme, first_name, event_at, venue_name, venue_address, maps_query, dress_code,
       rsvp_deadline, whatsapp, accent, extra, password_hash, expires_at)
     values ($1, $2, $3, ($4::timestamp at time zone 'Europe/Rome'), $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
    [slug, input.theme, input.firstName, input.eventLocal, input.venueName, input.venueAddress, input.mapsQuery, input.dressCode,
      input.rsvpDeadline, input.whatsapp, input.accent, JSON.stringify(input.extra), passwordHash, input.expiresAt],
  );
  return slug;
}

/** passwordHash: stringa = nuova password, null = togli la password, undefined = lascia com'è. */
export async function updateInvite(slug: string, input: InviteInput, passwordHash: string | null | undefined): Promise<void> {
  await db().query(
    `update invites set theme = $2, first_name = $3, event_at = ($4::timestamp at time zone 'Europe/Rome'), venue_name = $5,
       venue_address = $6, maps_query = $7, dress_code = $8, rsvp_deadline = $9, whatsapp = $10, accent = $11, extra = $12,
       expires_at = $13, password_hash = case when $14::boolean then $15 else password_hash end
     where slug = $1`,
    [slug, input.theme, input.firstName, input.eventLocal, input.venueName, input.venueAddress, input.mapsQuery, input.dressCode,
      input.rsvpDeadline, input.whatsapp, input.accent, JSON.stringify(input.extra), input.expiresAt,
      passwordHash !== undefined, passwordHash ?? null],
  );
}

export async function deleteInvite(slug: string): Promise<void> {
  await db().query('delete from invites where slug = $1', [slug]);
}

export function isExpired(invite: Invite, now = Date.now()): boolean {
  const end = invite.expiresAt
    ? new Date(invite.expiresAt + 'T23:59:59+01:00').getTime()
    : new Date(invite.date).getTime() + 3 * DAY;
  return now > end;
}

export function toPublic(invite: Invite): PublicInvite {
  const { passwordHash: _hash, expiresAt: _exp, ...rest } = invite;
  const clean = rest as PublicInvite & { eventLocal?: string };
  delete clean.eventLocal;
  return clean;
}
