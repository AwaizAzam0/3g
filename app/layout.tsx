import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, DM_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-sans',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: '3G — GRUB & GDM Customizer',
  description:
    'User-friendly Linux desktop customization studio for GRUB2 and GDM themes, with Debian, Fedora, and Arch installation scripts by AwaizAzam.',
  openGraph: {
    title: '3G — GRUB & GDM Customizer',
    description:
      'User-friendly Linux desktop customization studio for GRUB2 and GDM themes, with Debian, Fedora, and Arch installation scripts by AwaizAzam.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: '3G — GRUB & GDM Customizer',
    description:
      'User-friendly Linux desktop customization studio for GRUB2 and GDM themes, with Debian, Fedora, and Arch installation scripts by AwaizAzam.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#F6F7F9] text-slate-900 font-sans antialiased selection:bg-blue-600 selection:text-white"
      >
        {children}
      </body>
    </html>
  );
}
