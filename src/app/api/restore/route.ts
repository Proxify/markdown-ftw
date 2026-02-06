import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { signLicense } from '@/lib/auth/jwt'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

/**
 * Restore a license by email.
 * Searches both customer records AND checkout sessions directly,
 * since one-time payments may not create a customer object.
 */
export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json()

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json({ error: 'Valid email required' }, { status: 400 })
    }

    const normalizedEmail = email.toLowerCase().trim()

    // Strategy 1: Search checkout sessions directly (catches one-time payments)
    // Stripe doesn't filter sessions by email, so we fetch recent ones and match
    const allSessions = await stripe.checkout.sessions.list({ limit: 100 })
    
    for (const session of allSessions.data) {
      const sessionEmail = (
        session.customer_details?.email || 
        session.customer_email || 
        ''
      ).toLowerCase().trim()

      if (sessionEmail !== normalizedEmail) continue
      if (session.metadata?.app !== 'markdownftw') continue
      if (session.payment_status !== 'paid') continue

      const plan = session.metadata?.plan as 'monthly' | 'lifetime'
      const customerId = typeof session.customer === 'string'
        ? session.customer
        : session.customer?.id || ''

      // For lifetime purchases
      if (plan === 'lifetime') {
        const token = await signLicense({
          plan: 'lifetime',
          email: normalizedEmail,
          customerId,
        })

        return NextResponse.json({ token, plan: 'lifetime', email: normalizedEmail })
      }

      // For monthly — verify subscription is still active
      if (plan === 'monthly' && customerId) {
        const subs = await stripe.subscriptions.list({
          customer: customerId,
          status: 'active',
          limit: 10,
        })

        const hasActive = subs.data.some(
          sub => sub.items.data.some(
            item => item.price.id === process.env.STRIPE_MONTHLY_PRICE_ID
          )
        )

        if (hasActive) {
          const token = await signLicense({
            plan: 'monthly',
            email: normalizedEmail,
            customerId,
            subscriptionId: subs.data[0]?.id,
          })

          return NextResponse.json({ token, plan: 'monthly', email: normalizedEmail })
        }
      }
    }

    // Strategy 2: Search by customer record (fallback for older purchases)
    const customers = await stripe.customers.list({
      email: normalizedEmail,
      limit: 10,
    })

    for (const customer of customers.data) {
      // Check active subscriptions
      const subs = await stripe.subscriptions.list({
        customer: customer.id,
        status: 'active',
        limit: 10,
      })

      for (const sub of subs.data) {
        const hasMarkdownFTW = sub.items.data.some(
          item => item.price.id === process.env.STRIPE_MONTHLY_PRICE_ID
        )

        if (hasMarkdownFTW) {
          const token = await signLicense({
            plan: 'monthly',
            email: normalizedEmail,
            customerId: customer.id,
            subscriptionId: sub.id,
          })

          return NextResponse.json({ token, plan: 'monthly', email: normalizedEmail })
        }
      }
    }

    return NextResponse.json(
      { error: 'No active MarkdownFTW purchase found for this email.' },
      { status: 404 }
    )
  } catch (error) {
    console.error('Restore error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Restore failed' },
      { status: 500 }
    )
  }
}
