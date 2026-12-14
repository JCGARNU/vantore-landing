import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, ArrowRight, Check, Pencil, X } from 'lucide-react'
import { buildQuoteMessage, quoteServiceLabels, useQuote, type QuoteService } from '../lib/quote'
import { track, waLink } from '../lib/core'
import { routeHref } from '../lib/route'
import { colors, finishes } from '../config/studio'
import { packages } from '../config/ppf'
import { SectionHead, WhatsAppIcon } from './ui'

const serviceOrder: QuoteService[] = ['ppf', 'wrap', 'detailing', 'polarizado', 'varios', 'asesoria']
const serviceHint: Record<QuoteService, string> = {
  ppf: 'Protección de pintura',
  wrap: 'Cambio de color',
  detailing: 'Brillo y limpieza',
  polarizado: 'Privacidad y confort',
  varios: 'Combinar servicios',
  asesoria: 'No sé qué necesito',
}

const brands = ['Audi', 'BMW', 'BYD', 'Chevrolet', 'Ferrari', 'Ford', 'Honda', 'Hyundai', 'Jaguar', 'Jeep', 'Kia', 'Land Rover', 'Lamborghini', 'Mazda', 'Mercedes-Benz', 'MG', 'Nissan', 'Porsche', 'Range Rover', 'Subaru', 'Tesla', 'Toyota', 'Volkswagen', 'Volvo']

type Option = { key: string; label: string; choices: string[]; multi?: boolean }

function prefOptions(service: QuoteService | null): Option[] {
  switch (service) {
    case 'ppf':
      return [{ key: 'Paquete', label: 'Cobertura', choices: [...packages.map((p) => p.label), 'Aún no sé'] }]
    case 'wrap':
      return [
        { key: 'Cobertura', label: 'Cobertura', choices: ['Auto completo', 'Techo', 'Cofre', 'Espejos', 'Molduras (dechrome)', 'Otra pieza'], multi: true },
        { key: 'Color', label: 'Color', choices: [...colors.map((c) => c.label), 'Otro / no sé'] },
        { key: 'Acabado', label: 'Acabado', choices: [...finishes.map((f) => f.label), 'No sé'] },
      ]
    case 'detailing':
      return [{ key: 'Tipo', label: 'Tipo de detailing', choices: ['Exterior', 'Interior', 'Corrección de pintura', 'Completo', 'No sé'], multi: true }]
    case 'polarizado':
      return [{ key: 'Cristales', label: 'Cristales', choices: ['Laterales y medallón', 'Parabrisas', 'Auto completo', 'No sé'] }]
    case 'varios':
      return [{ key: 'Servicios', label: '¿Qué servicios te interesan?', choices: ['PPF', 'Wrap', 'Detailing', 'Polarizado'], multi: true }]
    default:
      return []
  }
}

const steps = ['Servicio', 'Vehículo', 'Preferencias', 'Contacto']

