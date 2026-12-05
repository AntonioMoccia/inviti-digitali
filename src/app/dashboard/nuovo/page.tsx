import InviteForm from '@/components/InviteForm';
import s from '@/components/panel.module.css';
import { requireUser } from '@/lib/session';
import type { EventType, ThemeId } from '@/lib/types';
import { templates } from '@/themes/catalog';
import { createMine } from '../actions';
import Gallery from './Gallery';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Nuovo invito', robots: { index: false, follow: false } };

type Props = { searchParams: Promise<{ tema?: string; tipo?: string }> };

export default async function NewInvite({ searchParams }: Props) {
  await requireUser();
  const { tema, tipo } = await searchParams;
  const template = templates.find((t) => t.id === tema);
  const type = (['diciottesimo', 'compleanno', 'laurea'] as EventType[]).find((t) => t === tipo);
  return (
    <div className={s.shell}>
      <div className={s.inner}>
        <header className={s.top}>
          <h1 className={s.title}>{template ? `Nuovo invito: ${template.name}` : 'Scegli un modello'}</h1>
          <a href={template ? '/dashboard/nuovo' : '/dashboard'} className={s.secondary}>{template ? 'Cambia modello' : 'Indietro'}</a>
        </header>
        {template
          ? <InviteForm action={createMine} cancelHref="/dashboard" initialTheme={template.id as ThemeId} initialType={type} />
          : <Gallery />}
      </div>
    </div>
  );
}
