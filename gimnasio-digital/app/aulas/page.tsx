import Link from 'next/link';
import { redirect } from 'next/navigation';
import { crearClienteSupabaseServidor } from '@/lib/supabaseServer';
import Navbar from '@/components/Navbar';

export default async function ListaAulas() {
  const supabase = crearClienteSupabaseServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: perfil } = await supabase
    .from('perfiles')
    .select('rol')
    .eq('id', user.id)
    .single();

  const { data: aulas } = await supabase
    .from('aulas')
    .select('*, videos(count)')
    .order('orden');

  return (
    <>
      <Navbar esAdmin={perfil?.rol === 'admin'} />
      <main className="px-6 py-10 max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Todas las aulas</h1>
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
              <p className="text-sm text-neutral-500 mt-1">{aula.descripcion}</p>
              <p className="text-xs text-neutral-600 mt-3">
                {aula.videos?.[0]?.count ?? 0} videos disponibles
              </p>
            </Link>
          ))}
        </div>
      </main>
    </>
  );
}
