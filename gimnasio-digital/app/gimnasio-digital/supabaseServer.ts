import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export function crearClienteSupabaseServidor() {
  const cookieStore = cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(nombre: string) {
          return cookieStore.get(nombre)?.value;
        },
        set(nombre: string, valor: string, opciones: any) {
          try {
            cookieStore.set({ name: nombre, value: valor, ...opciones });
          } catch {
            // se puede ignorar si se llama desde un Server Component
          }
        },
        remove(nombre: string, opciones: any) {
          try {
            cookieStore.set({ name: nombre, value: '', ...opciones });
          } catch {
            // se puede ignorar si se llama desde un Server Component
          }
        },
      },
    }
  );
}
