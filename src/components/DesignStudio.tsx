import { useEffect, useRef, useState } from 'react'
import { Camera, Download, ImagePlus, Loader2, RefreshCw } from 'lucide-react'
import { colors, finishes, vehicles, type FinishId } from '../config/studio'
import { loadSource, renderRecolor, type RecolorSource } from '../lib/recolor'
import { Reveal, SectionHead } from './ui'
import { track } from '../lib/core'
import { useQuote } from '../lib/quote'
import { hasMyCar, useMyCar } from '../lib/mycar'

/** El consentimiento se recuerda mientras la página siga abierta. */
let consentGiven = false
import { routeHref } from '../lib/route'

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
  const { carry, quote, update } = useQuote()
  const [mode, setMode] = useState<'muestra' | 'mi-auto'>(() => (hasMyCar() ? 'mi-auto' : 'muestra'))
  const my = useMyCar()
  const fileRef = useRef<HTMLInputElement>(null)
  const [waError, setWaError] = useState<string | null>(null)
  const [consent, setConsentState] = useState(consentGiven)
  const setConsent = (v: boolean) => {
    consentGiven = v
    setConsentState(v)
  }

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
  const label = `${color.label} ${finish.label.toLowerCase()}`
  const phoneOk = quote.phone.replace(/\D/g, '').length === 10
  // Desde la segunda simulación se pide el WhatsApp para atender al prospecto.
  const needWa = my.results.length >= 1 && !phoneOk
  const shown = my.results.find((r) => r.id === my.active)

  const runSimulation = () => {
    if (needWa) {
      setWaError('Escribe tu WhatsApp a 10 dígitos para seguir probando colores.')
      return
    }
    if (my.results.length >= 1 && !consent) {
      setWaError('Acepta el aviso de privacidad para continuar.')
      return
    }
    setWaError(null)
    my.generate(colorId, finishId, label)
  }

  return (
    <section id="design-studio" className="section overflow-hidden bg-ink-2">
      <div className="container-x">
        <Reveal>
          <SectionHead eyebrow="Wrap · Simulador de color" title={<>Cambia el color de tu auto<br className="hidden sm:block" /> sin pintar.</>} intro="Prueba nuestro simulador: toca un color para verlo aquí y después sube una foto de tu auto para verlo con el wrap puesto." />
        </Reveal>

        <div className="mb-8 inline-grid grid-cols-2 bg-ink-3 p-1 ring-1 ring-white/10" role="group" aria-label="Modo del Design Studio">
          {([
            ['muestra', 'Autos de muestra'],
            ['mi-auto', 'Con mi auto'],
          ] as const).map(([id, text]) => (
            <button key={id} type="button" aria-pressed={mode === id} onClick={() => setMode(id)} className={`min-h-11 px-4 text-[14px] transition sm:px-6 ${mode === id ? 'bg-fg text-ink' : 'text-fg/80 hover:text-fg'}`}>
              {id === 'mi-auto' && <Camera className="mr-2 inline size-4 align-[-3px]" />}
              {text}
            </button>
          ))}
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:gap-12">
          {/* Visor */}
          <div className="relative -mx-5 min-w-0 sm:mx-0">
            {mode === 'mi-auto' ? (
              <MyCarViewer my={my} fileRef={fileRef} shown={shown} />
            ) : (
            <>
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
            <div className="mt-4 px-5 sm:px-0">
              <button type="button" onClick={() => { track('start_configurator', { source: 'try_my_car' }); setMode('mi-auto') }} className="btn btn-primary w-full sm:w-auto">
                <Camera className="size-4" /> Pruébalo con una foto de TU auto
              </button>
            </div>
            <p className="mt-3 px-5 text-xs leading-relaxed text-mute sm:px-0">La visualización es ilustrativa. Los tonos reales del vinil pueden variar; en el taller te mostramos muestras físicas.</p>
            </>
            )}
          </div>

          {/* Controles */}
          <div className="flex min-w-0 flex-col gap-8" onPointerDown={start}>
            {mode === 'muestra' && (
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
            )}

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

            {mode === 'mi-auto' ? (
              <div className="border-t border-white/10 pt-6">
                <p className="eyebrow mb-2">Tu selección</p>
                <p className="font-display text-xl leading-tight">Wrap {label}</p>
                {my.original && my.enabled && (
                  <p className="mt-1 text-sm text-mute">
                    {my.remaining > 0 ? `Te quedan ${my.remaining} de 3 simulaciones para este auto.` : 'Ya usaste las 3 simulaciones de este auto.'}
                  </p>
                )}

                {my.results.length >= 1 && my.remaining > 0 && (
                  <div className="mt-5 space-y-3 bg-white/[0.04] p-4 ring-1 ring-white/10">
                    <label className="block">
                      <span className="mb-2 block text-sm text-mute">Tu WhatsApp para seguir probando colores</span>
                      <input className="field" type="tel" inputMode="tel" autoComplete="tel-national" placeholder="10 dígitos" value={quote.phone} onChange={(e) => update({ phone: e.target.value })} />
                    </label>
                    <label className="flex items-start gap-3 text-[13px] leading-snug text-mute">
                      <input type="checkbox" className="mt-0.5 size-5 accent-[var(--color-accent)]" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                      <span>
                        Acepto el <a href={routeHref.privacy} className="underline">aviso de privacidad</a> y que VANTORE me contacte por WhatsApp sobre mi cotización.
                      </span>
                    </label>
                  </div>
                )}
                {(waError || my.error) && <p className="mt-3 text-sm text-red-300" role="alert">{waError || my.error}</p>}

                <button
                  type="button"
                  className="btn btn-primary mt-5 w-full disabled:opacity-40"
                  disabled={!my.original || my.status === 'generating' || my.remaining <= 0 || my.enabled === false}
                  onClick={runSimulation}
                >
                  {my.status === 'generating' ? (
                    <>
                      <Loader2 className="size-4 animate-spin" /> Aplicando wrap…
                    </>
                  ) : (
                    'Ver mi auto en este color'
                  )}
                </button>
                {my.results.length > 0 && (
                  <button
                    type="button"
                    className="btn btn-ghost mt-3 w-full"
                    onClick={() => {
                      const r = shown ?? my.results[my.results.length - 1]
                      track('start_quote', { source: 'mi_auto' })
                      carry('wrap', { source: 'project', summary: `un wrap ${r.label}, que ya probé en la foto de mi auto con el simulador` }, {})
                    }}
                  >
                    Quiero este diseño en mi auto
                  </button>
                )}
              </div>
            ) : (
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
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

function MyCarViewer({ my, fileRef, shown }: { my: ReturnType<typeof useMyCar>; fileRef: React.RefObject<HTMLInputElement | null>; shown?: { url: string; label: string } }) {
  const [drag, setDrag] = useState(false)
  const src = shown?.url ?? my.original
  return (
    <div>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="sr-only"
        aria-label="Subir foto de tu auto"
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) my.load(f)
          e.target.value = ''
        }}
      />
      <div
        className={`relative aspect-[16/10] overflow-hidden bg-[#0c0c0c] ring-1 ring-inset transition ${drag ? 'ring-accent' : 'ring-white/5'}`}
        onDragOver={(e) => {
          e.preventDefault()
          setDrag(true)
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDrag(false)
          const f = e.dataTransfer.files?.[0]
          if (f) my.load(f)
        }}
      >
        {src ? (
          <>
            <img src={src} alt={shown ? `Simulación: tu auto en ${shown.label}` : 'Foto de tu auto'} className="h-full w-full object-contain" />
            <span className="absolute top-4 left-4 bg-black/60 px-3 py-1 text-xs tracking-widest uppercase backdrop-blur">{shown ? shown.label : 'Tu foto'}</span>
            {my.status === 'generating' && (
              <div className="absolute inset-0 grid place-items-center bg-black/55 backdrop-blur-[2px]">
                <div className="text-center">
                  <Loader2 className="mx-auto size-7 animate-spin" />
                  <p className="mt-3 text-sm">Aplicando el wrap a tu auto…</p>
                  <p className="text-xs text-mute">Tarda entre 10 y 20 segundos</p>
                </div>
              </div>
            )}
          </>
        ) : (
          <button type="button" onClick={() => fileRef.current?.click()} className="absolute inset-0 grid place-items-center p-6 text-center" disabled={my.status === 'preparing'}>
            <span>
              {my.status === 'preparing' ? <Loader2 className="mx-auto size-7 animate-spin" /> : <ImagePlus className="mx-auto size-9 text-accent" />}
              <span className="mt-4 block font-display text-xl">Sube una foto de tu auto</span>
              <span className="mx-auto mt-2 block max-w-xs text-sm text-mute">Auto completo, de lado o de tres cuartos, con buena luz. Toca aquí o arrastra la foto.</span>
              {my.enabled === false && <span className="mx-auto mt-4 block max-w-xs text-xs text-accent">El simulador con tu foto se activa en el sitio oficial.</span>}
            </span>
          </button>
        )}
      </div>

      {my.original && (
        <div className="mt-3 flex items-center gap-2 overflow-x-auto px-5 pb-1 sm:px-0">
          {[{ id: 'original', url: my.original, label: 'Original' }, ...my.results].map((r) => (
            <button key={r.id} type="button" onClick={() => my.setActive(r.id)} aria-pressed={my.active === r.id} className={`relative h-14 w-20 shrink-0 overflow-hidden ring-1 transition ${my.active === r.id ? 'ring-2 ring-fg' : 'ring-white/15 hover:ring-white/40'}`} title={r.label}>
              <img src={r.url} alt={r.label} className="h-full w-full object-cover" />
            </button>
          ))}
          <div className="ml-auto flex shrink-0 gap-2">
            {shown && (
              <a href={shown.url} download={`vantore-${shown.label.replace(/\s+/g, '-').toLowerCase()}.jpg`} className="grid size-11 place-items-center ring-1 ring-white/20 hover:bg-white/10" aria-label="Guardar imagen">
                <Download className="size-4" />
              </a>
            )}
            <button type="button" onClick={() => { my.reset(); fileRef.current?.click() }} className="grid size-11 place-items-center ring-1 ring-white/20 hover:bg-white/10" aria-label="Cambiar foto">
              <RefreshCw className="size-4" />
            </button>
          </div>
        </div>
      )}
      <p className="mt-3 px-5 text-xs leading-relaxed text-mute sm:px-0">
        Simulación generada con inteligencia artificial como referencia; el tono real se confirma con muestras en el taller. Tu foto solo se usa para crear la simulación y no se guarda.
      </p>
    </div>
  )
}
