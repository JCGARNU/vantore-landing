import { closeRoute } from './route'
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { storage } from './core'

export type QuoteService = 'ppf' | 'wrap' | 'detailing' | 'polarizado' | 'varios' | 'asesoria'

export const quoteServiceLabels: Record<QuoteService, string> = {
  ppf: 'PPF',
  wrap: 'Wrap',
  detailing: 'Detailing',
  polarizado: 'Polarizado',
  varios: 'Varios servicios',
  asesoria: 'Necesito asesoría',
}

export interface QuoteState {
  step: number
  service: QuoteService | null
  brand: string
  model: string
  year: string
  /** Preferencias del paso 3, como texto legible. */
  prefs: Record<string, string>
  /** Selección que viene del Design Studio o del simulador PPF. */
  carried: { source: 'studio' | 'ppf' | 'project'; summary: string } | null
  name: string
  phone: string
  date: string
  comments: string
}

const initial: QuoteState = {
  step: 1,
  service: null,
  brand: '',
  model: '',
  year: '',
  prefs: {},
  carried: null,
  name: '',
  phone: '',
  date: '',
  comments: '',
}

interface Ctx {
  quote: QuoteState
  update: (patch: Partial<QuoteState>) => void
  reset: () => void
  /** Lleva una selección al cotizador y hace scroll hacia él. */
  carry: (service: QuoteService, carried: QuoteState['carried'], prefs?: Record<string, string>) => void
}

const QuoteContext = createContext<Ctx | null>(null)
const KEY = 'vantore_quote'

export function QuoteProvider({ children }: { children: ReactNode }) {
  const [quote, setQuote] = useState<QuoteState>(() => ({ ...initial, ...storage.get<Partial<QuoteState>>(KEY, {}) }))

  useEffect(() => storage.set(KEY, quote), [quote])

  const update = useCallback((patch: Partial<QuoteState>) => setQuote((q) => ({ ...q, ...patch })), [])
  const reset = useCallback(() => setQuote(initial), [])
  const carry = useCallback<Ctx['carry']>((service, carried, prefs) => {
    setQuote((q) => ({ ...q, service, carried, prefs: prefs ?? q.prefs, step: q.brand || q.model ? 3 : 2 }))
    // Si el cliente está en una pantalla (simulador, PPF…), se cierra y se baja al cotizador.
    const inScreen = window.location.hash.length > 1
    if (inScreen) closeRoute()
    setTimeout(() => document.getElementById('cotizar')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), inScreen ? 420 : 16)
  }, [])

  const value = useMemo(() => ({ quote, update, reset, carry }), [quote, update, reset, carry])
  return <QuoteContext.Provider value={value}>{children}</QuoteContext.Provider>
}

export function useQuote() {
  const ctx = useContext(QuoteContext)
  if (!ctx) throw new Error('useQuote fuera de QuoteProvider')
  return ctx
}

export function buildQuoteMessage(q: QuoteState) {
  const service = q.service ? quoteServiceLabels[q.service] : 'sus servicios'
  const vehicle = [q.brand, q.model, q.year].filter(Boolean).join(' ')
  const lines: string[] = []
  if (q.service === 'asesoria') {
    lines.push(`Hola VANTORE, me gustaría recibir asesoría${vehicle ? ` para mi ${vehicle}` : ''}.`)
  } else {
    lines.push(`Hola VANTORE, me interesa cotizar un servicio de ${service}${vehicle ? ` para mi ${vehicle}` : ''}.`)
  }
  const prefs = Object.entries(q.prefs)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k.toLowerCase()} ${v.toLowerCase()}`)
  // La selección del Design Studio ya viaja como preferencias; las demás se describen en texto.
  const carried = q.carried && (q.carried.source === 'project' || (q.carried.source === 'ppf' && !q.prefs.Paquete)) ? q.carried.summary : null
  const parts = [carried, prefs.length ? prefs.join(', ') : null].filter(Boolean)
  if (parts.length) lines.push('', `Me interesa ${parts.join('; ')}.`)
  lines.push('', 'Me gustaría conocer las opciones disponibles, el precio y las fechas de instalación.')
  const extra: string[] = []
  if (q.name) extra.push(`Mi nombre es ${q.name}.`)
  if (q.date) extra.push(`Fecha tentativa: ${formatDate(q.date)}.`)
  if (q.comments) extra.push(`Comentarios: ${q.comments}`)
  if (extra.length) lines.push('', ...extra)
  return lines.join('\n')
}

export function formatDate(iso: string) {
  try {
    const [y, m, d] = iso.split('-').map(Number)
    return new Date(y, m - 1, d).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })
  } catch {
    return iso
  }
}
