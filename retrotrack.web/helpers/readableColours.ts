import { DEFAULT_THEME, type MantineColorsTuple } from '@mantine/core'

// Colour maths for the theme: WCAG contrast, and lightness in OKLCH (a colour space where equal steps look equal), so a
// colour can be made just dark or light enough to read while keeping its hue. Plain functions, so the theme can be
// built on the server

type Rgb = [number, number, number]

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const toGamma = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)

const parseHex = (hex: string): Rgb => {
  const h = hex.replace('#', '')
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255) as Rgb
}

const toHex = (rgb: Rgb) =>
  '#' + rgb.map((c) => Math.round(Math.min(1, Math.max(0, c)) * 255).toString(16).padStart(2, '0')).join('')

const luminance = (hex: string) => {
  const [r, g, b] = parseHex(hex).map(toLinear)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** The WCAG contrast ratio between two colours, from 1 to 21 */
export const contrastRatio = (a: string, b: string) => {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y)
  return (light + 0.05) / (dark + 0.05)
}

const toOklab = (hex: string): Rgb => {
  const [r, g, b] = parseHex(hex).map(toLinear)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

const fromOklab = ([lightness, a, b]: Rgb): Rgb => {
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
}

/** The colour with a new OKLCH lightness and the same hue. Darker shades lose colourfulness in step, as a palette's
 * darker shades do; when the colour can't be shown on screen, it loses colourfulness until it can */
const withLightness = (hex: string, lightness: number) => {
  const [l0, a, b] = toOklab(hex)
  const scale = lightness < l0 ? lightness / l0 : 1
  for (let k = 1; k > 0; k -= 0.01) {
    const rgb = fromOklab([lightness, a * scale * k, b * scale * k])
    if (rgb.every((c) => c >= -1e-4 && c <= 1 + 1e-4)) {
      return toHex(rgb.map((c) => toGamma(Math.max(0, c))) as Rgb)
    }
  }
  return toHex(fromOklab([lightness, 0, 0]).map((c) => toGamma(Math.max(0, c))) as Rgb)
}

const lightnessOf = (hex: string) => toOklab(hex)[0]

/** The colour, darkened (on a light background) or lightened (on a dark one) by the smallest step that gives it the
 * contrast ratio against the background. Unchanged when it already has it */
export const readable = (colour: string, background: string, ratio = 4.5) => {
  if (contrastRatio(colour, background) >= ratio) {
    return colour
  }

  const direction = luminance(background) > 0.18 ? -1 : 1
  const start = lightnessOf(colour)
  for (let step = 1; step <= 500; step++) {
    const candidate = withLightness(colour, start + direction * step * 0.002)
    if (contrastRatio(candidate, background) >= ratio) {
      return candidate
    }
  }
  return direction < 0 ? '#000000' : '#ffffff'
}

const darkerThan = (colour: string, other: string, gap: number) =>
  lightnessOf(colour) <= lightnessOf(other) - gap ? colour : withLightness(colour, lightnessOf(other) - gap)

/**
 * A Mantine colour, with the shades Mantine uses for text and buttons made readable (WCAG AA, 4.5:1):
 * - light scheme: shade 6 is coloured text (on white or gray.0) and filled buttons (white text); shade 9 is the text of
 *   light badges and buttons, on shade 1; shades 7-9 stay darker than 6 so hover still darkens
 * - dark scheme: shade 8 is filled buttons (white text); shade 4 is coloured text, on dark.6
 * Shades 0-5 (backgrounds, borders, dark-scheme text in most colours) are left alone.
 */
export const readableColour = (
  shades: readonly string[],
  darkSurface: string,
  lightSurface: string = DEFAULT_THEME.colors.gray[0]
): MantineColorsTuple => {
  const result = [...shades]

  result[6] = readable(shades[6], lightSurface)
  for (let i = 7; i <= 9; i++) {
    const originalGap = lightnessOf(shades[i - 1]) - lightnessOf(shades[i])
    result[i] = darkerThan(shades[i], result[i - 1], Math.min(Math.max(originalGap, 0), 0.02))
  }
  result[8] = readable(result[8], '#ffffff')
  result[9] = readable(darkerThan(result[9], result[8], 0), shades[1])
  result[4] = readable(shades[4], darkSurface)

  return result as unknown as MantineColorsTuple
}

/** Every Mantine colour made readable (see readableColour). Gray's shade 6 is also the dimmed text colour, so it is made
 * readable on the light grey and tinted backgrounds it often sits on too (down to gray.2) */
export const readableColours = (darkSurface: string) =>
  Object.fromEntries(
    Object.entries(DEFAULT_THEME.colors)
      .filter(([name]) => name !== 'dark')
      .map(([name, shades]) => [
        name,
        readableColour(shades, darkSurface, name === 'gray' ? DEFAULT_THEME.colors.gray[2] : undefined),
      ])
  )
