import type { FinishId } from '../config/studio'

/**
 * Motor de recoloreado para el Design Studio.
 * Solo modifica los píxeles de carrocería (máscara); cristales, llantas, faros,
 * sombras y reflejos del piso conservan la fotografía original.
 */
export interface RecolorSource {
  width: number
  height: number
  base: Uint8ClampedArray
  mask: Uint8ClampedArray // 1 canal por píxel (0-255)
  meanLum: number
}

const cache = new Map<string, Promise<RecolorSource>>()

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

export function loadSource(base: string, mask: string): Promise<RecolorSource> {
  const key = base + '|' + mask
  const hit = cache.get(key)
  if (hit) return hit
  const p = Promise.all([loadImage(base), loadImage(mask)]).then(([b, m]) => {
    const w = b.naturalWidth
    const h = b.naturalHeight
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    const ctx = c.getContext('2d', { willReadFrequently: true })!
    ctx.drawImage(b, 0, 0)
    const baseData = ctx.getImageData(0, 0, w, h).data
    ctx.clearRect(0, 0, w, h)
    ctx.drawImage(m, 0, 0, w, h)
    const md = ctx.getImageData(0, 0, w, h).data
    const mask = new Uint8ClampedArray(w * h)
    let sum = 0
    let n = 0
    for (let i = 0, j = 0; j < mask.length; i += 4, j++) {
      mask[j] = md[i]
      if (md[i] > 200) {
        sum += (0.299 * baseData[i] + 0.587 * baseData[i + 1] + 0.114 * baseData[i + 2]) / 255
        n++
      }
    }
    return { width: w, height: h, base: baseData, mask, meanLum: n ? sum / n : 0.5 }
  })
  cache.set(key, p)
  return p
}

const hexToRgb = (hex: string): [number, number, number] => {
  const v = parseInt(hex.slice(1), 16)
  return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255]
}

function rotateHue([r, g, b]: [number, number, number], deg: number): [number, number, number] {
  const a = (deg * Math.PI) / 180
  const c = Math.cos(a)
  const s = Math.sin(a)
  const m = [
    0.213 + c * 0.787 - s * 0.213, 0.715 - c * 0.715 - s * 0.715, 0.072 - c * 0.072 + s * 0.928,
    0.213 - c * 0.213 + s * 0.143, 0.715 + c * 0.285 + s * 0.14, 0.072 - c * 0.072 - s * 0.283,
    0.213 - c * 0.213 - s * 0.787, 0.715 - c * 0.715 + s * 0.715, 0.072 + c * 0.928 + s * 0.072,
  ]
  return [r * m[0] + g * m[1] + b * m[2], r * m[3] + g * m[4] + b * m[5], r * m[6] + g * m[7] + b * m[8]]
}

const finishParams: Record<FinishId, { contrast: number; gloss: number; hiStart: number; sparkle: number; lift: number }> = {
  mate: { contrast: 0.42, gloss: 0.0, hiStart: 1, sparkle: 0, lift: 0.82 },
  satinado: { contrast: 0.72, gloss: 0.3, hiStart: 0.8, sparkle: 0, lift: 0.86 },
  brillante: { contrast: 1.1, gloss: 0.9, hiStart: 0.7, sparkle: 0, lift: 0.86 },
  metalico: { contrast: 1.2, gloss: 0.85, hiStart: 0.68, sparkle: 0.07, lift: 0.88 },
  cromado: { contrast: 1.6, gloss: 1, hiStart: 0.55, sparkle: 0, lift: 1 },
  tornasol: { contrast: 1.1, gloss: 0.8, hiStart: 0.7, sparkle: 0.02, lift: 0.86 },
}

const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)))
  return t * t * (3 - 2 * t)
}

export function renderRecolor(src: RecolorSource, out: ImageData, hex: string, finish: FinishId) {
  const T = hexToRgb(hex)
  const p = finishParams[finish]
  const { base, mask, meanLum } = src
  const o = out.data
  const tLum = 0.299 * T[0] + 0.587 * T[1] + 0.114 * T[2]
  for (let j = 0, i = 0; j < mask.length; j++, i += 4) {
    const m = mask[j] / 255
    const r0 = base[i], g0 = base[i + 1], b0 = base[i + 2]
    if (m <= 0.004) {
      o[i] = r0; o[i + 1] = g0; o[i + 2] = b0; o[i + 3] = 255
      continue
    }
    const L = (0.299 * r0 + 0.587 * g0 + 0.114 * b0) / 255
    let s = L / meanLum
    s = 1 + (s - 1) * p.contrast
    s = Math.max(0, Math.min(2.6, s)) * p.lift
    let r: number, g: number, b: number
    if (finish === 'cromado') {
      const k = Math.pow(L, 1.35) * 1.55
      r = T[0] * 0.3 + k * (0.55 + 0.45 * T[0])
      g = T[1] * 0.3 + k * (0.55 + 0.45 * T[1])
      b = T[2] * 0.3 + k * (0.55 + 0.45 * T[2])
    } else {
      let c = T
      if (finish === 'tornasol') c = rotateHue(T, (L - meanLum) * 260)
      // Colores muy oscuros necesitan un piso de luz para que se lean las formas.
      const floor = tLum < 0.12 ? 0.05 * s : 0
      r = c[0] * s + floor
      g = c[1] * s + floor
      b = c[2] * s + floor
    }
    if (p.gloss > 0) {
      const h = smooth(p.hiStart, 1, L) * p.gloss
      r += (1 - r) * h; g += (1 - g) * h; b += (1 - b) * h
    }
    if (p.sparkle > 0) {
      const n = ((Math.sin(j * 12.9898) * 43758.5453) % 1) - 0.5
      r += n * p.sparkle; g += n * p.sparkle; b += n * p.sparkle
    }
    o[i] = r0 + (r * 255 - r0) * m
    o[i + 1] = g0 + (g * 255 - g0) * m
    o[i + 2] = b0 + (b * 255 - b0) * m
    o[i + 3] = 255
  }
}
