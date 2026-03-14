import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Retirement Planning Calculator — FinCal Innovation Hackathon | HDFC Mutual Fund',
  description:
    'An engaging, educational retirement planning calculator. Understand how much you need to save today for a comfortable tomorrow. Investor Education & Awareness initiative by HDFC Mutual Fund.',
  keywords: 'retirement planning, SIP, mutual fund, retirement corpus, HDFC, investor education, financial planning India',
  authors: [{ name: 'Neermay Sawant' }, { name: 'Shrushti Nipane' }],
  robots: 'index, follow',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#224c87',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Montserrat:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body suppressHydrationWarning>
        <a href="#main-content" className="skip-link">Skip to main content</a>
        {children}
      </body>
    </html>
  );
}
