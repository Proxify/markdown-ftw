import { SignJWT, jwtVerify, type JWTPayload } from 'jose'

export interface LicensePayload extends JWTPayload {
  plan: 'monthly' | 'lifetime'
  email: string
  customerId: string
  subscriptionId?: string
}

const getSecret = () => {
  const secret = process.env.JWT_SECRET
  if (!secret) throw new Error('JWT_SECRET not set')
  return new TextEncoder().encode(secret)
}

/**
 * Sign a license JWT after successful Stripe payment.
 */
export async function signLicense(payload: {
  plan: 'monthly' | 'lifetime'
  email: string
  customerId: string
  subscriptionId?: string
}): Promise<string> {
  const secret = getSecret()

  const jwt = new SignJWT({
    plan: payload.plan,
    email: payload.email,
    customerId: payload.customerId,
    subscriptionId: payload.subscriptionId,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setIssuer('markdownftw')
    .setAudience('markdownftw-client')

  // Monthly: expires in 35 days (buffer for renewal)
  // Lifetime: expires in 100 years (effectively never)
  if (payload.plan === 'monthly') {
    jwt.setExpirationTime('35d')
  } else {
    jwt.setExpirationTime('36500d')
  }

  return jwt.sign(secret)
}

/**
 * Verify a license JWT on the client or server.
 */
export async function verifyLicense(token: string): Promise<LicensePayload | null> {
  try {
    const secret = getSecret()
    const { payload } = await jwtVerify(token, secret, {
      issuer: 'markdownftw',
      audience: 'markdownftw-client',
    })
    return payload as LicensePayload
  } catch {
    return null
  }
}
