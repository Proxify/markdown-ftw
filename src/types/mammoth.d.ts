declare module 'mammoth' {
  interface ConvertResult {
    value: string
    messages: Array<{
      type: string
      message: string
    }>
  }

  interface Options {
    arrayBuffer?: ArrayBuffer
    buffer?: Buffer
    path?: string
  }

  export function convertToHtml(options: Options): Promise<ConvertResult>
  export function convertToMarkdown(options: Options): Promise<ConvertResult>
  export function extractRawText(options: Options): Promise<ConvertResult>
}
