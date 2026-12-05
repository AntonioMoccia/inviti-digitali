import type { EventType } from './types';

interface CopyInput { eventType: EventType; age?: number }

/** Testi che cambiano con il tipo di evento. I temi leggono da qui invece di avere "18 anni" scritto dentro. */
export function eventCopy({ eventType, age }: CopyInput) {
  if (eventType === 'laurea') {
    return {
      mark: 'Dr', kicker: 'La laurea di', cardLine: 'si laurea', scriptLine: 'Mi laureo',
      waEvent: 'alla tua festa di laurea', title: (name: string) => `La laurea di ${name}`,
    };
  }
  if (eventType === 'compleanno') {
    const n = age && age > 0 ? age : null;
    return {
      mark: n ? String(n) : '★', kicker: n ? `I ${n} anni di` : 'Il compleanno di',
      cardLine: n ? `compie ${n} anni` : 'festeggia il compleanno', scriptLine: n ? `Festeggio ${n} anni` : 'Festeggio il compleanno',
      waEvent: 'alla tua festa di compleanno', title: (name: string) => (n ? `I ${n} anni di ${name}` : `Il compleanno di ${name}`),
    };
  }
  return {
    mark: '18', kicker: 'I diciott’anni di', cardLine: 'compie 18 anni', scriptLine: 'Divento maggiorenne',
    waEvent: 'al tuo diciottesimo', title: (name: string) => `I 18 anni di ${name}`,
  };
}

export const EVENT_TYPES: { id: EventType; label: string }[] = [
  { id: 'diciottesimo', label: 'Diciottesimo' },
  { id: 'compleanno', label: 'Compleanno' },
  { id: 'laurea', label: 'Laurea' },
];
