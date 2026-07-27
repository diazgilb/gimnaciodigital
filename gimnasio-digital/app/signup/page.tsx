'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { crearClienteSupabase } from '@/lib/supabaseClient';

export default function Signup() {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');
  const [exito, setExito] = useState(false);
  const [cargando, setCargando] = useState(false);
  const router = useRouter();
  const supabase = crearClienteSupabase();

  async function manejarEnvio(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setCargando(true);

    const { error } = await supabase.auth.signUp({
      email: correo,
      password: clave,
      options: {
        data: { nombre },
      },
    });

    setCargando(false);

    if (error) {
      setError(error.message);
      return;
    }

    setExito(true);
  }

  if (exito) {
    return (
      <main className="min-h-screen flex items-center justify-center px-6 text-center">
        <div className="max-w-sm">
          <h1 className="text-2xl font-bold mb-4">¡Revisa tu correo! 📩</h1>
          <p className="text-neutral-400 mb-6">
            Te enviamos un enlace de confirmación. Una vez confirmes, podrás iniciar
            sesión.
          </p>
          <Link href="/login" className="text-primario hover:underline">
            Ir a iniciar sesión
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <form
        onSubmit={manejarEnvio}
        className="w-full max-w-sm bg-panel p-8 rounded-2xl border border-neutral-800"
      >
        <h1 className="text-2xl font-bold mb-6 text-center">Crear cuenta</h1>

        {error && (
          <p className="bg-red-950 text-red-400 text-sm px-3 py-2 rounded-lg mb-4">
            {error}
          </p>
        )}

        <label className="block text-sm mb-1 text-neutral-400">Nombre</label>
        <input
          required
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          className="w-full mb-4 px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-700 focus:border-primario outline-none"
        />

        <label className="block text-sm mb-1 text-neutral-400">Correo</label>
        <input
          type="email"
          required
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
          className="w-full mb-4 px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-700 focus:border-primario outline-none"
        />

        <label className="block text-sm mb-1 text-neutral-400">Contraseña</label>
        <input
          type="password"
          required
          minLength={6}
          value={clave}
          onChange={(e) => setClave(e.target.value)}
          className="w-full mb-6 px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-700 focus:border-primario outline-none"
        />

        <button
          type="submit"
          disabled={cargando}
          className="w-full py-2.5 bg-primario rounded-lg font-semibold hover:opacity-90 transition disabled:opacity-50"
        >
          {cargando ? 'Creando cuenta...' : 'Crear cuenta'}
        </button>

        <p className="text-sm text-neutral-500 mt-4 text-center">
          ¿Ya tienes cuenta?{' '}
          <Link href="/login" className="text-primario hover:underline">
            Inicia sesión
          </Link>
        </p>
      </form>
    </main>
  );
}
