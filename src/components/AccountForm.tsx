'use client';

import Link from 'next/link';
import { startTransition, useActionState, type FormEvent } from 'react';
import { register, signIn } from '@/app/account-actions';
import type { FormState } from './InviteForm';
import s from './panel.module.css';

export default function AccountForm({ mode }: { mode: 'registrati' | 'accedi' }) {
  const isNew = mode === 'registrati';
  const [state, action, pending] = useActionState<FormState, FormData>(isNew ? register : signIn, {});
  // Invio manuale: così dopo un errore i campi restano compilati.
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => action(data));
  };
  return (
    <main className={s.loginWrap}>
      <form onSubmit={onSubmit} className={s.loginCard}>
        <h1 className={s.title}>{isNew ? 'Crea il tuo account' : 'Accedi'}</h1>
        {isNew && (
          <label className={s.field}>Il tuo nome
            <input name="name" required maxLength={60} autoComplete="name" />
          </label>
        )}
        <label className={s.field}>Email
          <input name="email" type="email" required maxLength={160} autoComplete="email" />
        </label>
        <label className={s.field}>Password
          <input name="password" type="password" required minLength={isNew ? 8 : 1} autoComplete={isNew ? 'new-password' : 'current-password'} />
          {isNew && <small>Almeno 8 caratteri.</small>}
        </label>
        {isNew && (
          <label className={s.check}>
            <input type="checkbox" name="adult" required />
            <span>Ho almeno 18 anni e accetto <Link href="/termini">termini</Link> e <Link href="/privacy">privacy</Link>.</span>
          </label>
        )}
        {state.error && <p role="alert" className={s.error}>{state.error}</p>}
        <button type="submit" disabled={pending} className={s.primary}>{pending ? 'Un momento…' : isNew ? 'Registrati' : 'Entra'}</button>
        <p className={s.lead} style={{ margin: 0, fontSize: 15 }}>
          {isNew ? <>Hai già un account? <Link href="/accedi">Accedi</Link></> : <>Non hai un account? <Link href="/registrati">Registrati</Link></>}
        </p>
      </form>
    </main>
  );
}
