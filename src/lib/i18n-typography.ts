/**
 * French typography for the French pages (src/lib/i18n.ts) and the French write-ups
 * (content-collections.ts). Kept apart from i18n.ts so the content build doesn't load the router.
 */

/** No-break space (before a colon). */
export const NBSP = '\u00A0'
/** Narrow no-break space (before ; ? ! and %, inside « »). */
export const NNBSP = '\u202F'

/**
 * French spacing, applied to every French string so it can be typed with plain spaces: a
 * no-break space before a colon, a narrow no-break space before ; ? ! and %, and inside « », and
 * straight apostrophes turned into typographic ones.
 */
export function frenchTypography(text: string): string {
  return text
    .replace(/[ \u00A0\u202F]+:/g, `${NBSP}:`)
    .replace(/[ \u00A0\u202F]+([;?!])/g, `${NNBSP}$1`)
    .replace(/«[ \u00A0\u202F]*/g, `«${NNBSP}`)
    .replace(/[ \u00A0\u202F]*»/g, `${NNBSP}»`)
    .replace(/(\d)[ \u00A0]%/g, `$1${NNBSP}%`)
    .replace(/(\p{L})'(?=\p{L})/gu, '$1’')
}