export default function Quote() {
  const { quote, update, reset } = useQuote()
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [opened, setOpened] = useState(false)
  const started = useRef(false)
  const top = useRef<HTMLDivElement>(null)
  const step = quote.step

  useEffect(() => {
    if (step > 1 && !started.current) {
      started.current = true
    }
  }, [step])

  const go = (n: number) => {
    update({ step: n })
    setErrors({})
    requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  const validateVehicle = () => {
    const e: Record<string, string> = {}
    if (quote.year && !/^(19[5-9]\d|20[0-3]\d)$/.test(quote.year)) e.year = 'Escribe un año válido, por ejemplo 2024.'
    setErrors(e)
    return !Object.keys(e).length
  }
  const validateContact = () => {
    const e: Record<string, string> = {}
    const digits = quote.phone.replace(/\D/g, '')
    if (quote.phone && digits.length !== 10) e.phone = 'Escribe tu WhatsApp a 10 dígitos.'
    setErrors(e)
    return !Object.keys(e).length
  }

  const setPref = (o: Option, choice: string) => {
    const cur = quote.prefs[o.key] ?? ''
    if (o.multi) {
      const set = new Set(cur ? cur.split(', ') : [])
      if (set.has(choice)) set.delete(choice)
      else set.add(choice)
      update({ prefs: { ...quote.prefs, [o.key]: [...set].join(', ') } })
    } else update({ prefs: { ...quote.prefs, [o.key]: cur === choice ? '' : choice } })
  }

  /** El botón final es un enlace real a wa.me: funciona aunque el navegador bloquee ventanas emergentes. */
  const onSend = (e: React.MouseEvent) => {
    if (!validateContact()) {
      e.preventDefault()
      return
    }
    track('complete_quote', { service: quote.service ?? 'none', has_vehicle: Boolean(quote.brand) })
    track('click_whatsapp', { source: 'quote' })
    setTimeout(() => setOpened(true), 300)
  }

  const options = prefOptions(quote.service)

  return (
    <section id="cotizar" className="section">
      <div className="container-x" ref={top}>
        <SectionHead eyebrow="Cotizador" title="Tu próximo proyecto comienza aquí." intro="Cuatro pasos y te llevamos a WhatsApp con tu solicitud lista para enviar." />

        <div className="mx-auto max-w-3xl">
          {/* Progreso */}
          <div className="mb-8" aria-label={`Paso ${step} de 4: ${steps[step - 1]}`}>
            <div className="flex justify-between text-[11px] tracking-[0.2em] text-mute uppercase">
              {steps.map((s, i) => (
                <span key={s} className={i + 1 <= step ? 'text-fg' : ''}>
                  <span className="hidden sm:inline">{`0${i + 1} `}</span>
                  {s}
                </span>
              ))}
            </div>
            <div className="mt-3 h-[2px] w-full bg-white/10">
              <motion.div className="h-full bg-fg" animate={{ width: `${(step / 4) * 100}%` }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} />
            </div>
          </div>

          {quote.carried && (
            <div className="mb-6 flex items-start justify-between gap-4 bg-white/[0.04] p-4 ring-1 ring-accent/40">
              <p className="text-[15px]">
                <span className="eyebrow mb-1 block">Tu selección</span>
                {quote.carried.summary.charAt(0).toUpperCase() + quote.carried.summary.slice(1)}
              </p>
              <button type="button" onClick={() => update({ carried: null })} className="grid size-9 shrink-0 place-items-center text-mute hover:text-fg" aria-label="Quitar selección">
                <X className="size-4" />
              </button>
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div key={opened ? 'done' : step} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.35 }}>
              {opened ? (
                <div className="bg-ink-2 p-6 ring-1 ring-white/10 md:p-10">
                  <h3 className="font-display text-2xl">Abrimos WhatsApp con tu mensaje.</h3>
                  <p className="mt-3 text-mute">Para que el equipo de Vantore lo reciba, envíalo desde WhatsApp. Si no se abrió, usa el botón de abajo.</p>
                  <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    <a href={waLink(buildQuoteMessage(quote))} target="_blank" rel="noopener" className="btn btn-primary" onClick={() => track('click_whatsapp', { source: 'quote_retry' })}>
                      <WhatsAppIcon /> Abrir WhatsApp de nuevo
                    </a>
                    <button type="button" className="btn btn-ghost" onClick={() => setOpened(false)}>
                      <Pencil className="size-4" /> Editar solicitud
                    </button>
                    <button type="button" className="btn btn-ghost" onClick={() => { reset(); setOpened(false); started.current = false }}>
                      Nueva cotización
                    </button>
                  </div>
                </div>
              ) : step === 1 ? (
                <div>
                  <h3 className="mb-5 font-display text-2xl">Selecciona el servicio.</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {serviceOrder.map((s) => (
                      <button
                        key={s}
                        type="button"
                        aria-pressed={quote.service === s}
                        onClick={() => {
                          if (!started.current) track('start_quote', { source: 'quote_form' })
                          started.current = true
                          update({ service: s, prefs: quote.service === s ? quote.prefs : {}, carried: quote.service === s ? quote.carried : null })
                          go(2)
                        }}
                        className={`flex min-h-24 flex-col justify-between p-4 text-left ring-1 ring-inset transition ${quote.service === s ? 'bg-fg text-ink ring-fg' : 'bg-ink-2 ring-white/10 hover:ring-white/30'}`}
                      >
                        <span className="font-display text-lg leading-tight">{quoteServiceLabels[s]}</span>
                        <span className={`text-[13px] ${quote.service === s ? 'text-ink/70' : 'text-mute'}`}>{serviceHint[s]}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : step === 2 ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    if (validateVehicle()) go(3)
                  }}
                  noValidate
                >
                  <h3 className="mb-5 font-display text-2xl">Selecciona tu vehículo.</h3>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <label className="block">
                      <span className="mb-2 block text-sm text-mute">Marca</span>
                      <input className="field" list="marcas" value={quote.brand} onChange={(e) => update({ brand: e.target.value })} placeholder="Ej. BMW" autoComplete="off" />
                      <datalist id="marcas">
                        {brands.map((b) => (
                          <option key={b} value={b} />
                        ))}
                      </datalist>
                    </label>
                    <label className="block">
                      <span className="mb-2 block text-sm text-mute">Modelo</span>
                      <input className="field" value={quote.model} onChange={(e) => update({ model: e.target.value })} placeholder="Ej. X5" autoComplete="off" />
                    </label>
                    <label className="block">
                      <span className="mb-2 block text-sm text-mute">Año</span>
                      <input className="field" inputMode="numeric" maxLength={4} value={quote.year} onChange={(e) => update({ year: e.target.value.replace(/\D/g, '') })} placeholder="Ej. 2024" aria-invalid={Boolean(errors.year)} aria-describedby={errors.year ? 'err-year' : undefined} />
                      {errors.year && <span id="err-year" className="mt-2 block text-sm text-red-300">{errors.year}</span>}
                    </label>
                  </div>
                  <p className="mt-3 text-sm text-mute">Si no lo tienes a la mano, puedes continuar y lo platicamos por WhatsApp.</p>
                  <Nav onBack={() => go(1)} next="Continuar" />
                </form>
              ) : step === 3 ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    go(4)
                  }}
                >
                  <h3 className="mb-5 font-display text-2xl">Selecciona tus preferencias.</h3>
                  {options.length === 0 && <p className="text-mute">Cuéntanos en el siguiente paso qué buscas y te asesoramos sin costo.</p>}
                  <div className="space-y-7">
                    {options.map((o) => (
                      <fieldset key={o.key}>
                        <legend className="mb-3 text-sm text-mute">
                          {o.label}
                          {o.multi && ' · puedes elegir varias'}
                        </legend>
                        <div className="flex flex-wrap gap-2">
                          {o.choices.map((c) => {
                            const on = (quote.prefs[o.key] ?? '').split(', ').includes(c)
                            return (
                              <button key={c} type="button" aria-pressed={on} onClick={() => setPref(o, c)} className="chip">
                                {on && <Check className="mr-1.5 size-4" />}
                                {c}
                              </button>
                            )
                          })}
                        </div>
                      </fieldset>
                    ))}
                  </div>
                  <Nav onBack={() => go(2)} next="Continuar" />
                </form>
              ) : (
                <form onSubmit={(e) => e.preventDefault()} noValidate>
                  <h3 className="mb-5 font-display text-2xl">Datos de contacto.</h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-2 block text-sm text-mute">Nombre <span className="text-mute/60">(opcional)</span></span>
                      <input className="field" value={quote.name} onChange={(e) => update({ name: e.target.value })} autoComplete="given-name" placeholder="¿Cómo te llamas?" />
                    </label>
                    <label className="block">
                      <span className="mb-2 block text-sm text-mute">WhatsApp <span className="text-mute/60">(opcional)</span></span>
                      <input className="field" type="tel" inputMode="tel" value={quote.phone} onChange={(e) => update({ phone: e.target.value })} autoComplete="tel-national" placeholder="10 dígitos" aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? 'err-phone' : undefined} />
                      {errors.phone && <span id="err-phone" className="mt-2 block text-sm text-red-300">{errors.phone}</span>}
                    </label>
                    <label className="block">
                      <span className="mb-2 block text-sm text-mute">Fecha tentativa <span className="text-mute/60">(opcional)</span></span>
                      <input className="field [color-scheme:dark]" type="date" value={quote.date} min={new Date().toISOString().slice(0, 10)} onChange={(e) => update({ date: e.target.value })} />
                    </label>
                    <label className="block sm:col-span-2">
                      <span className="mb-2 block text-sm text-mute">Comentarios <span className="text-mute/60">(opcional)</span></span>
                      <textarea className="field min-h-28 py-3" value={quote.comments} onChange={(e) => update({ comments: e.target.value })} placeholder="Algo que debamos saber de tu auto" />
                    </label>
                  </div>

                  <details className="mt-6 bg-ink-2 p-4 ring-1 ring-white/10">
                    <summary className="cursor-pointer text-sm text-mute">Ver el mensaje que se enviará</summary>
                    <pre className="mt-3 font-sans text-[14px] leading-relaxed whitespace-pre-wrap text-fg/85">{buildQuoteMessage(quote)}</pre>
                  </details>

                  <p className="mt-5 text-xs leading-relaxed text-mute">
                    Al continuar se abrirá WhatsApp con tu mensaje. Tus datos se usan solo para atender tu solicitud, conforme a nuestro{' '}
                    <a href={routeHref.privacy} className="underline">aviso de privacidad</a>.
                  </p>
                  <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                    <button type="button" className="btn btn-ghost" onClick={() => go(3)}>
                      <ArrowLeft className="size-4" /> Atrás
                    </button>
                    <a href={waLink(buildQuoteMessage(quote))} target="_blank" rel="noopener" onClick={onSend} className="btn btn-primary">
                      <WhatsAppIcon /> Continuar en WhatsApp
                    </a>
                  </div>
                </form>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}

function Nav({ onBack, next }: { onBack: () => void; next: string }) {
  return (
    <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
      <button type="button" className="btn btn-ghost" onClick={onBack}>
        <ArrowLeft className="size-4" /> Atrás
      </button>
      <button type="submit" className="btn btn-primary">
        {next} <ArrowRight className="size-4" />
      </button>
    </div>
  )
}
