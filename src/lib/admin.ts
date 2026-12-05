import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ADMIN_COOKIE, isValidAdminToken } from './auth';

/** Da chiamare in cima a ogni pagina del pannello. */
export async function requireAdminPage(): Promise<void> {
  const jar = await cookies();
  if (!isValidAdminToken(jar.get(ADMIN_COOKIE)?.value)) redirect('/admin/login');
}
