// Uso: npm run hash -- "la-password"
// Stampa l'impronta da incollare nel campo passwordHash dell'invito.
import { randomBytes, scryptSync } from 'node:crypto';

const password = process.argv[2];
if (!password || password.length < 6) {
  console.error('Dammi una password di almeno 6 caratteri:  npm run hash -- "la-password"');
  process.exit(1);
}
const salt = randomBytes(16);
const hash = scryptSync(password.normalize('NFKC'), salt, 32);
console.log(`scrypt:${salt.toString("hex")}:${hash.toString("hex")}`);
