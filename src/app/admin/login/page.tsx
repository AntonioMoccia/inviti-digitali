'use client';

import { useActionState } from 'react';
import type { FormState } from '@/components/InviteForm';
import { login } from '../actions';
import s from '@/components/panel.module.css';

export default function AdminLogin() {
  const [state, action, pending] = useActionState<FormState, FormData>(login, {});
  return (
    <main className={s.loginWrap}>
      <form action={action} className={s.loginCard}>
        <h1 className={s.title}>Pannello inviti</h1>
        <label className={s.field}>Password
          <input name="password" type="password" required autoFocus autoComplete="current-password" />
        </label>
        {state.error && <p role="alert" className={s.error}>{state.error}</p>}
        <button type="submit" disabled={pending} className={s.primary}>{pending ? 'Controllo…' : 'Entra'}</button>
      </form>
    </main>
  );
}
