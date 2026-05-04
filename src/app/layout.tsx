import './globals.css';

import { GeistMono } from 'geist/font/mono';
import { GeistSans } from 'geist/font/sans';
import type { Metadata } from 'next';
import { Instrument_Serif } from 'next/font/google';
import { ThemeProvider } from 'next-themes';

const instrumentSerif = Instrument_Serif({
  display: 'swap',
  style: ['normal', 'italic'],
  subsets: ['latin'],
  variable: '--font-instrument-serif',
  weight: ['400'],
});

export const metadata: Metadata = {
  title: 'Share Agent — Suzi prototype',
  description: 'Suzi share-agent UX prototype',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" data-theme="pink" data-neutral="gray" suppressHydrationWarning>
      <body className={`${GeistSans.variable} ${GeistMono.variable} ${instrumentSerif.variable} antialiased bg-bg-strong-950 text-text-strong-950`}>
        <ThemeProvider attribute="class" defaultTheme="dark" disableTransitionOnChange>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
