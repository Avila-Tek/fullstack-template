import { PostHogPageView } from '@repo/feature-flags/web';
import { projectIdentity } from '@repo/utils';
import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { ClientProviders } from '@/src/context/client-providers';
import './globals.css';

const geistSans = localFont({
  src: './fonts/GeistVF.woff',
  variable: '--font-geist-sans',
});
const geistMono = localFont({
  src: './fonts/GeistMonoVF.woff',
  variable: '--font-geist-mono',
});

export const metadata: Metadata = {
  title: {
    default: projectIdentity.name,
    template: `%s | ${projectIdentity.name}`,
  },
  description: projectIdentity.description,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <ClientProviders>
          {children}
          <PostHogPageView />
        </ClientProviders>
      </body>
    </html>
  );
}
