const TZ = 'Europe/Rome';

function parts(date: Date, options: Intl.DateTimeFormatOptions): Record<string, string> {
  const out: Record<string, string> = {};
  for (const p of new Intl.DateTimeFormat('it-IT', { timeZone: TZ, ...options }).formatToParts(date)) out[p.type] = p.value;
  return out;
}

export function eventParts(iso: string) {
  const d = new Date(iso);
  const p = parts(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });
  const n = parts(d, { day: 'numeric', month: 'numeric', year: 'numeric' });
  return {
    weekday: p.weekday,
    day: Number(n.day),
    month: Number(n.month),
    monthName: p.month,
    year: Number(n.year),
    time: `${p.hour}:${p.minute}`,
    /** es. "sabato 10 aprile 2027, ore 21:30" */
    long: `${p.weekday} ${p.day} ${p.month} ${p.year}, ore ${p.hour}:${p.minute}`,
    /** es. "10 aprile" */
    short: `${p.day} ${p.month}`,
  };
}

/** es. "25 marzo 2027" a partire da "2027-03-25" */
export function dayLabel(isoDay: string): string {
  const p = parts(new Date(isoDay + 'T12:00:00Z'), { day: 'numeric', month: 'long', year: 'numeric' });
  return `${p.day} ${p.month} ${p.year}`;
}

/** Griglia del mese con la settimana che parte da lunedì: null = casella vuota. */
export function monthGrid(year: number, month: number): (number | null)[] {
  const first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay(); // 0 = domenica
  const offset = (first + 6) % 7;
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return [...Array<null>(offset).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
}
