export default function NotFound() {
  return (
    <main style={{ minHeight: '100svh', display: 'grid', placeItems: 'center', padding: 32, textAlign: 'center' }}>
      <div>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 400, fontSize: 40, margin: 0 }}>Invito non trovato</h1>
        <p style={{ fontSize: 17, color: '#d9c7b8' }}>Controlla il link che hai ricevuto, oppure chiedilo di nuovo a chi ti ha invitato.</p>
      </div>
    </main>
  );
}
