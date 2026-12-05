# Inviti digitali

Sito Next.js che pubblica inviti digitali per i diciott'anni. Ogni invito è una pagina con un indirizzo riservato
(`/i/<codice>`) da mandare su WhatsApp. Per ogni invito puoi decidere se chiedere una password.

## Avvio in locale

```bash
npm install
cp .env.example .env.local     # poi compila le variabili (istruzioni nel file)
psql "$DATABASE_URL" -f db/schema.sql
psql "$DATABASE_URL" -f db/seed-demo.sql   # facoltativo: quattro inviti dimostrativi
npm run dev
```

Il pannello è su http://localhost:3000/admin.

| Invito dimostrativo | Tema | Indirizzo | Password |
| --- | --- | --- | --- |
| Riccardo | `sipario` | `/i/demo-riccardo` | nessuna |
| Riccardo, protetto | `sipario` | `/i/demo-protetto` | `festa2027` |
| Sofia | `busta` | `/i/demo-sofia` | nessuna |
| Giulia | `glitter` | `/i/demo-giulia` | nessuna |

Sono dati inventati: eliminali dal pannello prima di vendere.

## I temi

| Tema | Aspetto | Campi in più |
| --- | --- | --- |
| `sipario` | Sipario di velluto che si apre, sezioni crema e marrone, programma della serata | `locationHeadline`, `program`, `closingLine` |
| `busta` | Busta con pizzo e sigillo di ceralacca, collage, calendario | `accent` (colore della busta; bordeaux se manca) |
| `glitter` | Busta rosa brillantinata, "18" di strass, bottoni tondi Location e Conferma | nessuno |

Il tema si sceglie con il campo `theme` dell'invito. La password funziona allo stesso modo con tutti.

## Creare un invito

1. Entra in `/admin` con la password del pannello.
2. "Nuovo invito": scegli il tema, compila i dati, e se vuoi scrivi una password per la pagina.
3. Dopo il salvataggio compare il link `/i/<codice>` con il bottone "Copia il link": è quello da mandare al cliente.

Dalla stessa pagina modifichi l'invito, cambi o togli la password, o lo elimini.
Del link e della password della pagina si salva solo l'impronta: la password in chiaro non resta da nessuna parte,
quindi annotala prima di salvare.

L'invito smette di essere visibile 3 giorni dopo la festa, salvo una scadenza diversa indicata nel pannello.

### Cambiare la password del pannello

```bash
npm run hash -- "la-nuova-password"
```

Copia la riga stampata nella variabile `ADMIN_PASSWORD_HASH` su Vercel e ripubblica. Le sessioni aperte decadono.

## Pubblicare su Vercel

Il progetto Vercel `inviti-digitali` e il database Neon `inviti-digitali` esistono già, con le variabili
`DATABASE_URL`, `INVITE_SECRET` e `ADMIN_PASSWORD_HASH` impostate. La cartella `.vercel/` collega questo codice a quel progetto.

```bash
npm install
npx vercel --prod
```

In alternativa: carica il codice in un repository GitHub privato e collegalo al progetto da Vercel, Settings, Git.

`NEXT_PUBLIC_SITE_URL` serve solo con un dominio tuo (es. `https://tuodominio.it`); senza, il sito usa il dominio Vercel del progetto.

Il piano Hobby di Vercel è riservato all'uso non commerciale: quando vendi serve il piano Pro o un altro hosting.

## Cosa protegge, e cosa no

| Misura | Dove |
| --- | --- |
| Indirizzi casuali, non indovinabili | `src/lib/invites.ts` |
| Password facoltativa, salvata come impronta scrypt | `src/lib/auth.ts` |
| Senza password corretta il server non manda nessun dato della festa | `src/app/i/[slug]/page.tsx` |
| Cookie di accesso firmato, non leggibile da JavaScript, valido solo per quell'invito | `src/app/i/[slug]/actions.ts` |
| Freno ai tentativi: 5 errori ogni 10 minuti | `src/lib/rate-limit.ts` |
| Inviti esclusi dai motori di ricerca | `src/app/robots.ts`, `next.config.ts` |
| Il link non viene passato ai siti esterni (Maps, WhatsApp) | `Referrer-Policy` in `next.config.ts` |
| Anteprima WhatsApp senza dettagli; negli inviti protetti neanche il nome | `opengraph-image.tsx` |
| Scadenza automatica | `src/lib/invites.ts` |
| Nessun cookie di tracciamento, font serviti dal sito stesso | `src/app/layout.tsx` |
| Pannello protetto da password, sessione di 12 ore, ogni azione ricontrolla l'accesso | `src/app/admin/actions.ts` |

Limiti da conoscere:

- Chi ha link e password può inoltrarli: la password restringe l'accesso, non lo rende impossibile.
- Il freno ai tentativi è in memoria, quindi su Vercel vale per singola istanza: rallenta chi prova a caso, non è un
  blocco assoluto. Per un limite rigido serve un archivio condiviso (es. Upstash Redis).
- Il pannello ha una sola password, senza secondo fattore: sceglila lunga e non riusarla. Attiva l'autenticazione a due fattori su Vercel, Neon e GitHub.
- I dati degli inviti stanno nel database Neon: chi ha `DATABASE_URL` li legge tutti.
- Non c'è una Content-Security-Policy restrittiva: da aggiungere se in futuro carichi script di terzi.
- La pagina `/privacy` è una bozza con parti da compilare: falla rivedere a un legale.

## Aggiungere un tema

1. Crea `src/themes/<nome>/` con il componente e il suo CSS, sul modello di `sipario`.
2. Aggiungi l'id a `ThemeId` in `src/lib/types.ts`.
3. Registralo in `src/themes/index.ts`.

## Struttura

```
db/                 schema del database e inviti dimostrativi
src/app/i/[slug]/   pagina dell'invito, verifica password, anteprima del link
src/app/admin/      pannello: accesso, elenco, creazione, modifica, eliminazione
src/components/     schermata della password, invito scaduto
src/lib/            database, inviti, date, password e cookie, freno ai tentativi
src/themes/         un tema per cartella, logica di conferma in comune
scripts/            impronta di una password
```
