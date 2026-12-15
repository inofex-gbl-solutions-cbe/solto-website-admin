import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { sget, imgUrl } from '@/lib/server';

export async function generateMetadata(): Promise<Metadata> {
  const s: any = (await sget('/public/settings'))?.site || {};
  const name = s.companyName || 'Your Company';
  return {
    title: { default: `${name} Admin`, template: '%s' },
    // favicon from Settings > Website branding (the admin panel sets its own in app/admin/layout.tsx)
    ...(s.favicon ? { icons: { icon: imgUrl(s.favicon), shortcut: imgUrl(s.favicon), apple: imgUrl(s.favicon) } } : {}),
  };
}

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });

export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
