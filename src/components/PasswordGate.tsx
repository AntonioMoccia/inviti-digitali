'use client';

import { useActionState } from 'react';
import { unlock, type UnlockState } from '@/app/i/[slug]/actions';
import styles from './PasswordGate.module.css';

export default function PasswordGate({ slug }: { slug: string }) {
  const [state, action, pending] = useActionState<UnlockState, FormData>(unlock.bind(null, slug), {});
  return (
    <main className={styles.wrap}>
      <form action={action} className={styles.card}>
        <h1 className={styles.title}>Invito riservato</h1>
        <p className={styles.text}>Inserisci la password che hai ricevuto insieme al link.</p>
        <label className={styles.label} htmlFor="password">Password</label>
        <input
          id="password" name="password" type="password" required autoFocus autoComplete="off"
          className={styles.input} aria-describedby={state.error ? 'password-error' : undefined} aria-invalid={Boolean(state.error)}
        />
        {state.error && <p id="password-error" role="alert" className={styles.error}>{state.error}</p>}
        <button type="submit" disabled={pending} className={styles.button}>{pending ? 'Controllo…' : 'Apri l’invito'}</button>
      </form>
    </main>
  );
}
