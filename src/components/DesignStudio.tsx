import { useEffect, useRef, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { colors, finishes, vehicles, type FinishId } from '../config/studio'
import { loadSource, renderRecolor, type RecolorSource } from '../lib/recolor'
import { Reveal, SectionHead } from './ui'
import { track } from '../lib/core'
import { useQuote } from '../lib/quote'

export function useRecolorCanvas(base: string | undefined, mask: string | undefined, hex: string, finish: FinishId) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [src, setSrc] = useState<RecolorSource | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!base || !mask) return
    let alive = true
    setLoading(true)
    loadSource(base, mask)
      .then((s) => alive && setSrc(s))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [base, mask])

  useEffect(() => {
    const c = canvas.current
    if (!c || !src) return
    const id = requestAnimationFrame(() => {
      c.width = src.width
      c.height = src.height
      const ctx = c.getContext('2d')!
      const out = ctx.createImageData(src.width, src.height)
      renderRecolor(src, out, hex, finish)
      ctx.putImageData(out, 0, 0)
    })
    return () => cancelAnimationFrame(id)
  }, [src, hex, finish])

  return { canvas, loading, ready: Boolean(src) }
}

export default function DesignStudio() {
  const [vehicleId, setVehicleId] = useState('deportivo')
  const [colorId, setColorId] = useState('gris-nardo')
  const [finishId, setFinishId] = useState<FinishId>('satinado')
  const started = useRef(false)
  const { carry } = useQuote()

  const vehicle = vehicles.find((v) => v.id === vehicleId)!
  const color = colors.find((c) => c.id === colorId)!
  const finish = finishes.find((f) => f.id === finishId)!
  const { canvas, loading } = useRecolorCanvas(vehicle.base, vehicle.mask, color.hex, finishId)

  const start = () => {
    if (!started.current) {
      started.current = true
      track('start_configurator')
    }
  }

  const summary = `${finish.label.toLowerCase()} ${color.label.toLowerCase()} en ${vehicle.label.toLowerCase()}`

  return (
    <section id="design-studio" className="section overflow-hidden bg-ink-2">
      <div className="container-x">
        <Reveal>
          <SectionHead eyebrow="VANTORE Design Studio" title="Elige cómo quieres verte." intro="Prueba colores y acabados de wrap sobre autos reales trabajados en el taller." />
        </Reveal>

        <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:gap-12">
          {/* Visor */}
          <div className="relative -mx-5 min-w-0 sm:mx-0">
            <div className="relative aspect-[16/10] overflow-hidden bg-[#0c0c0c]">
              <canvas ref={canvas} className="h-full w-full object-contain" role="img" aria-label={`Vista ilustrativa: ${vehicle.model} en ${color.label} ${finish.label}`} />
              {loading && (
                <div className="absolute inset-0 grid place-items-center">
                  <Loader2 className="size-6 animate-spin text-mute" />
                </div>
              )}
              <div className="pointer-events-none absolute top-4 left-5 sm:left-6">
                <p className="eyebrow">{vehicle.label}</p>
                <p className="font-display text-sm text-fg/60">{vehicle.model}</p>
              </div>
            </div>
            <p className="mt-3 px-5 text-xs leading-relaxed text-mute sm:px-0">La visualización es ilustrativa. Los tonos reales del vinil pueden variar; en el taller te mostramos muestras físicas.</p>
          </div>

          {/* Controles */}
          <div className="flex min-w-0 flex-col gap-8" onPointerDown={start}>
            <fieldset>
              <legend className="eyebrow mb-3">Tipo de vehículo</legend>
              <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
                {vehicles.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    disabled={!v.available}
                    aria-pressed={v.id === vehicleId}
                    onClick={() => setVehicleId(v.id)}
                    className="chip shrink-0 disabled:cursor-not-allowed disabled:opacity-40"
                    title={v.available ? undefined : 'Próximamente'}
                  >
                    {v.label}
                    {!v.available && <span className="ml-2 text-[10px] tracking-wider uppercase">pronto</span>}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="eyebrow mb-3">
                Color · <span className="text-fg normal-case tracking-normal">{color.label}</span>
              </legend>
              <div className="grid grid-cols-5 gap-3 sm:gap-4">
                {colors.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setColorId(c.id)
                      track('select_color', { color: c.id })
                    }}
                    aria-pressed={c.id === colorId}
                    aria-label={c.label}
                    title={c.label}
                    className={`relative aspect-square w-full max-w-12 rounded-full ring-1 ring-white/20 transition ${c.id === colorId ? 'ring-2 ring-fg ring-offset-2 ring-offset-ink-2' : 'hover:scale-105'}`}
                    style={{ background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,.45), transparent 42%), ${c.hex}` }}
                  />
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="eyebrow mb-3">
                Acabado · <span className="text-fg normal-case tracking-normal">{finish.label}</span>
              </legend>
              <div className="grid grid-cols-3 gap-2">
                {finishes.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      setFinishId(f.id)
                      track('select_finish', { finish: f.id })
                    }}
                    aria-pressed={f.id === finishId}
                    className={`group flex flex-col gap-2 p-2 text-left ring-1 ring-inset transition ${f.id === finishId ? 'bg-white/[0.06] ring-fg' : 'ring-white/10 hover:ring-white/30'}`}
                  >
                    <span className="block h-9 w-full" style={{ background: f.swatch }} aria-hidden="true" />
                    <span className="text-[13px]">{f.label}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="border-t border-white/10 pt-6">
              <p className="eyebrow mb-2">Tu configuración</p>
              <p className="font-display text-xl leading-tight">
                Wrap {color.label} {finish.label.toLowerCase()}
                <span className="block text-base text-mute">{vehicle.label}</span>
              </p>
              <button
                type="button"
                className="btn btn-primary mt-5 w-full"
                onClick={() => {
                  track('start_quote', { source: 'design_studio' })
                  carry('wrap', { source: 'studio', summary: `un wrap ${summary}` }, { Color: color.label, Acabado: finish.label, Cobertura: '' })
                }}
              >
                Quiero este diseño en mi auto
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
