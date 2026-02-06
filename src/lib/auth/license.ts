/**
 * Client-side license management.
 * Stores and validates JWT license tokens.
 * 
 * Note: The JWT signature can only be verified server-side (requires secret).
 * Client-side we check structure + expiry. The token is validated server-side
 * during issuance — a forged token would need the secret key.
 */

const LICENSE_KEY = 'mftw-license'

export interface ClientLicense {
  plan: 'monthly' | 'lifetime'
  email: string
  exp: number
  iat: number
}

/**
 * Store a license token received from the server.
 */
export function storeLicense(token: string): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(LICENSE_KEY, token)
  } catch {
    // Storage unavailable
  }
}

/**
 * Get the stored license token.
 */
export function getLicenseToken(): string | null {
  if (typeof window === 'undefined') return null
  try {
    return localStorage.getItem(LICENSE_KEY)
  } catch {
    return null
  }
}

/**
 * Decode and validate the license (client-side check).
 * Only checks structure and expiry — signature is verified server-side.
 */
export function getActiveLicense(): ClientLicense | null {
  const token = getLicenseToken()
  if (!token) return null

  try {
    // Decode JWT payload (base64url)
    const parts = token.split('.')
    if (parts.length !== 3) return null

    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')))

    // Check required fields
    if (!payload.plan || !payload.email || !payload.exp) return null

    // Check expiry
    const now = Math.floor(Date.now() / 1000)
    if (payload.exp < now) {
      // Token expired — clear it
      clearLicense()
      return null
    }

    return {
      plan: payload.plan,
      email: payload.email,
      exp: payload.exp,
      iat: payload.iat,
    }
  } catch {
    return null
  }
}

/**
 * Check if user has an active pro license.
 */
export function isPro(): boolean {
  return getActiveLicense() !== null
}

/**
 * Clear stored license (logout / expiry).
 */
export function clearLicense(): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.removeItem(LICENSE_KEY)
  } catch {
    // Storage unavailable
  }
}
