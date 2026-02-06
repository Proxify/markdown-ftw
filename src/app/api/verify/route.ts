import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  
})

/**
 * Verify a checkout session and retrieve the license token.
 * Called by the client after successful Stripe Checkout redirect.
 */
export async function POST(req: NextRequest) {
  try {
    const { sessionId } = await req.json()

    if (!sessionId) {
      return NextResponse.json({ error: 'Missing session ID' }, { status: 400 })
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId)

    // Verify this is a MarkdownFTW session
    if (session.metadata?.app !== 'markdownftw') {
      return NextResponse.json({ error: 'Invalid session' }, { status: 400 })
    }

    // Check payment status
    if (session.payment_status !== 'paid') {
      return NextResponse.json({ error: 'Payment not completed' }, { status: 400 })
    }

    const licenseToken = session.metadata?.license_token

    if (!licenseToken) {
      // Webhook hasn't fired yet — generate token now as fallback
      const { signLicense } = await import('@/lib/auth/jwt')

      const plan = session.metadata?.plan as 'monthly' | 'lifetime'
      const email = session.customer_details?.email || session.customer_email || ''
      const customerId = typeof session.customer === 'string'
        ? session.customer
        : session.customer?.id || ''
      const subscriptionId = typeof session.subscription === 'string'
        ? session.subscription
        : session.subscription?.id

      const token = await signLicense({
        plan,
        email,
        customerId,
        subscriptionId: subscriptionId || undefined,
      })

      return NextResponse.json({
        token,
        plan,
        email,
      })
    }

    return NextResponse.json({
      token: licenseToken,
      plan: session.metadata?.plan,
      email: session.customer_details?.email,
    })
  } catch (error) {
    console.error('Verify error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Verification failed' },
      { status: 500 }
    )
  }
}
