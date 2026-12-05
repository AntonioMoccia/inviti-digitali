/**
 * Freno ai tentativi di password: al massimo 5 errori ogni 10 minuti per indirizzo IP e invito.
 * È in memoria, quindi vale per singola istanza del server: su Vercel rallenta chi prova a caso,
 * ma non è un blocco assoluto. Per un limite rigido serve un archivio condiviso (es. Upstash Redis).
 */
const WINDOW = 10 * 60 * 1000;
const MAX_FAILURES = 5;
const failures = new Map<string, number[]>();

export function isBlocked(key: string, now = Date.now()): boolean {
  const recent = (failures.get(key) ?? []).filter((t) => now - t < WINDOW);
  failures.set(key, recent);
  return recent.length >= MAX_FAILURES;
}

export function recordFailure(key: string, now = Date.now()): void {
  const recent = (failures.get(key) ?? []).filter((t) => now - t < WINDOW);
  recent.push(now);
  failures.set(key, recent);
  if (failures.size > 5000) failures.clear();
}

export function clearFailures(key: string): void {
  failures.delete(key);
}
