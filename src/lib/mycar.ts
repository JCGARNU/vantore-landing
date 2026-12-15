import { useCallback, useEffect, useSyncExternalStore } from 'react'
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

/**
 * El estado vive fuera del componente: si el cliente cierra la pantalla del simulador
 * y vuelve a entrar, encuentra su foto y sus colores ya generados (mientras no recargue la página).
 * Si una simulación termina con la pantalla cerrada, también se guarda.
 */
interface MyCarState {
  enabled: boolean | null
  status: MyCarStatus
  error: string | null
  original: string | null
  results: MyCarResult[]
  active: string
  remaining: number
  photo: { base64: string; mime: string; carId: string } | null
}

let state: MyCarState = { enabled: null, status: 'idle', error: null, original: null, results: [], active: 'original', remaining: 3, photo: null }
const listeners = new Set<() => void>()
const set = (patch: Partial<MyCarState> | ((s: MyCarState) => Partial<MyCarState>)) => {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) }
  listeners.forEach((l) => l())
}
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

/** ¿Ya hay una foto del cliente cargada? (para reabrir el simulador en "Con mi auto"). */
export const hasMyCar = () => Boolean(state.original)

let statusChecked = false

export function useMyCar() {
  const s = useSyncExternalStore(subscribe, () => state)

  useEffect(() => {
    if (statusChecked) return
    statusChecked = true
    fetch('api/status')
      .then((r) => (r.ok ? r.json() : { enabled: false }))
      .then((d) => set({ enabled: Boolean(d.enabled) }))
      .catch(() => set({ enabled: false }))
  }, [])

  const load = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
      set({ error: 'Sube una imagen (JPG, PNG o HEIC desde tu celular).' })
      return
    }
    set({ status: 'preparing', error: null, results: [], active: 'original' })
    try {
      const p = await shrink(file)
      set({ photo: { base64: p.base64, mime: p.mime, carId: p.carId }, original: p.url, status: 'ready' })
      track('start_configurator', { mode: 'mi_auto' })
      const st = await fetch(`api/status?car=${p.carId}`).then((r) => r.json()).catch(() => null)
      if (st && typeof st.remaining === 'number') set({ remaining: st.remaining })
    } catch {
      set({ status: 'error', error: 'No pudimos leer la foto. Intenta con otra imagen.' })
    }
  }, [])

  const generate = useCallback(async (colorId: string, finishId: string, label: string) => {
    const p = state.photo
    if (!p || state.status === 'generating') return
    const existing = state.results.find((r) => r.colorId === colorId && r.finishId === finishId)
    if (existing) {
      set({ active: existing.id })
      return
    }
    set({ status: 'generating', error: null })
    try {
      const res = await fetch('api/wrap', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ image: p.base64, mime: p.mime, color: colorId, finish: finishId, carId: p.carId }),
      })
      const data = await res.json().catch(() => ({}))
      // Si el cliente cambió de foto mientras esperaba, este resultado ya no aplica.
      if (state.photo !== p) return
      if (!res.ok) {
        set({ ...(typeof data.remaining === 'number' ? { remaining: data.remaining } : {}), error: data.message || 'No pudimos generar la simulación. Intenta de nuevo.', status: 'ready' })
        return
      }
      const bin = atob(data.image)
      const bytes = new Uint8Array(bin.length)
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
      const url = URL.createObjectURL(new Blob([bytes], { type: data.mime || 'image/png' }))
      const id = `${colorId}-${finishId}`
      set((cur) => ({
        results: [...cur.results, { id, colorId, finishId, label, url }],
        active: id,
        remaining: typeof data.remaining === 'number' ? data.remaining : Math.max(0, cur.remaining - 1),
        status: 'ready',
      }))
      track('select_color', { color: colorId, mode: 'mi_auto' })
    } catch {
      if (state.photo === p) set({ error: 'Sin conexión con el simulador. Revisa tu internet e intenta de nuevo.', status: 'ready' })
    }
  }, [])

  const setActive = useCallback((id: string) => set({ active: id }), [])

  const reset = useCallback(() => {
    set({ photo: null, original: null, results: [], active: 'original', status: 'idle', error: null })
  }, [])

  return { enabled: s.enabled, status: s.status, error: s.error, original: s.original, results: s.results, active: s.active, setActive, remaining: s.remaining, load, generate, reset }
}
