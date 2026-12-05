import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ADMIN_COOKIE, isValidAdminToken } from './auth';
import { userFromSession, type User } from './users';

export const SESSION_COOKIE = 'session';

export async function currentUser(): Promise<User | undefined> {
  const jar = await cookies();
  return userFromSession(jar.get(SESSION_COOKIE)?.value);
}

/** Da chiamare in cima alle pagine e alle azioni della dashboard. */
export async function requireUser(): Promise<User> {
  const user = await currentUser();
  if (!user) redirect('/accedi');
  return user;
}

export async function isAdmin(): Promise<boolean> {
  const jar = await cookies();
  return isValidAdminToken(jar.get(ADMIN_COOKIE)?.value);
}
