import { ImageResponse } from 'next/og';
import { eventCopy } from '@/lib/copy';
import { getInvite, isExpired } from '@/lib/invites';

// Immagine che compare nella chat di WhatsApp quando si incolla il link.
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const dynamic = 'force-dynamic';

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const invite = await getInvite(slug);
  const hidden = !invite || invite.status !== 'published' || isExpired(invite) || Boolean(invite.passwordHash);
  const title = hidden ? 'Invito riservato' : invite.firstName;
  const look = {
    sipario: { bg: 'linear-gradient(180deg, #6B4A3B 0%, #3B2A24 70%)', side: '#7A5643', base: '#D9B66F', text: '#F3E7DA', name: '#F3DFA6' },
    busta: { bg: invite?.accent ?? '#5E1626', side: 'rgba(255,255,255,.12)', base: '#EBDCC5', text: '#F6E9DC', name: '#FFFDF9' },
    glitter: { bg: 'linear-gradient(180deg, #F9DDE2 0%, #F3BFC9 70%)', side: '#E79AAB', base: '#FFFFFF', text: '#5A2A38', name: '#A8546C' },
  }[hidden ? 'sipario' : invite.theme];
  const kicker = hidden ? 'Hai ricevuto un invito' : eventCopy(invite).kicker;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          background: look.bg, color: look.text,
          borderLeft: `90px solid ${look.side}`, borderRight: `90px solid ${look.side}`, borderBottom: `18px solid ${look.base}`,
        }}
      >
        <div style={{ fontSize: 34, letterSpacing: 10, textTransform: 'uppercase', display: 'flex' }}>{kicker}</div>
        <div style={{ fontSize: hidden ? 110 : 170, marginTop: 18, color: look.name, display: 'flex' }}>{title}</div>
        <div style={{ fontSize: 34, marginTop: 26, display: 'flex' }}>Tocca per aprire</div>
      </div>
    ),
    size,
  );
}
