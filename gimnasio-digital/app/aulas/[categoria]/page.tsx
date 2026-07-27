import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { crearClienteSupabaseServidor } from '@/lib/supabaseServer';
import Navbar from '@/components/Navbar';
import VideoPlayer from '@/components/VideoPlayer';

export default async function DetalleAula({
  params,
  searchParams,
}: {
  params: { categoria: string };
  searchParams: { video?: string };
}) {
  const supabase = crearClienteSupabaseServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: perfil } = await supabase
    .from('perfiles')
    .select('rol, suscripcion_activa')
    .eq('id', user.id)
    .single();

  const { data: aula } = await supabase
    .from('aulas')
    .select('*')
    .eq('slug', params.categoria)
    .single();

  if (!aula) notFound();

  const { data: videos } = await supabase
    .from('videos')
    .select('*')
    .eq('aula_id', aula.id)
    .eq('publicado', true)
    .order('orden');

  const sinAcceso = !perfil?.suscripcion_activa && perfil?.rol !== 'admin';
  const videoActivo = searchParams.video
    ? videos?.find((v) => v.id === searchParams.video)
    : videos?.[0];

  return (
    <>
      <Navbar esAdmin={perfil?.rol === 'admin'} />
      <main className="px-6 py-10 max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-1">
          {aula.icono} {aula.nombre}
        </h1>
        <p className="text-neutral-400 mb-8">{aula.descripcion}</p>

        {sinAcceso ? (
          <div className="bg-panel border border-primario/40 rounded-xl p-8 text-center">
            <p className="mb-4">Necesitas una suscripción activa para ver estos videos.</p>
            <Link
              href="/dashboard/suscripcion"
              className="px-5 py-2.5 bg-primario rounded-lg font-semibold"
            >
              Ver planes
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-2">
              {videoActivo ? (
                <>
                  <VideoPlayer
                    videoUrl={videoActivo.video_url}
                    videoId={videoActivo.id}
                    usuarioId={user.id}
                  />
                  <h2 className="text-xl font-semibold mt-4">{videoActivo.titulo}</h2>
                  <p className="text-neutral-400 text-sm mt-1">
                    {videoActivo.descripcion}
                  </p>
                  <span className="inline-block mt-2 text-xs px-2 py-1 bg-neutral-800 rounded-full capitalize">
                    {videoActivo.nivel}
                  </span>
                </>
              ) : (
                <p className="text-neutral-500">
                  Todavía no hay videos publicados en esta aula.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold mb-2 text-neutral-400 text-sm uppercase">
                Videos en esta aula
              </h3>
              {videos?.map((v) => (
                <Link
                  key={v.id}
                  href={`/aulas/${aula.slug}?video=${v.id}`}
                  className={`block px-4 py-3 rounded-lg border text-sm transition ${
                    v.id === videoActivo?.id
                      ? 'border-primario bg-primario/10'
                      : 'border-neutral-800 bg-panel hover:border-neutral-600'
                  }`}
                >
                  {v.titulo}
                </Link>
              ))}
            </div>
          </div>
        )}
      </main>
    </>
  );
}
