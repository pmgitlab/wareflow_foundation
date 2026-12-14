import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'WAREFLOW | Warehouse Operations', description: 'Enterprise warehouse and fulfilment platform' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en-AU"><body>{children}</body></html>; }
