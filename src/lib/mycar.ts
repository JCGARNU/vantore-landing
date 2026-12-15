import { useCallback, useEffect, useRef, useState } from 'react'
import { track } from './core'

/** Estado del simulador "Sube tu auto" (fotos del cliente procesadas por la API del Worker). */

export interface MyCarResult {
  id: string
  colorId: string
  finishId: string
  label: string
  url: string
}

export type MyCarStatus = 'idle' | 'preparing' | 'ready' | 'generating' | 'error'

const MAX_SIDE = 1280

async function shrink(file: File): Promise<{ base64: string; mime: string; url: string; carId: string }> {
  const bitmap = await createImageBitmap(file).catch(async () => {
    const img = new Image()
    img.src = URL.createObjectURL(file)
    await img.decode()
    return img as unknown as ImageBitmap
  })
  const w = 'width' in bitmap ? bitmap.width : 0
  const h = 'height' in bitmap ? bitmap.height : 0
  const scale = Math.min(1, MAX_SIDE / Math.max(w, h))
  const c = document.createElement('canvas')
  c.width = Math.round(w * scale)
  c.height = Math.round(h * scale)
  c.getContext('2d')!.drawImage(bitmap as CanvasImageSource, 0, 0, c.width, c.height)
  const blob: Blob = await new Promise((r) => c.toBlob((b) => r(b!), 'image/jpeg', 0.86))
  const buf = await blob.arrayBuffer()
  const hash = await crypto.subtle.digest('SHA-256', buf)
  const carId = Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
  let bin = ''
  const bytes = new Uint8Array(buf)
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return { base64: btoa(bin), mime: 'image/jpeg', url: URL.createObjectURL(blob), carId }
}

export function useMyCar() {
  const [enabled, setEnabled] = useState<boolean | null>(null)
  const [status, setStatus] = useState<MyCarStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const [original, setOriginal] = useState<string | null>(null)
  const [results, setResults] = useState<MyCarResult[]>([])
  const [active, setActive] = useState<string>('original')
  const [remaining, setRemaining] = useState<number>(3)
  const photo = useRef<{ base64: string; mime: string; carId: string } | null>(null)

  useEffect(() => {
    fetch('api/status')
      .then((r) => (r.ok ? r.json() : { enabled: false }))
      .then((d) => setEnabled(Boolean(d.enabled)))
      .catch(() => setEnabled(false))
  }, [])

  const load = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Sube una imagen (JPG, PNG o HEIC desde tu celular).')
      return
    }
    setStatus('preparing')
    setError(null)
    setResults([])
    setActive('original')
    try {
      const p = await shrink(file)
      photo.current = { base64: p.base64, mime: p.mime, carId: p.carId }
      setOriginal(p.url)
      setStatus('ready')
      track('start_configurator', { mode: 'mi_auto' })
      const st = await fetch(`api/status?car=${p.carId}`).then((r) => r.json()).catch(() => null)
      if (st && typeof st.remaining === 'number') setRemaining(st.remaining)
    } catch {
      setStatus('error')
      setError('No pudimos leer la foto. Intenta con otra imagen.')
    }
  }, [])

  const generate = useCallback(async (colorId: string, finishId: string, label: string) => {
    const p = photo.current
    if (!p) return
    const existing = results.find((r) => r.colorId === colorId && r.finishId === finishId)
    if (existing) {
      setActive(existing.id)
      return
    }
    setStatus('generating')
    setError(null)
    try {
      const res = await fetch('api/wrap', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ image: p.base64, mime: p.mime, color: colorId, finish: finishId, carId: p.carId }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        if (typeof data.remaining === 'number') setRemaining(data.remaining)
        setError(data.message || 'No pudimos generar la simulación. Intenta de nuevo.')
        setStatus('ready')
        return
      }
      const bin = atob(data.image)
      const bytes = new Uint8Array(bin.length)
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
      const url = URL.createObjectURL(new Blob([bytes], { type: data.mime || 'image/png' }))
      const id = `${colorId}-${finishId}`
      setResults((r) => [...r, { id, colorId, finishId, label, url }])
      setActive(id)
      setRemaining(typeof data.remaining === 'number' ? data.remaining : (n: number) => Math.max(0, n - 1))
      setStatus('ready')
      track('select_color', { color: colorId, mode: 'mi_auto' })
    } catch {
      setError('Sin conexión con el simulador. Revisa tu internet e intenta de nuevo.')
      setStatus('ready')
    }
  }, [results])

  const reset = useCallback(() => {
    photo.current = null
    setOriginal(null)
    setResults([])
    setActive('original')
    setStatus('idle')
    setError(null)
  }, [])

  return { enabled, status, error, original, results, active, setActive, remaining, load, generate, reset }
}
