'use client'

import { useState, useEffect, useCallback } from 'react'
import { getActiveLicense, storeLicense, clearLicense, isPro, type ClientLicense } from '@/lib/auth/license'

/**
 * Hook to manage license state and handle post-checkout verification.
 */
export function useLicense() {
  const [license, setLicense] = useState<ClientLicense | null>(null)
  const [isVerifying, setIsVerifying] = useState(false)
  const [verified, setVerified] = useState(false)

  // Check for existing license on mount
  useEffect(() => {
    const existing = getActiveLicense()
    if (existing) {
      setLicense(existing)
    }
  }, [])

  // Check URL params for post-checkout redirect
  useEffect(() => {
    if (typeof window === 'undefined') return

    const params = new URLSearchParams(window.location.search)
    const sessionId = params.get('session_id')
    const success = params.get('success')

    if (sessionId && success === 'true') {
      verifyCheckout(sessionId)
      // Clean up URL params
      window.history.replaceState({}, '', window.location.pathname)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const verifyCheckout = async (sessionId: string) => {
    setIsVerifying(true)
    try {
      const response = await fetch('/api/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      })

      const data = await response.json()

      if (response.ok && data.token) {
        storeLicense(data.token)
        const activeLicense = getActiveLicense()
        setLicense(activeLicense)
        setVerified(true)
      }
    } catch (err) {
      console.error('License verification failed:', err)
    } finally {
      setIsVerifying(false)
    }
  }

  const logout = useCallback(() => {
    clearLicense()
    setLicense(null)
    setVerified(false)
  }, [])

  return {
    license,
    isPro: license !== null,
    isVerifying,
    verified,
    logout,
  }
}
