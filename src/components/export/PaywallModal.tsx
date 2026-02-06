'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Zap, Check, Shield, Infinity, CreditCard, Loader2 } from 'lucide-react'

interface PaywallModalProps {
  isOpen: boolean
  onClose: () => void
}

const PLANS = [
  {
    id: 'monthly' as const,
    name: 'Monthly',
    price: '$4.99',
    period: '/month',
    description: 'Unlimited conversions',
    features: [
      'Unlimited exports to all formats',
      'Priority rendering',
      'Custom themes',
      'No watermarks',
    ],
    recommended: false,
  },
  {
    id: 'lifetime' as const,
    name: 'Lifetime',
    price: '$29',
    period: 'one-time',
    description: 'Pay once, convert forever',
    features: [
      'Everything in Monthly',
      'Lifetime updates',
      'Early access to new formats',
      'Support indie development',
    ],
    recommended: true,
  },
]

export function PaywallModal({ isOpen, onClose }: PaywallModalProps) {
  const [loading, setLoading] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleCheckout = async (plan: 'monthly' | 'lifetime') => {
    setLoading(plan)
    setError(null)

    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Checkout failed')
      }

      if (data.url) {
        window.location.href = data.url
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setLoading(null)
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
          >
            <div className="relative w-full max-w-2xl bg-gradient-to-br from-[#0f0f23] to-[#1a1a3e] border border-white/10 rounded-2xl p-8 shadow-2xl shadow-violet-500/10">
              {/* Close button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 text-white/30 hover:text-white/70 transition-colors"
              >
                <X size={20} />
              </button>

              {/* Header */}
              <div className="text-center mb-8">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/20 border border-violet-500/30 mb-4">
                  <Zap size={14} className="text-violet-400" />
                  <span className="text-xs font-medium text-violet-300 uppercase tracking-wider">
                    Upgrade to Pro
                  </span>
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">
                  You&apos;ve used your free conversions
                </h2>
                <p className="text-white/50 text-sm">
                  Unlock unlimited conversions to PDF, Word, Excel, PowerPoint, and HTML.
                </p>
              </div>

              {/* Error */}
              {error && (
                <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center">
                  {error}
                </div>
              )}

              {/* Plans */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                {PLANS.map((plan) => (
                  <div
                    key={plan.id}
                    className={`relative rounded-xl p-6 border transition-all ${
                      plan.recommended
                        ? 'bg-gradient-to-br from-violet-500/20 to-violet-600/10 border-violet-500/40'
                        : 'bg-white/5 border-white/10 hover:border-white/20'
                    }`}
                  >
                    {plan.recommended && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-violet-500 text-white text-xs font-bold">
                        BEST VALUE
                      </div>
                    )}

                    <div className="mb-4">
                      <h3 className="text-lg font-semibold text-white">{plan.name}</h3>
                      <div className="flex items-baseline gap-1 mt-1">
                        <span className="text-3xl font-bold text-white">{plan.price}</span>
                        <span className="text-white/40 text-sm">{plan.period}</span>
                      </div>
                      <p className="text-white/40 text-sm mt-1">{plan.description}</p>
                    </div>

                    <ul className="space-y-2 mb-6">
                      {plan.features.map((feature) => (
                        <li key={feature} className="flex items-center gap-2 text-sm text-white/70">
                          <Check size={14} className="text-violet-400 flex-shrink-0" />
                          {feature}
                        </li>
                      ))}
                    </ul>

                    <button
                      onClick={() => handleCheckout(plan.id)}
                      disabled={loading !== null}
                      className={`w-full py-2.5 rounded-lg font-medium text-sm transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 ${
                        plan.recommended
                          ? 'bg-violet-500 hover:bg-violet-400 text-white'
                          : 'bg-white/10 hover:bg-white/15 text-white/80'
                      }`}
                    >
                      <span className="flex items-center justify-center gap-2">
                        {loading === plan.id ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <CreditCard size={16} />
                        )}
                        {loading === plan.id ? 'Redirecting...' : `Choose ${plan.name}`}
                      </span>
                    </button>
                  </div>
                ))}
              </div>

              {/* Trust signals */}
              <div className="flex items-center justify-center gap-6 text-xs text-white/30">
                <span className="flex items-center gap-1.5">
                  <Shield size={12} />
                  Secure payment via Stripe
                </span>
                <span className="flex items-center gap-1.5">
                  <Infinity size={12} />
                  Cancel anytime
                </span>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
