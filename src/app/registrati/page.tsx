import { redirect } from 'next/navigation';
import AccountForm from '@/components/AccountForm';
import { currentUser } from '@/lib/session';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Registrati' };

export default async function Page() {
  if (await currentUser()) redirect('/dashboard');
  return <AccountForm mode="registrati" />;
}
