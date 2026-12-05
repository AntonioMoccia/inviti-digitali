import type { EventType, ThemeId } from '@/lib/types';

export interface Template {
  id: ThemeId;
  name: string;
  description: string;
  /** Categorie: i tipi di evento per cui il modello è adatto. */
  eventTypes: EventType[];
  /** Etichette di stile, usate come filtri nel catalogo. */
  tags: string[];
  image: string;
}

/** Catalogo dei modelli. Per aggiungerne uno: crea il tema in src/themes e descrivilo qui. */
export const templates: Template[] = [
  {
    id: 'sipario', name: 'Sipario',
    description: 'Un sipario di velluto si apre sul nome. Programma della serata con le tappe illustrate.',
    eventTypes: ['diciottesimo', 'compleanno', 'laurea'], tags: ['teatrale', 'elegante', 'per tutti', 'scuro'],
    image: '/templates/sipario.jpg',
  },
  {
    id: 'busta', name: 'Busta con sigillo',
    description: 'Busta con pizzo e sigillo di ceralacca, calendario con la data cerchiata. Colore a scelta.',
    eventTypes: ['diciottesimo', 'compleanno', 'laurea'], tags: ['classico', 'elegante', 'per tutti', 'colore a scelta'],
    image: '/templates/busta.jpg',
  },
  {
    id: 'glitter', name: 'Busta glitter',
    description: 'Busta rosa brillantinata, numero di strass e bottoni tondi per luogo e conferma.',
    eventTypes: ['diciottesimo', 'compleanno'], tags: ['glitter', 'rosa', 'per lei', 'chiaro'],
    image: '/templates/glitter.jpg',
  },
];

export const allTags = [...new Set(templates.flatMap((t) => t.tags))];
