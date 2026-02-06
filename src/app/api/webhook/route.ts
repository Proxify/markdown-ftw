import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { signLicense } from '@/lib/auth/jwt'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  
})

/**
 * Stripe webhook handler.
 * Receives payment events and issues JWT license tokens.
 * 
 * For now, we store the token in the checkout session metadata
 * and the client retrieves it via the verify endpoint.
 */
export async function POST(req: NextRequest) {
  const body = await req.text()
  const signature = req.headers.get('stripe-signature')

  if (!signature) {
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 })
  }

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (err) {
    console.error('Webhook signature verification failed:', err)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        
        if (session.metadata?.app !== 'markdownftw') break

        const plan = session.metadata?.plan as 'monthly' | 'lifetime'
        const email = session.customer_details?.email || session.customer_email || ''
        const customerId = typeof session.customer === 'string' 
          ? session.customer 
          : session.customer?.id || ''
        const subscriptionId = typeof session.subscription === 'string'
          ? session.subscription
          : session.subscription?.id

        // Generate license JWT
        const token = await signLicense({
          plan,
          email,
          customerId,
          subscriptionId: subscriptionId || undefined,
        })

        // Store token in session metadata for client retrieval
        await stripe.checkout.sessions.update(session.id, {
          metadata: {
            ...session.metadata,
            license_token: token,
          },
        })

        console.log(`License issued: ${plan} for ${email}`)
        break
      }

      case 'customer.subscription.deleted': {
        // Subscription canceled — token will naturally expire
        console.log('Subscription canceled:', event.data.object)
        break
      }

      default:
        // Unhandled event type
        break
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Webhook handler error:', error)
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    )
  }
}
