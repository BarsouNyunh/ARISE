import type { Metadata } from 'next';
import { Noto_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const notoSans = Noto_Sans({
  variable: '--font-sans',
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500', '600', '700'],
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-mono',
  subsets: ['latin'],
  weight: ['400', '600', '700'],
});

export const metadata: Metadata = {
  title: 'ARISE — Level Up Workout System',
  description: 'Gamified RPG fitness system inspired by Solo Leveling. FR / KO / MN.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={`${notoSans.variable} ${jetbrainsMono.variable} dark h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#06080F] text-slate-100 selection:bg-sky-500/30">
        {children}
      </body>
    </html>
  );
}
