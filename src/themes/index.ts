import type { ComponentType } from 'react';
import type { PublicInvite, ThemeId } from '@/lib/types';
import Busta from './busta/Busta';
import Glitter from './glitter/Glitter';
import Sipario from './sipario/Sipario';

/** Per aggiungere un tema: crea la cartella, aggiungi l'id a ThemeId in lib/types.ts e registralo qui. */
export const themes: Record<ThemeId, ComponentType<{ invite: PublicInvite }>> = {
  sipario: Sipario,
  busta: Busta,
  glitter: Glitter,
};
