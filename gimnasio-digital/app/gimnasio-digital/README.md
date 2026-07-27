# 🏋️ Gimnasio Digital

Plataforma completa para entrenar en línea, con aulas organizadas por grupo
muscular (piernas, brazos, espalda, abdominales, pecho, hombros), subida de
videos, cuentas de alumnos, seguimiento de progreso y suscripciones de pago.

## ¿Qué incluye?

- **Autenticación real** de alumnos (registro, login, sesión segura)
- **Aulas por grupo muscular**, cada una con su propia lista de videos
- **Subida de videos** desde un panel de administrador
- **Seguimiento de progreso**: marca automáticamente qué videos completó cada alumno
- **Suscripciones de pago** con Stripe (mensual, se puede cambiar el precio)
- **Base de datos segura** con reglas de acceso (un alumno solo ve su propio progreso, solo pagos activos ven videos, solo el admin sube contenido)

---

## PASO 1: Crear la base de datos (Supabase) — gratis

1. Ve a https://supabase.com y crea una cuenta gratuita.
2. Crea un **nuevo proyecto** (elige una contraseña segura para la base de datos, guárdala).
3. Cuando el proyecto esté listo, ve a **SQL Editor** (menú izquierdo).
4. Abre el archivo `supabase/schema.sql` de este proyecto, copia TODO su contenido,
   pégalo en el editor SQL de Supabase, y dale a **Run**.
   - Esto crea todas las tablas, las 6 aulas iniciales, y las reglas de seguridad.
5. Ve a **Storage** (menú izquierdo) y crea un nuevo bucket llamado exactamente `videos`.
   Marca la opción **Public bucket** (para que los videos se puedan reproducir).
6. Ve a **Settings → API** y copia dos valores, los vas a necesitar:
   - `Project URL`
   - `anon public key`
   - (Más abajo en la misma página) `service_role key` — este es secreto, no lo compartas.

## PASO 2: Crear tu primer usuario administrador

1. Regístrate normalmente en tu app (una vez esté corriendo, ver Paso 4) usando tu correo.
2. En Supabase, ve a **Table Editor → perfiles**, busca tu usuario, y cambia
   la columna `rol` de `alumno` a `admin`. Guarda.
3. Ahora, al iniciar sesión, verás el botón "Subir video" en el menú.

## PASO 3: Configurar los pagos (Stripe) — opcional pero recomendado

1. Crea una cuenta en https://stripe.com
2. Ve a **Developers → API Keys** y copia tu `Publishable key` y `Secret key`.
3. Ve a **Product catalog → Add product**. Crea un producto (ej: "Suscripción mensual"),
   con precio recurrente mensual. Copia el `Price ID` (empieza con `price_...`).
4. Para el webhook (que activa la suscripción automáticamente al pagar), lo configuras
   ya cuando tu sitio esté publicado en internet (ver Paso 5).

## PASO 4: Correr el proyecto en tu computadora

Necesitas tener instalado **Node.js** (https://nodejs.org, versión 18 o superior).

```bash
# 1. Entra a la carpeta del proyecto
cd gimnasio-digital

# 2. Instala las dependencias
npm install

# 3. Copia el archivo de variables de entorno
cp .env.local.example .env.local

# 4. Abre .env.local y llena tus datos reales de Supabase y Stripe

# 5. Corre el proyecto
npm run dev
```

Abre http://localhost:3000 en tu navegador. ¡Ya deberías ver tu gimnasio digital!

## PASO 5: Publicarlo en internet (gratis, con Vercel)

1. Sube este proyecto a un repositorio de GitHub.
2. Ve a https://vercel.com, crea cuenta gratis, y elige "Import Project" desde tu GitHub.
3. En la configuración, agrega las mismas variables de `.env.local` como
   "Environment Variables" en Vercel (incluyendo `SUPABASE_SERVICE_ROLE_KEY`
   que no estaba en el ejemplo — cópiala de Supabase → Settings → API).
4. Dale a Deploy. En unos minutos tendrás tu URL pública (ej: `tugimnasio.vercel.app`).
5. Actualiza `NEXT_PUBLIC_SITE_URL` con esa URL real.
6. En Stripe, ve a **Developers → Webhooks → Add endpoint**, y pon:
   `https://tugimnasio.vercel.app/api/webhook`, seleccionando los eventos
   `checkout.session.completed`, `customer.subscription.deleted`, `invoice.payment_failed`.
   Copia el `Signing secret` que te da y ponlo como `STRIPE_WEBHOOK_SECRET` en Vercel.

---

## Estructura del proyecto

```
app/
  page.tsx                 → Landing pública
  login/, signup/           → Autenticación
  dashboard/                → Panel principal del alumno
  dashboard/suscripcion/    → Página de pago
  aulas/                    → Lista de aulas
  aulas/[categoria]/        → Videos de una aula específica
  admin/upload/             → Subida de videos (solo admin)
  api/checkout/             → Crea sesión de pago Stripe
  api/webhook/              → Recibe confirmaciones de pago
supabase/schema.sql          → Toda la base de datos
components/                  → Navbar y reproductor de video
```

## Cómo agregar más "aulas" (grupos musculares)

Ve a Supabase → Table Editor → `aulas` → Insert row. Agrega `nombre`, `slug`
(sin espacios ni tildes, ej: `gluteos`), `descripcion`, `icono` (un emoji) y `orden`.

## Siguientes mejoras posibles

- Miniaturas/portadas automáticas para cada video
- Panel de estadísticas para el admin (cuántos alumnos activos, videos más vistos)
- Notificaciones por correo cuando se sube contenido nuevo
- App móvil con el mismo backend de Supabase
