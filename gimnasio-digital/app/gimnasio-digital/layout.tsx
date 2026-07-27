import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Gimnasio Digital',
  description: 'Entrena desde casa con aulas por grupo muscular',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
