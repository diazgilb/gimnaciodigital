import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { crearClienteSupabaseServidor } from '@/lib/supabaseServer';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST() {
  const supabase = crearClienteSupabaseServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
  }

  const sesion = await stripe.checkout.sessions.create({
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [
      {
        price: process.env.STRIPE_PRICE_ID!,
        quantity: 1,
      },
    ],
    customer_email: user.email,
    client_reference_id: user.id,
    success_url: `${process.env.NEXT_PUBLIC_SITE_URL}/dashboard?pago=exitoso`,
    cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL}/dashboard?pago=cancelado`,
  });

  return NextResponse.json({ url: sesion.url });
}
