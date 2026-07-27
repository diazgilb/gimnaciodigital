import Link from 'next/link';
import { redirect } from 'next/navigation';
import { crearClienteSupabaseServidor } from '@/lib/supabaseServer';
import Navbar from '@/components/Navbar';

export default async function Dashboard() {
  const supabase = crearClienteSupabaseServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: perfil } = await supabase
    .from('perfiles')
    .select('*')
    .eq('id', user.id)
    .single();

  const { data: aulas } = await supabase
    .from('aulas')
    .select('*, videos(count)')
    .order('orden');

  const { count: videosCompletados } = await supabase
    .from('progreso')
    .select('*', { count: 'exact', head: true })
    .eq('usuario_id', user.id)
    .eq('completado', true);

  return (
    <>
      <Navbar esAdmin={perfil?.rol === 'admin'} />
      <main className="px-6 py-10 max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">
          Hola, {perfil?.nombre || 'Alumno'} 👋
        </h1>
        <p className="text-neutral-400 mb-8">
          Has completado <span className="text-primario font-semibold">{videosCompletados || 0}</span> entrenamientos.
        </p>

        {!perfil?.suscripcion_activa && (
          <div className="bg-panel border border-primario/40 rounded-xl p-5 mb-8 flex items-center justify-between">
            <div>
              <p className="font-semibold">Tu suscripción no está activa</p>
              <p className="text-sm text-neutral-400">
                Activa tu plan para acceder a todos los videos de entrenamiento.
              </p>
            </div>
            <Link
              href="/dashboard/suscripcion"
              className="px-4 py-2 bg-primario rounded-lg font-semibold whitespace-nowrap"
            >
              Suscribirme
            </Link>
          </div>
        )}

        <h2 className="text-xl font-semibold mb-4">Aulas de entrenamiento</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {aulas?.map((aula: any) => (
            <Link
              key={aula.id}
              href={`/aulas/${aula.slug}`}
              className="bg-panel border border-neutral-800 rounded-xl p-6 hover:border-primario transition group"
            >
              <div className="text-4xl mb-3">{aula.icono}</div>
              <h3 className="font-semibold text-lg group-hover:text-primario transition">
                {aula.nombre}
              </h3>
              <p className="text-sm text-neutral-500 mt-1">
                {aula.videos?.[0]?.count ?? 0} videos
              </p>
            </Link>
          ))}
        </div>
      </main>
    </>
  );
}
