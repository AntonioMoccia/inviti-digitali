import { requireAdminPage } from '@/lib/admin';
import { create } from '../actions';
import s from '../admin.module.css';
import InviteForm from '../InviteForm';

export const metadata = { title: 'Nuovo invito', robots: { index: false, follow: false } };

export default async function NewInvite() {
  await requireAdminPage();
  return (
    <div className={s.shell}>
      <div className={s.inner}>
        <header className={s.top}><h1 className={s.title}>Nuovo invito</h1></header>
        <InviteForm action={create} />
      </div>
    </div>
  );
}
