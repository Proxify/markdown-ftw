import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { signLicense } from '@/lib/auth/jwt'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

/**
 * Restore a license by email.
 * Looks up Stripe customers by email, checks for active subscriptions
 * or completed one-time payments for MarkdownFTW, and re-issues a JWT.
 */
export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json()

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json({ error: 'Valid email required' }, { status: 400 })
    }

    const normalizedEmail = email.toLowerCase().trim()

    // Find customers with this email
    const customers = await stripe.customers.list({
      email: normalizedEmail,
      limit: 10,
    })

    if (customers.data.length === 0) {
      return NextResponse.json(
        { error: 'No purchase found for this email. Check the email you used at checkout.' },
        { status: 404 }
      )
    }

    // Check each customer for active MarkdownFTW subscriptions or payments
    for (const customer of customers.data) {
      // Check active subscriptions (monthly plan)
      const subscriptions = await stripe.subscriptions.list({
        customer: customer.id,
        status: 'active',
        limit: 10,
      })

      for (const sub of subscriptions.data) {
        // Check if any line item matches our monthly price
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

          return NextResponse.json({
            token,
            plan: 'monthly',
            email: normalizedEmail,
          })
        }
      }

      // Check completed checkout sessions for lifetime purchase
      const sessions = await stripe.checkout.sessions.list({
        customer: customer.id,
        limit: 50,
      })

      for (const session of sessions.data) {
        if (
          session.metadata?.app === 'markdownftw' &&
          session.metadata?.plan === 'lifetime' &&
          session.payment_status === 'paid'
        ) {
          const token = await signLicense({
            plan: 'lifetime',
            email: normalizedEmail,
            customerId: customer.id,
          })

          return NextResponse.json({
            token,
            plan: 'lifetime',
            email: normalizedEmail,
          })
        }
      }

      // Also check payment intents for lifetime (in case checkout session metadata is missing)
      const payments = await stripe.paymentIntents.list({
        customer: customer.id,
        limit: 50,
      })

      for (const payment of payments.data) {
        if (
          payment.metadata?.app === 'markdownftw' &&
          payment.metadata?.plan === 'lifetime' &&
          payment.status === 'succeeded'
        ) {
          const token = await signLicense({
            plan: 'lifetime',
            email: normalizedEmail,
            customerId: customer.id,
          })

          return NextResponse.json({
            token,
            plan: 'lifetime',
            email: normalizedEmail,
          })
        }
      }
    }

    return NextResponse.json(
      { error: 'No active MarkdownFTW subscription or purchase found for this email.' },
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
