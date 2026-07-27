'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { crearClienteSupabase } from '@/lib/supabaseClient';

export default function Navbar({ esAdmin }: { esAdmin?: boolean }) {
  const router = useRouter();
  const supabase = crearClienteSupabase();

  async function cerrarSesion() {
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  }

  return (
    <nav className="flex items-center justify-between px-6 py-4 bg-panel border-b border-neutral-800">
      <Link href="/dashboard" className="text-xl font-bold text-primario">
        🏋️ Gimnasio Digital
      </Link>
      <div className="flex items-center gap-6 text-sm">
        <Link href="/dashboard" className="hover:text-primario transition">
          Panel
        </Link>
        <Link href="/aulas" className="hover:text-primario transition">
          Aulas
        </Link>
        {esAdmin && (
          <Link href="/admin/upload" className="hover:text-primario transition">
            Subir video
          </Link>
        )}
        <button
          onClick={cerrarSesion}
          className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 transition"
        >
          Cerrar sesión
        </button>
      </div>
    </nav>
  );
}
