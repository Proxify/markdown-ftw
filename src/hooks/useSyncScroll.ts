'use client'

import { useRef, useCallback, useEffect } from 'react'

/**
 * Sync scroll between editor and preview panels.
 * Maps scroll percentage from source to target.
 */
export function useSyncScroll(enabled: boolean = true) {
  const editorRef = useRef<HTMLDivElement>(null)
  const previewRef = useRef<HTMLDivElement>(null)
  const isScrollingRef = useRef<'editor' | 'preview' | null>(null)
  const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const syncScroll = useCallback(
    (source: 'editor' | 'preview') => {
      if (!enabled) return
      if (isScrollingRef.current && isScrollingRef.current !== source) return

      isScrollingRef.current = source

      const sourceEl =
        source === 'editor'
          ? editorRef.current?.querySelector('.cm-scroller')
          : previewRef.current

      const targetEl =
        source === 'editor'
          ? previewRef.current
          : editorRef.current?.querySelector('.cm-scroller')

      if (!sourceEl || !targetEl) return

      const sourceScrollHeight = sourceEl.scrollHeight - sourceEl.clientHeight
      const targetScrollHeight = targetEl.scrollHeight - targetEl.clientHeight

      if (sourceScrollHeight <= 0 || targetScrollHeight <= 0) return

      const scrollPercent = sourceEl.scrollTop / sourceScrollHeight
      targetEl.scrollTop = scrollPercent * targetScrollHeight

      // Reset the scrolling lock after a short delay
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current)
      scrollTimeoutRef.current = setTimeout(() => {
        isScrollingRef.current = null
      }, 100)
    },
    [enabled]
  )

  useEffect(() => {
    if (!enabled) return

    const editorScroller = editorRef.current?.querySelector('.cm-scroller')
    const previewEl = previewRef.current

    const handleEditorScroll = () => syncScroll('editor')
    const handlePreviewScroll = () => syncScroll('preview')

    editorScroller?.addEventListener('scroll', handleEditorScroll, { passive: true })
    previewEl?.addEventListener('scroll', handlePreviewScroll, { passive: true })

    return () => {
      editorScroller?.removeEventListener('scroll', handleEditorScroll)
      previewEl?.removeEventListener('scroll', handlePreviewScroll)
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current)
    }
  }, [enabled, syncScroll])

  return { editorRef, previewRef }
}
