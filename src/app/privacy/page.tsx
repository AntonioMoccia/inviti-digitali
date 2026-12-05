import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Informativa sulla privacy' };

// BOZZA da far rivedere a un legale prima della pubblicazione. Le parti tra parentesi quadre vanno compilate.
export default function Privacy() {
  return (
    <main style={{ maxWidth: 640, margin: '0 auto', padding: '56px 24px', fontSize: 17, lineHeight: 1.6 }}>
      <h1 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 400, fontSize: 40 }}>Informativa sulla privacy</h1>
      <p>Titolare del trattamento: [NOME E COGNOME O RAGIONE SOCIALE], [INDIRIZZO], [EMAIL DI CONTATTO].</p>
      <h2>Chi visita un invito</h2>
      <p>
        Le pagine degli inviti non usano cookie di tracciamento né strumenti di analisi. Se l’invito è protetto da password, dopo
        l’inserimento viene salvato un cookie tecnico che serve solo a non richiederla a ogni visita.
      </p>
      <p>
        La conferma di presenza si invia con WhatsApp: il messaggio parte dal tuo telefono e arriva direttamente a chi ti ha
        invitato. Questo sito non riceve e non conserva la tua risposta.
      </p>
      <h2>Chi ordina un invito</h2>
      <p>
        Per creare l’invito trattiamo i dati forniti da chi lo ordina: nome del festeggiato, data e luogo della festa, numero
        WhatsApp per le conferme. Li usiamo solo per pubblicare l’invito e li cancelliamo [N] giorni dopo la data della festa.
      </p>
      <h2>I tuoi diritti</h2>
      <p>Puoi chiedere accesso, rettifica o cancellazione dei dati scrivendo a [EMAIL DI CONTATTO].</p>
    </main>
  );
}
