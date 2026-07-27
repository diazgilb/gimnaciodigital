'use client';

import { useRef } from 'react';
import { crearClienteSupabase } from '@/lib/supabaseClient';

export default function VideoPlayer({
  videoUrl,
  videoId,
  usuarioId,
}: {
  videoUrl: string;
  videoId: string;
  usuarioId: string;
}) {
  const supabase = crearClienteSupabase();
  const yaMarcado = useRef(false);

  // Marca el video como completado cuando el alumno lo ve casi entero
  async function alAvanzarTiempo(e: React.SyntheticEvent<HTMLVideoElement>) {
    const video = e.currentTarget;
    if (yaMarcado.current) return;
    if (video.currentTime / video.duration > 0.9) {
      yaMarcado.current = true;
      await supabase.from('progreso').upsert(
        {
          usuario_id: usuarioId,
          video_id: videoId,
          completado: true,
          segundos_vistos: Math.floor(video.currentTime),
          ultima_vez: new Date().toISOString(),
        },
        { onConflict: 'usuario_id,video_id' }
      );
    }
  }

  return (
    <video
      src={videoUrl}
      controls
      className="w-full rounded-xl bg-black aspect-video"
      onTimeUpdate={alAvanzarTiempo}
    />
  );
}
