import { describe, it, expect, beforeEach, vi } from 'vitest'
import { getUsage, incrementUsage, canConvert, getRemainingConversions, setPro } from '@/lib/utils/usage'

// Mock the license module so isPro() returns what we want
vi.mock('@/lib/auth/license', () => ({
  isPro: vi.fn(() => false),
  getActiveLicense: vi.fn(() => null),
  storeLicense: vi.fn(),
  clearLicense: vi.fn(),
  getLicenseToken: vi.fn(() => null),
}))

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => { store[key] = value }),
    removeItem: vi.fn((key: string) => { delete store[key] }),
    clear: vi.fn(() => { store = {} }),
  }
})()

Object.defineProperty(window, 'localStorage', { value: localStorageMock })

describe('Usage Tracking', () => {
  beforeEach(() => {
    localStorageMock.clear()
    vi.clearAllMocks()
  })

  it('starts with 0 conversions', () => {
    const usage = getUsage()
    expect(usage.conversions).toBe(0)
    expect(usage.maxFree).toBe(2)
    expect(usage.isPro).toBe(false)
  })

  it('increments conversion count', () => {
    incrementUsage()
    const usage = getUsage()
    expect(usage.conversions).toBe(1)
  })

  it('allows conversion when under limit', () => {
    expect(canConvert()).toBe(true)
  })

  it('blocks conversion after reaching limit', () => {
    incrementUsage()
    incrementUsage()
    expect(canConvert()).toBe(false)
  })

  it('tracks remaining conversions', () => {
    expect(getRemainingConversions()).toBe(2)
    incrementUsage()
    expect(getRemainingConversions()).toBe(1)
    incrementUsage()
    expect(getRemainingConversions()).toBe(0)
  })

  it('allows unlimited conversions for pro users', async () => {
    // Mock isPro to return true
    const licenseModule = await import('@/lib/auth/license')
    vi.mocked(licenseModule.isPro).mockReturnValue(true)

    incrementUsage()
    incrementUsage()
    incrementUsage()
    expect(canConvert()).toBe(true)
    expect(getRemainingConversions()).toBe(Infinity)

    // Reset mock
    vi.mocked(licenseModule.isPro).mockReturnValue(false)
  })

  it('persists to localStorage', () => {
    incrementUsage()
    expect(localStorageMock.setItem).toHaveBeenCalled()
  })
})
