import { redirect } from 'next/navigation';

// Este componente es un fallback. El proxy (src/proxy.ts) se encarga del redirect principal.
export default function RootPage() {
  redirect('/login');
}
