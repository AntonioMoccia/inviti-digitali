export default function Home() {
  return (
    <main style={{ minHeight: '100svh', display: 'grid', placeItems: 'center', padding: 32, textAlign: 'center' }}>
      <div style={{ maxWidth: 440 }}>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 400, fontSize: 48, lineHeight: 1.05, margin: 0 }}>
          [NOME DEL SERVIZIO]
        </h1>
        <p style={{ fontSize: 18, lineHeight: 1.5, color: '#d9c7b8' }}>
          Inviti digitali per i diciott’anni, da mandare con un link su WhatsApp.
        </p>
        <p style={{ marginTop: 40, fontSize: 14 }}>
          <a href="/privacy" style={{ color: '#d9c7b8' }}>Informativa sulla privacy</a>
        </p>
      </div>
    </main>
  );
}
