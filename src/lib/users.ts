import { createHash, randomBytes } from 'node:crypto';
import { db } from './db';

export interface User { id: string; email: string; name: string }

const sha = (v: string) => createHash('sha256').update(v).digest('hex');

export async function findUserByEmail(email: string): Promise<(User & { passwordHash: string }) | undefined> {
  const { rows } = await db().query('select id, email, name, password_hash from users where email = $1', [email]);
  const r = rows[0];
  return r ? { id: r.id, email: r.email, name: r.name, passwordHash: r.password_hash } : undefined;
}

/** Restituisce undefined se l'email è già registrata. */
export async function createUser(email: string, name: string, passwordHash: string): Promise<User | undefined> {
  const { rows } = await db().query(
    'insert into users (email, name, password_hash) values ($1, $2, $3) on conflict (email) do nothing returning id, email, name',
    [email, name, passwordHash],
  );
  return rows[0];
}

export async function listUsers(): Promise<(User & { invites: number; createdAt: Date })[]> {
  const { rows } = await db().query(
    `select u.id, u.email, u.name, u.created_at, count(i.slug)::int as invites
     from users u left join invites i on i.owner_id = u.id group by u.id order by u.created_at desc`,
  );
  return rows.map((r) => ({ id: r.id, email: r.email, name: r.name, createdAt: r.created_at, invites: r.invites }));
}

/** Crea una sessione di 30 giorni. Nel database va solo l'impronta del codice, mai il codice. */
export async function createSession(userId: string): Promise<string> {
  const token = randomBytes(32).toString('hex');
  await db().query(`insert into sessions (token_hash, user_id, expires_at) values ($1, $2, now() + interval '30 days')`, [sha(token), userId]);
  return token;
}

export async function userFromSession(token: string | undefined): Promise<User | undefined> {
  if (!token || !/^[0-9a-f]{64}$/.test(token)) return undefined;
  const { rows } = await db().query(
    'select u.id, u.email, u.name from sessions s join users u on u.id = s.user_id where s.token_hash = $1 and s.expires_at > now()',
    [sha(token)],
  );
  return rows[0];
}

export async function deleteSession(token: string | undefined): Promise<void> {
  if (token) await db().query('delete from sessions where token_hash = $1', [sha(token)]);
}
