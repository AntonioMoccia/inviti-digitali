import { randomBytes } from 'node:crypto';
import { db } from './db';
import type { EventType, Invite, InviteStatus, ProgramItem, PublicInvite, ThemeId } from './types';

const DAY = 86_400_000;

interface Extra { locationHeadline?: [string, string]; program?: ProgramItem[]; closingLine?: [string, string]; age?: number }

interface Row {
  slug: string; theme: ThemeId; event_type: EventType; status: InviteStatus; owner_id: string | null; owner_email: string | null;
  first_name: string; event_at: Date; event_local: string;
  venue_name: string; venue_address: string; maps_query: string; dress_code: string | null;
  rsvp_deadline: string; whatsapp: string; accent: string | null; extra: Extra;
  password_hash: string | null; expires_at: string | null;
}

// Date e orari tornano come testo già nel fuso italiano, così non dipendono dal fuso del server.
const COLUMNS = `i.slug, i.theme, i.event_type, i.status, i.owner_id, u.email as owner_email, i.first_name, i.event_at,
  to_char(i.event_at at time zone 'Europe/Rome', 'YYYY-MM-DD"T"HH24:MI') as event_local,
  i.venue_name, i.venue_address, i.maps_query, i.dress_code,
  to_char(i.rsvp_deadline, 'YYYY-MM-DD') as rsvp_deadline, i.whatsapp, i.accent, i.extra, i.password_hash,
  to_char(i.expires_at, 'YYYY-MM-DD') as expires_at`;
const FROM = 'from invites i left join users u on u.id = i.owner_id';

function toInvite(r: Row) {
  return {
    slug: r.slug, theme: r.theme, eventType: r.event_type, age: r.extra.age, firstName: r.first_name,
    date: r.event_at.toISOString(), eventLocal: r.event_local,
    venue: { name: r.venue_name, address: r.venue_address, mapsQuery: r.maps_query },
    dressCode: r.dress_code ?? undefined, rsvpDeadline: r.rsvp_deadline, whatsapp: r.whatsapp, accent: r.accent ?? undefined,
    locationHeadline: r.extra.locationHeadline, program: r.extra.program, closingLine: r.extra.closingLine,
    passwordHash: r.password_hash ?? undefined, expiresAt: r.expires_at ?? undefined,
    status: r.status, ownerId: r.owner_id ?? undefined, ownerEmail: r.owner_email ?? undefined,
  } satisfies Invite & Record<string, unknown>;
}

export type StoredInvite = ReturnType<typeof toInvite>;

export async function getInvite(slug: string): Promise<StoredInvite | undefined> {
  if (!/^[a-z0-9-]{1,40}$/.test(slug)) return undefined;
  const { rows } = await db().query<Row>(`select ${COLUMNS} ${FROM} where i.slug = $1`, [slug]);
  return rows[0] ? toInvite(rows[0]) : undefined;
}

export async function listInvites(): Promise<StoredInvite[]> {
  const { rows } = await db().query<Row>(`select ${COLUMNS} ${FROM} order by i.created_at desc`);
  return rows.map(toInvite);
}

export async function listInvitesByOwner(ownerId: string): Promise<StoredInvite[]> {
  const { rows } = await db().query<Row>(`select ${COLUMNS} ${FROM} where i.owner_id = $1 order by i.created_at desc`, [ownerId]);
  return rows.map(toInvite);
}

/** Dati che arrivano dai moduli. eventLocal è l'ora italiana, es. 2027-04-10T21:30 */
export interface InviteInput {
  theme: ThemeId; eventType: EventType; firstName: string; eventLocal: string;
  venueName: string; venueAddress: string; mapsQuery: string; dressCode: string | null;
  rsvpDeadline: string; whatsapp: string; accent: string | null; extra: Extra; expiresAt: string | null;
}

/** Indirizzo casuale di 10 caratteri, senza lettere e cifre ambigue. */
export function newSlug(): string {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
  let slug = '';
  for (const b of randomBytes(10)) slug += alphabet[b % alphabet.length];
  return slug;
}

export async function createInvite(
  input: InviteInput, passwordHash: string | null, owner: { id: string | null; status: InviteStatus },
): Promise<string> {
  const slug = newSlug();
  await db().query(
    `insert into invites (slug, theme, event_type, first_name, event_at, venue_name, venue_address, maps_query, dress_code,
       rsvp_deadline, whatsapp, accent, extra, password_hash, expires_at, owner_id, status)
     values ($1, $2, $3, $4, ($5::timestamp at time zone 'Europe/Rome'), $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)`,
    [slug, input.theme, input.eventType, input.firstName, input.eventLocal, input.venueName, input.venueAddress, input.mapsQuery,
      input.dressCode, input.rsvpDeadline, input.whatsapp, input.accent, JSON.stringify(input.extra), passwordHash, input.expiresAt,
      owner.id, owner.status],
  );
  return slug;
}

/** passwordHash: stringa = nuova password, null = togli la password, undefined = lascia com'è. */
export async function updateInvite(slug: string, input: InviteInput, passwordHash: string | null | undefined): Promise<void> {
  await db().query(
    `update invites set theme = $2, event_type = $3, first_name = $4, event_at = ($5::timestamp at time zone 'Europe/Rome'),
       venue_name = $6, venue_address = $7, maps_query = $8, dress_code = $9, rsvp_deadline = $10, whatsapp = $11, accent = $12,
       extra = $13, expires_at = $14, password_hash = case when $15::boolean then $16 else password_hash end
     where slug = $1`,
    [slug, input.theme, input.eventType, input.firstName, input.eventLocal, input.venueName, input.venueAddress, input.mapsQuery,
      input.dressCode, input.rsvpDeadline, input.whatsapp, input.accent, JSON.stringify(input.extra), input.expiresAt,
      passwordHash !== undefined, passwordHash ?? null],
  );
}

export async function setStatus(slug: string, status: InviteStatus): Promise<void> {
  await db().query('update invites set status = $2 where slug = $1', [slug, status]);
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

/** Solo i campi che servono al tema: niente impronta della password, proprietario o stato. */
export function toPublic(i: StoredInvite): PublicInvite {
  return {
    slug: i.slug, theme: i.theme, eventType: i.eventType, age: i.age, firstName: i.firstName, date: i.date, venue: i.venue,
    dressCode: i.dressCode, rsvpDeadline: i.rsvpDeadline, whatsapp: i.whatsapp, locationHeadline: i.locationHeadline,
    program: i.program, closingLine: i.closingLine, accent: i.accent,
  };
}
