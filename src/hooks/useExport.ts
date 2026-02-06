'use client'

import { useState, useCallback, useEffect } from 'react'
import type { ExportFormat, ExportOptions, ConversionResult } from '@/types'
import { convert, downloadResult } from '@/lib/converters'
import { canConvert, incrementUsage, getRemainingConversions } from '@/lib/utils/usage'

export function useExport() {
  const [isExporting, setIsExporting] = useState(false)
  const [exportFormat, setExportFormat] = useState<ExportFormat | null>(null)
  const [lastResult, setLastResult] = useState<ConversionResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [showPaywall, setShowPaywall] = useState(false)
  // Start with null to avoid hydration mismatch — localStorage isn't available on server
  const [remaining, setRemaining] = useState<number | null>(null)

  // Read from localStorage after hydration
  useEffect(() => {
    setRemaining(getRemainingConversions())
  }, [])

  const exportDocument = useCallback(
    async (markdown: string, format: ExportFormat, options: Partial<ExportOptions> = {}) => {
      setError(null)

      // Check usage limits
      if (!canConvert()) {
        setShowPaywall(true)
        return null
      }

      setIsExporting(true)
      setExportFormat(format)

      try {
        const result = await convert(markdown, format, options)

        if (result.success) {
          incrementUsage()
          downloadResult(result)
          setLastResult(result)
          // Update remaining count
          setRemaining(getRemainingConversions())
        } else {
          setError(result.error || 'Conversion failed')
        }

        return result
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Export failed'
        setError(message)
        return null
      } finally {
        setIsExporting(false)
        setExportFormat(null)
      }
    },
    []
  )

  return {
    isExporting,
    exportFormat,
    lastResult,
    error,
    showPaywall,
    remaining,
    exportDocument,
    dismissPaywall: () => setShowPaywall(false),
    clearError: () => setError(null),
  }
}
