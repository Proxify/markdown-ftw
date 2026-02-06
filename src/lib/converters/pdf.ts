import type { ExportOptions, ConversionResult } from '@/types'
import { markdownToHtml } from '@/lib/markdown/processor'

/**
 * Convert markdown to PDF using html2pdf.js (client-side).
 * Uses html→canvas→PDF pipeline for pixel-perfect rendering.
 */
export async function convertToPdf(
  markdown: string,
  options: Partial<ExportOptions> = {}
): Promise<ConversionResult> {
  const filename = options.filename || 'document.pdf'
  
  try {
    // Dynamic import — only loads in browser
    const html2pdf = (await import('html2pdf.js')).default
    
    const html = await markdownToHtml(markdown)
    
    // Create a styled container for rendering
    const container = document.createElement('div')
    container.innerHTML = html
    container.style.cssText = `
      font-family: ${options.fontFamily || "'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif"};
      font-size: ${options.fontSize || 14}px;
      line-height: 1.7;
      color: #1a1a2e;
      max-width: 100%;
      padding: 0;
    `
    
    // Apply print-friendly styles
    applyPrintStyles(container)
    
    document.body.appendChild(container)
    
    const pdfOptions = {
      margin: options.margin || 10,
      filename,
      image: { type: 'jpeg' as const, quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        letterRendering: true,
        logging: false,
      },
      jsPDF: {
        unit: 'mm',
        format: options.pageSize || 'a4',
        orientation: options.orientation || 'portrait',
      },
      pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
    }
    
    const blob = await html2pdf()
      .set(pdfOptions)
      .from(container)
      .outputPdf('blob')
    
    document.body.removeChild(container)
    
    return {
      success: true,
      blob: new Blob([blob], { type: 'application/pdf' }),
      filename,
      format: 'pdf',
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'PDF conversion failed',
      filename,
      format: 'pdf',
    }
  }
}

function applyPrintStyles(container: HTMLElement) {
  // Style headings
  container.querySelectorAll('h1').forEach(el => {
    ;(el as HTMLElement).style.cssText = 'font-size: 28px; font-weight: 700; margin: 24px 0 12px; color: #0f0f23; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px;'
  })
  container.querySelectorAll('h2').forEach(el => {
    ;(el as HTMLElement).style.cssText = 'font-size: 22px; font-weight: 600; margin: 20px 0 10px; color: #1a1a2e;'
  })
  container.querySelectorAll('h3').forEach(el => {
    ;(el as HTMLElement).style.cssText = 'font-size: 18px; font-weight: 600; margin: 16px 0 8px; color: #2d2d44;'
  })
  
  // Style code blocks
  container.querySelectorAll('pre').forEach(el => {
    ;(el as HTMLElement).style.cssText = 'background: #f1f5f9; border-radius: 8px; padding: 16px; overflow-x: auto; font-size: 13px; line-height: 1.5; margin: 16px 0; border: 1px solid #e2e8f0;'
  })
  container.querySelectorAll('code').forEach(el => {
    if ((el as HTMLElement).parentElement?.tagName !== 'PRE') {
      ;(el as HTMLElement).style.cssText = 'background: #f1f5f9; padding: 2px 6px; border-radius: 4px; font-size: 0.9em; color: #7c3aed;'
    }
  })
  
  // Style tables
  container.querySelectorAll('table').forEach(el => {
    ;(el as HTMLElement).style.cssText = 'border-collapse: collapse; width: 100%; margin: 16px 0; font-size: 14px;'
  })
  container.querySelectorAll('th').forEach(el => {
    ;(el as HTMLElement).style.cssText = 'border: 1px solid #cbd5e1; padding: 10px 14px; background: #f1f5f9; font-weight: 600; text-align: left;'
  })
  container.querySelectorAll('td').forEach(el => {
    ;(el as HTMLElement).style.cssText = 'border: 1px solid #cbd5e1; padding: 10px 14px;'
  })
  
  // Style blockquotes
  container.querySelectorAll('blockquote').forEach(el => {
    ;(el as HTMLElement).style.cssText = 'border-left: 4px solid #7c3aed; padding: 12px 20px; margin: 16px 0; background: #f8f7ff; color: #4a4a6a; font-style: italic;'
  })
  
  // Style links
  container.querySelectorAll('a').forEach(el => {
    ;(el as HTMLElement).style.cssText = 'color: #7c3aed; text-decoration: underline;'
  })
  
  // Style lists
  container.querySelectorAll('ul, ol').forEach(el => {
    ;(el as HTMLElement).style.cssText = 'padding-left: 24px; margin: 12px 0;'
  })
  container.querySelectorAll('li').forEach(el => {
    ;(el as HTMLElement).style.cssText = 'margin: 4px 0;'
  })
  
  // Style images
  container.querySelectorAll('img').forEach(el => {
    ;(el as HTMLElement).style.cssText = 'max-width: 100%; height: auto; border-radius: 8px; margin: 16px 0;'
  })
  
  // Style hr
  container.querySelectorAll('hr').forEach(el => {
    ;(el as HTMLElement).style.cssText = 'border: none; border-top: 2px solid #e2e8f0; margin: 24px 0;'
  })
  
  // Task list checkboxes
  container.querySelectorAll('input[type="checkbox"]').forEach(el => {
    ;(el as HTMLElement).style.cssText = 'margin-right: 8px; accent-color: #7c3aed;'
  })
}
