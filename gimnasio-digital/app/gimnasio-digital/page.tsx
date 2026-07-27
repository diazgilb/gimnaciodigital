import Link from 'next/link';

export default function Inicio() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center text-center px-6">
      <h1 className="text-5xl font-extrabold mb-4">
        🏋️ Gimnasio <span className="text-primario">Digital</span>
      </h1>
      <p className="text-lg text-neutral-400 max-w-xl mb-8">
        Entrena desde cualquier lugar. Aulas por grupo muscular: piernas, brazos,
        espalda, abdomen y más. Videos profesionales, a tu ritmo.
      </p>
      <div className="flex gap-4">
        <Link
          href="/signup"
          className="px-6 py-3 bg-primario rounded-xl font-semibold hover:opacity-90 transition"
        >
          Crear cuenta gratis
        </Link>
        <Link
          href="/login"
          className="px-6 py-3 bg-neutral-800 rounded-xl font-semibold hover:bg-neutral-700 transition"
        >
          Iniciar sesión
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-16 max-w-2xl">
        {['🦵 Piernas', '💪 Brazos', '🏋️ Espalda', '🔥 Abdominales', '🎯 Pecho', '⚡ Hombros'].map(
          (aula) => (
            <div
              key={aula}
              className="px-6 py-4 bg-panel rounded-xl border border-neutral-800"
            >
              {aula}
            </div>
          )
        )}
      </div>
    </main>
  );
}
