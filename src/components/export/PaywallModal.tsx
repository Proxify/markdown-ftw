'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Zap, Check, Shield, Infinity, CreditCard, Loader2, Mail, ArrowLeft } from 'lucide-react'
import { storeLicense } from '@/lib/auth/license'

interface PaywallModalProps {
  isOpen: boolean
  onClose: () => void
  onLicenseRestored?: () => void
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

export function PaywallModal({ isOpen, onClose, onLicenseRestored }: PaywallModalProps) {
  const [loading, setLoading] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [showRestore, setShowRestore] = useState(false)
  const [restoreEmail, setRestoreEmail] = useState('')
  const [restoreLoading, setRestoreLoading] = useState(false)
  const [restoreSuccess, setRestoreSuccess] = useState<string | null>(null)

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

  const handleRestore = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!restoreEmail.trim()) return

    setRestoreLoading(true)
    setError(null)
    setRestoreSuccess(null)

    try {
      const response = await fetch('/api/restore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: restoreEmail.trim() }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Restore failed')
      }

      if (data.token) {
        storeLicense(data.token)
        setRestoreSuccess(`License restored! Plan: ${data.plan}`)
        // Notify parent to refresh license state
        onLicenseRestored?.()
        // Auto-close after a moment
        setTimeout(() => {
          onClose()
          // Force reload to pick up new license
          window.location.reload()
        }, 1500)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Restore failed')
    } finally {
      setRestoreLoading(false)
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

              <AnimatePresence mode="wait">
                {showRestore ? (
                  /* Restore Purchase View */
                  <motion.div
                    key="restore"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                  >
                    <button
                      onClick={() => { setShowRestore(false); setError(null); setRestoreSuccess(null) }}
                      className="flex items-center gap-1.5 text-white/40 hover:text-white/70 text-sm mb-6 transition-colors"
                    >
                      <ArrowLeft size={14} />
                      Back to plans
                    </button>

                    <div className="text-center mb-8">
                      <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-violet-500/20 border border-violet-500/30 mb-4">
                        <Mail size={24} className="text-violet-400" />
                      </div>
                      <h2 className="text-2xl font-bold text-white mb-2">
                        Restore Your Purchase
                      </h2>
                      <p className="text-white/50 text-sm">
                        Enter the email you used at checkout and we&apos;ll restore your license.
                      </p>
                    </div>

                    {/* Error */}
                    {error && (
                      <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center">
                        {error}
                      </div>
                    )}

                    {/* Success */}
                    {restoreSuccess && (
                      <div className="mb-4 p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400 text-sm text-center flex items-center justify-center gap-2">
                        <Check size={16} />
                        {restoreSuccess}
                      </div>
                    )}

                    <form onSubmit={handleRestore} className="space-y-4">
                      <input
                        type="email"
                        value={restoreEmail}
                        onChange={(e) => setRestoreEmail(e.target.value)}
                        placeholder="your@email.com"
                        required
                        className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-violet-500/50 focus:outline-none text-white placeholder-white/30 text-sm transition-colors"
                        autoFocus
                      />
                      <button
                        type="submit"
                        disabled={restoreLoading || !restoreEmail.trim()}
                        className="w-full py-3 rounded-xl bg-violet-500 hover:bg-violet-400 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium text-sm transition-all flex items-center justify-center gap-2"
                      >
                        {restoreLoading ? (
                          <>
                            <Loader2 size={16} className="animate-spin" />
                            Looking up your purchase...
                          </>
                        ) : (
                          <>
                            <Mail size={16} />
                            Restore License
                          </>
                        )}
                      </button>
                    </form>
                  </motion.div>
                ) : (
                  /* Plans View */
                  <motion.div
                    key="plans"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                  >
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

                    {/* Trust signals + Restore */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 text-xs text-white/30">
                        <span className="flex items-center gap-1.5">
                          <Shield size={12} />
                          Secure via Stripe
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Infinity size={12} />
                          Cancel anytime
                        </span>
                      </div>
                      <button
                        onClick={() => { setShowRestore(true); setError(null) }}
                        className="text-xs text-violet-400/60 hover:text-violet-400 transition-colors"
                      >
                        Already paid? Restore purchase →
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
