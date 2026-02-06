import type { UsageData } from '@/types'
import { isPro } from '@/lib/auth/license'

const STORAGE_KEY = 'mftw-usage'
const MAX_FREE_CONVERSIONS = 2

export function getUsage(): UsageData {
  if (typeof window === 'undefined') {
    return { conversions: 0, maxFree: MAX_FREE_CONVERSIONS, isPro: false }
  }

  const proStatus = isPro()

  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const data = JSON.parse(stored) as UsageData
      // Check if reset date has passed (monthly reset for free tier)
      if (!proStatus && data.resetDate && new Date(data.resetDate) < new Date()) {
        return resetUsage()
      }
      return { ...data, maxFree: MAX_FREE_CONVERSIONS, isPro: proStatus }
    }
  } catch {
    // Corrupted storage
  }

  return { conversions: 0, maxFree: MAX_FREE_CONVERSIONS, isPro: proStatus }
}

export function incrementUsage(): UsageData {
  const usage = getUsage()
  usage.conversions++
  saveUsage(usage)
  return usage
}

export function canConvert(): boolean {
  const usage = getUsage()
  return usage.isPro || usage.conversions < MAX_FREE_CONVERSIONS
}

export function getRemainingConversions(): number {
  const usage = getUsage()
  if (usage.isPro) return Infinity
  return Math.max(0, MAX_FREE_CONVERSIONS - usage.conversions)
}

export function setPro(isPro: boolean): void {
  const usage = getUsage()
  usage.isPro = isPro
  saveUsage(usage)
}

function resetUsage(): UsageData {
  const nextReset = new Date()
  nextReset.setMonth(nextReset.getMonth() + 1)
  nextReset.setDate(1)
  nextReset.setHours(0, 0, 0, 0)

  const data: UsageData = {
    conversions: 0,
    maxFree: MAX_FREE_CONVERSIONS,
    isPro: isPro(),
    resetDate: nextReset,
  }
  saveUsage(data)
  return data
}

function saveUsage(data: UsageData): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // Storage full or unavailable
  }
}
