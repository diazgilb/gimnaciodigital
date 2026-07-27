'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { crearClienteSupabase } from '@/lib/supabaseClient';
import Navbar from '@/components/Navbar';

export default function SubirVideo() {
  const supabase = crearClienteSupabase();
  const router = useRouter();

  const [aulas, setAulas] = useState<any[]>([]);
  const [aulaId, setAulaId] = useState('');
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [nivel, setNivel] = useState('principiante');
  const [archivo, setArchivo] = useState<File | null>(null);
  const [subiendo, setSubiendo] = useState(false);
  const [progreso, setProgreso] = useState(0);
  const [mensaje, setMensaje] = useState('');
  const [esAdmin, setEsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    async function verificar() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }
      const { data: perfil } = await supabase
        .from('perfiles')
        .select('rol')
        .eq('id', user.id)
        .single();

      if (perfil?.rol !== 'admin') {
        router.push('/dashboard');
        return;
      }
      setEsAdmin(true);

      const { data: listaAulas } = await supabase
        .from('aulas')
        .select('*')
        .order('orden');
      setAulas(listaAulas || []);
      if (listaAulas?.[0]) setAulaId(listaAulas[0].id);
    }
    verificar();
  }, []);

  async function manejarEnvio(e: React.FormEvent) {
    e.preventDefault();
    if (!archivo || !aulaId || !titulo) return;

    setSubiendo(true);
    setMensaje('');

    try {
      // 1. Subir el archivo de video a Supabase Storage
      const nombreArchivo = `${Date.now()}-${archivo.name.replace(/\s+/g, '-')}`;
      const { error: errorSubida } = await supabase.storage
        .from('videos')
        .upload(nombreArchivo, archivo, {
          cacheControl: '3600',
          upsert: false,
        });

      if (errorSubida) throw errorSubida;

      // 2. Obtener la URL pública del video
      const { data: urlPublica } = supabase.storage
        .from('videos')
        .getPublicUrl(nombreArchivo);

      // 3. Guardar el registro del video en la base de datos
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const { error: errorInsertar } = await supabase.from('videos').insert({
        aula_id: aulaId,
        titulo,
        descripcion,
        nivel,
        video_url: urlPublica.publicUrl,
        creado_por: user?.id,
      });

      if (errorInsertar) throw errorInsertar;

      setMensaje('✅ Video subido correctamente.');
      setTitulo('');
      setDescripcion('');
      setArchivo(null);
    } catch (err: any) {
      setMensaje('❌ Error: ' + err.message);
    } finally {
      setSubiendo(false);
      setProgreso(0);
    }
  }

  if (esAdmin === null) {
    return <p className="p-10 text-center text-neutral-500">Verificando permisos...</p>;
  }

  return (
    <>
      <Navbar esAdmin />
      <main className="px-6 py-10 max-w-lg mx-auto">
        <h1 className="text-2xl font-bold mb-6">Subir nuevo video</h1>

        <form onSubmit={manejarEnvio} className="space-y-4">
          <div>
            <label className="block text-sm mb-1 text-neutral-400">Aula</label>
            <select
              value={aulaId}
              onChange={(e) => setAulaId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-700"
            >
              {aulas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.icono} {a.nombre}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm mb-1 text-neutral-400">Título</label>
            <input
              required
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ej: Sentadillas para principiantes"
              className="w-full px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-700"
            />
          </div>

          <div>
            <label className="block text-sm mb-1 text-neutral-400">Descripción</label>
            <textarea
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-700"
            />
          </div>

          <div>
            <label className="block text-sm mb-1 text-neutral-400">Nivel</label>
            <select
              value={nivel}
              onChange={(e) => setNivel(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-700"
            >
              <option value="principiante">Principiante</option>
              <option value="intermedio">Intermedio</option>
              <option value="avanzado">Avanzado</option>
            </select>
          </div>

          <div>
            <label className="block text-sm mb-1 text-neutral-400">
              Archivo de video (MP4)
            </label>
            <input
              type="file"
              accept="video/mp4,video/quicktime,video/webm"
              required
              onChange={(e) => setArchivo(e.target.files?.[0] || null)}
              className="w-full text-sm text-neutral-400"
            />
          </div>

          {mensaje && <p className="text-sm">{mensaje}</p>}

          <button
            type="submit"
            disabled={subiendo}
            className="w-full py-2.5 bg-primario rounded-lg font-semibold hover:opacity-90 transition disabled:opacity-50"
          >
            {subiendo ? 'Subiendo video...' : 'Subir video'}
          </button>
        </form>
      </main>
    </>
  );
}
