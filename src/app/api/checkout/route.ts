import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  
})

export async function POST(req: NextRequest) {
  try {
    const { plan } = await req.json()

    if (!plan || !['monthly', 'lifetime'].includes(plan)) {
      return NextResponse.json({ error: 'Invalid plan' }, { status: 400 })
    }

    const priceId =
      plan === 'monthly'
        ? process.env.STRIPE_MONTHLY_PRICE_ID!
        : process.env.STRIPE_LIFETIME_PRICE_ID!

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3456'

    const sessionParams: Stripe.Checkout.SessionCreateParams = {
      mode: plan === 'monthly' ? 'subscription' : 'payment',
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: `${appUrl}?session_id={CHECKOUT_SESSION_ID}&success=true`,
      cancel_url: `${appUrl}?canceled=true`,
      metadata: {
        app: 'markdownftw',
        plan,
      },
    }

    // For one-time payments, ensure a customer record is created
    // so we can look them up later for license restore
    if (plan === 'lifetime') {
      sessionParams.customer_creation = 'always'
      sessionParams.payment_intent_data = {
        metadata: { app: 'markdownftw', plan: 'lifetime' },
      }
    }

    const session = await stripe.checkout.sessions.create(sessionParams)

    return NextResponse.json({ url: session.url })
  } catch (error) {
    console.error('Checkout error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Checkout failed' },
      { status: 500 }
    )
  }
}
