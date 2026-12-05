import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Termini del servizio' };

// BOZZA da far scrivere o rivedere a un legale prima di vendere. Le parti tra parentesi quadre vanno compilate.
export default function Terms() {
  return (
    <main style={{ maxWidth: 640, margin: '0 auto', padding: '56px 24px', fontSize: 17, lineHeight: 1.6 }}>
      <h1 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 400, fontSize: 40 }}>Termini del servizio</h1>
      <p>Servizio offerto da [NOME E COGNOME O RAGIONE SOCIALE], [PARTITA IVA], [INDIRIZZO], [EMAIL DI CONTATTO].</p>
      <p>Il servizio permette di creare un invito digitale e condividerlo con un link. Possono registrarsi solo persone maggiorenni.</p>
      <p>[PREZZO, MODALITÀ DI PAGAMENTO, DURATA DELLA PUBBLICAZIONE, DIRITTO DI RECESSO, RIMBORSI]</p>
      <p>Chi crea l’invito è responsabile dei dati che inserisce e deve avere il consenso delle persone nominate.</p>
    </main>
  );
}
