import { Pool } from 'pg';

// Un solo pool per istanza del server, riusato tra le richieste.
const globalForDb = globalThis as unknown as { invitiPool?: Pool };

export function db(): Pool {
  if (!globalForDb.invitiPool) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error('DATABASE_URL mancante: impostala nelle variabili di ambiente (vedi .env.example).');
    const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
    // I parametri dopo il "?" (sslmode, channel_binding) si tolgono: la cifratura è impostata qui sotto.
    globalForDb.invitiPool = new Pool({ connectionString: url.split('?')[0], max: 3, ssl: local ? false : { rejectUnauthorized: true } });
  }
  return globalForDb.invitiPool;
}
