'use client';

import { ThemeProvider as NextThemesProvider } from 'next-themes';
import * as React from 'react';

// next-themes renders an inline <script> to set the theme before paint. The
// server-rendered one is what runs; on the client React 19 warns about any
// executable <script> it renders, so there it is marked as inert data.
const THEME_SCRIPT_PROPS =
  typeof window === 'undefined' ? undefined : { type: 'application/json' };

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      enableColorScheme
      scriptProps={THEME_SCRIPT_PROPS}
    >
      {children}
    </NextThemesProvider>
  );
}
