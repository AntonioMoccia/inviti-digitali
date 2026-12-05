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

## Come funziona per i clienti

1. Il cliente si registra su `/registrati` (email, password, conferma di avere almeno 18 anni).
2. Nella dashboard `/dashboard` sceglie "Nuovo invito": filtra i modelli per tipo di evento (diciottesimo, compleanno, laurea)
   e per stile, poi inserisce i dati della festa e le impostazioni (password della pagina, scadenza).
3. L'invito nasce come **bozza**: lo vede solo lui, in anteprima. Con "Chiedi la pubblicazione" passa **in attesa**.
4. Tu lo attivi dal pannello `/admin` ("Pubblica"): solo allora il link `/i/<codice>` è pubblico.

Non ancora presenti: verifica dell'email, recupero della password e pagamento online. Finché mancano, la pubblicazione
resta un passaggio manuale tuo, da fare dopo aver ricevuto il pagamento.

## Il pannello

In `/admin` vedi tutti gli inviti con cliente e stato, li pubblichi o li sospendi, li modifichi, e puoi crearne di tuoi
(pubblicati subito). Della password di una pagina si salva solo l'impronta: annotala prima di salvare.

### Aggiungere un modello al catalogo

Crea il tema in `src/themes/<nome>/`, aggiungi l'id a `ThemeId`, registralo in `src/themes/index.ts` e descrivilo in
`src/themes/catalog.ts` con tipi di evento ed etichette di stile. I testi che cambiano con il tipo di evento stanno in `src/lib/copy.ts`.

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
| Account clienti: password salvate come impronta scrypt, sessioni di 30 giorni di cui si salva solo l'impronta | `src/lib/users.ts` |
| Ogni cliente vede e modifica solo i propri inviti; bozze invisibili agli altri | `src/app/dashboard/actions.ts`, `src/app/i/[slug]/page.tsx` |

Limiti da conoscere:

- Chi ha link e password può inoltrarli: la password restringe l'accesso, non lo rende impossibile.
- Il freno ai tentativi è in memoria, quindi su Vercel vale per singola istanza: rallenta chi prova a caso, non è un
  blocco assoluto. Per un limite rigido serve un archivio condiviso (es. Upstash Redis).
- Il pannello ha una sola password, senza secondo fattore: sceglila lunga e non riusarla. Attiva l'autenticazione a due fattori su Vercel, Neon e GitHub.
- I dati degli inviti stanno nel database Neon: chi ha `DATABASE_URL` li legge tutti.
- Non c'è una Content-Security-Policy restrittiva: da aggiungere se in futuro carichi script di terzi.
- La pagina `/privacy` è una bozza con parti da compilare: falla rivedere a un legale.

## Struttura

```
db/                 schema del database e inviti dimostrativi
src/app/i/[slug]/   pagina dell'invito, verifica password, anteprima del link
src/app/admin/      pannello: accesso, elenco, pubblicazione, modifica, eliminazione
src/app/dashboard/  area clienti: i miei inviti, catalogo dei modelli, modifica
src/app/registrati, src/app/accedi   account dei clienti
src/components/     schermata della password, invito scaduto
src/lib/            database, inviti, date, password e cookie, freno ai tentativi
src/themes/         un tema per cartella, logica di conferma in comune
scripts/            impronta di una password
```
