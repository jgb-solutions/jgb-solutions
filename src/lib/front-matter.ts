/// <reference types="bun-types" />
import { YAML } from 'bun'

export type FrontMatter = {
  data: Record<string, unknown>
  content: string
}

/** The YAML block between the first two `---` lines, then the body. */
const FENCE = /^---\r?\n(?:([\s\S]*?)\r?\n)?---[ \t]*(?:\r?\n|$)/

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Splits a Markdown or MDX file into its YAML front matter (parsed with Bun's YAML) and body. */
export function parseFrontMatter(source: string): FrontMatter {
  const match = FENCE.exec(source)
  if (!match) return { data: {}, content: source }

  const yaml = match[1] ?? ''
  const parsed: unknown = yaml.trim() === '' ? {} : YAML.parse(yaml)
  if (!isRecord(parsed)) throw new Error('Front matter must be a YAML mapping')

  return { data: parsed, content: source.slice(match[0].length) }
}
