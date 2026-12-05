import type { Metadata, Viewport } from 'next';
import '@fontsource/dm-sans/400.css';
import '@fontsource/dm-sans/500.css';
import '@fontsource/dm-sans/700.css';
import '@fontsource/playfair-display/400.css';
import '@fontsource/playfair-display/400-italic.css';
import { siteUrl } from '@/lib/site';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: 'Inviti Digitali', template: '%s · Inviti Digitali' },
  description: 'Inviti digitali per diciottesimi, compleanni e lauree, da mandare con un link su WhatsApp.',
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#3b2a24' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it">
      <body>{children}</body>
    </html>
  );
}
