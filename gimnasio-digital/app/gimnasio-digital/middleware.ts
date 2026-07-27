import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(nombre) {
          return request.cookies.get(nombre)?.value;
        },
        set(nombre, valor, opciones) {
          response.cookies.set({ name: nombre, value: valor, ...opciones });
        },
        remove(nombre, opciones) {
          response.cookies.set({ name: nombre, value: '', ...opciones });
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();

  const rutasPrivadas = ['/dashboard', '/aulas', '/admin'];
  const esRutaPrivada = rutasPrivadas.some((ruta) =>
    request.nextUrl.pathname.startsWith(ruta)
  );

  if (esRutaPrivada && !user) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: ['/dashboard/:path*', '/aulas/:path*', '/admin/:path*'],
};
