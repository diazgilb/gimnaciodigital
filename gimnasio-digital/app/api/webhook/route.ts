import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

// Este cliente usa la service_role key porque el webhook no tiene sesión de usuario
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: Request) {
  const cuerpo = await req.text();
  const firma = req.headers.get('stripe-signature')!;

  let evento: Stripe.Event;

  try {
    evento = stripe.webhooks.constructEvent(
      cuerpo,
      firma,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err: any) {
    return NextResponse.json({ error: `Webhook error: ${err.message}` }, { status: 400 });
  }

  // Pago de suscripción completado
  if (evento.type === 'checkout.session.completed') {
    const sesion = evento.data.object as Stripe.Checkout.Session;
    const usuarioId = sesion.client_reference_id;

    if (usuarioId) {
      await supabaseAdmin
        .from('perfiles')
        .update({
          suscripcion_activa: true,
          suscripcion_id: sesion.subscription as string,
        })
        .eq('id', usuarioId);
    }
  }

  // Suscripción cancelada o pago fallido -> quitar acceso
  if (
    evento.type === 'customer.subscription.deleted' ||
    evento.type === 'invoice.payment_failed'
  ) {
    const objeto = evento.data.object as any;
    const suscripcionId = objeto.id || objeto.subscription;

    await supabaseAdmin
      .from('perfiles')
      .update({ suscripcion_activa: false })
      .eq('suscripcion_id', suscripcionId);
  }

  return NextResponse.json({ recibido: true });
}
