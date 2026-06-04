import type { OutputFormat } from '@/lib/generatePrompt'

export type FormatTemplate = {
  structure: string
  output: string
  audit: string[]
}

export type FigureTemplate = Record<OutputFormat, FormatTemplate>
