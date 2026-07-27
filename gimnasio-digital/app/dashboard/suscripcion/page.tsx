'use client';

import { useState } from 'react';
import Navbar from '@/components/Navbar';

export default function Suscripcion() {
  const [cargando, setCargando] = useState(false);

  async function iniciarPago() {
    setCargando(true);
    const res = await fetch('/api/checkout', { method: 'POST' });
    const { url } = await res.json();
    if (url) window.location.href = url;
    setCargando(false);
  }

  return (
    <>
      <Navbar />
      <main className="px-6 py-10 max-w-md mx-auto text-center">
        <h1 className="text-3xl font-bold mb-2">Activa tu plan</h1>
        <p className="text-neutral-400 mb-8">
          Acceso ilimitado a todas las aulas de entrenamiento.
        </p>

        <div className="bg-panel border border-neutral-800 rounded-2xl p-8">
          <p className="text-4xl font-extrabold mb-1">
            $19.99<span className="text-base text-neutral-500">/mes</span>
          </p>
          <ul className="text-sm text-neutral-400 my-6 space-y-2 text-left">
            <li>✅ Acceso a todas las aulas (piernas, brazos, espalda, etc.)</li>
            <li>✅ Videos nuevos cada semana</li>
            <li>✅ Seguimiento de tu progreso</li>
            <li>✅ Cancela cuando quieras</li>
          </ul>
          <button
            onClick={iniciarPago}
            disabled={cargando}
            className="w-full py-3 bg-primario rounded-xl font-semibold hover:opacity-90 transition disabled:opacity-50"
          >
            {cargando ? 'Redirigiendo a pago...' : 'Suscribirme ahora'}
          </button>
        </div>
      </main>
    </>
  );
}
