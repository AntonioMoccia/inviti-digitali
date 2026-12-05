'use client';

import { useActionState, useState } from 'react';
import type { FormState } from '@/components/InviteForm';
import s from '@/components/panel.module.css';

export function CopyLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className={s.linkBox}>
      <code>{url}</code>
      <button
        type="button" className={s.secondary}
        onClick={async () => { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
      >
        {copied ? 'Copiato' : 'Copia il link'}
      </button>
      <a href={url} target="_blank" rel="noopener noreferrer" className={s.secondary}>Apri</a>
    </div>
  );
}

export function DeleteForm({ action }: { action: (prev: FormState, formData: FormData) => Promise<FormState> }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(action, {});
  return (
    <form action={formAction} className={`${s.form} ${s.dangerZone}`}>
      <label className={s.check}><input type="checkbox" name="confirm" /> Confermo: voglio eliminare questo invito. Non si può annullare.</label>
      {state.error && <p role="alert" className={s.error}>{state.error}</p>}
      <div><button type="submit" disabled={pending} className={s.danger}>Elimina l’invito</button></div>
    </form>
  );
}
