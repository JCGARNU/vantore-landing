import { useEffect, useState } from 'react'
import { ArrowUpRight, Check, Plus } from 'lucide-react'
import { services, serviceById, type Service } from '../config/services'
import { projects, projectTitle } from '../config/projects'
import { Carousel, SectionHead, Sheet } from './ui'
import { backRoute, closeRoute, navigate, routeHref } from '../lib/route'
import { track } from '../lib/core'
import { useQuote } from '../lib/quote'

function Panel({ s, i, active, onHover, onOpen }: { s: Service; i: number; active: boolean; onHover: () => void; onOpen: () => void }) {
  return (
    <button
      type="button"
      onMouseEnter={onHover}
      onFocus={onHover}
      onClick={onOpen}
      className={`group relative block h-full w-full overflow-hidden text-left md:w-auto transition-[flex-grow] duration-700 ease-[var(--ease-lux)] md:min-w-0 ${active ? 'md:grow-[3.2]' : 'md:grow'}`}
    >
      <img src={s.image.src} srcSet={s.image.srcSet} sizes="(min-width:768px) 50vw, 85vw" alt={s.image.alt} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.4s] ease-[var(--ease-lux)] group-hover:scale-[1.04]" style={{ objectPosition: s.image.position }} />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/10" />
      <div className="absolute inset-x-0 top-0 flex items-center justify-between p-5">
        <span className="font-display text-xs tracking-[0.3em] text-fg/70">0{i + 1}</span>
        <span className="grid size-10 place-items-center bg-black/40 ring-1 ring-white/20 backdrop-blur transition group-hover:bg-fg group-hover:text-ink">
          <ArrowUpRight className="size-4" />
        </span>
      </div>
      <div className="absolute inset-x-0 bottom-0 p-5 md:p-7">
        <h3 className={`font-display text-[34px] leading-none font-semibold tracking-tight transition-all duration-500 ${active ? 'md:text-4xl' : 'md:text-xl lg:text-2xl'}`}>{s.name}</h3>
        <span className="sr-only">Ver detalle de </span><p className={`mt-3 max-w-[26ch] text-[16px] leading-snug text-fg/85 transition-opacity duration-500 ${active ? 'md:opacity-100' : 'md:opacity-0'}`}>{s.intent}</p>
      </div>
    </button>
  )
}

/** Catálogo de servicios: un panel por servicio, deslizable en celular. */
export default function Services() {
  const [active, setActive] = useState(0)
  const open = (s: Service) => {
    track('select_service', { service: s.id })
    navigate(routeHref.service(s.id))
  }

  return (
    <section id="servicios" className="section">
      <div className="container-x">
        <SectionHead eyebrow="Servicios" title={<>¿Qué quieres hacer<br className="hidden sm:block" /> con tu auto?</>} />

        {/* Escritorio: paneles que se expanden */}
        <div className="hidden h-[560px] gap-3 md:flex">
          {services.map((s, i) => (
            <Panel key={s.id} s={s} i={i} active={active === i} onHover={() => setActive(i)} onOpen={() => open(s)} />
          ))}
        </div>

        {/* Móvil: catálogo deslizable */}
        <div className="md:hidden">
          <Carousel label="Servicios" itemClass="w-[82%] h-[440px]">
            {services.map((s, i) => (
              <Panel key={s.id} s={s} i={i} active onHover={() => {}} onOpen={() => open(s)} />
            ))}
          </Carousel>
        </div>
      </div>
    </section>
  )
}

/** Detalle de un servicio como pantalla propia (#servicio-ppf). */
export function ServiceSheet({ route }: { route: string[] }) {
  const current = route[0] === 'servicios' ? serviceById(route[1]) : undefined
  useEffect(() => {
    if (current) {
      track('view_service', { service: current.id })
      document.title = current.seo.title
    } else document.title = 'VANTORE CAR STUDIO | PPF, wrap, detailing y polarizado en Tlalnepantla'
  }, [current])
  return (
    <Sheet open={Boolean(current)} onClose={backRoute} label={current ? `Servicio ${current.name}` : 'Servicio'}>
      {current && <ServiceDetail s={current} />}
    </Sheet>
  )
}

function ServiceDetail({ s }: { s: Service }) {
  const { carry } = useQuote()
  const related = projects.filter((p) => p.service === s.id).slice(0, 6)
  const [faq, setFaq] = useState<number | null>(0)

  return (
    <article>
      <div className="relative h-[52svh] min-h-[320px]">
        <img src={s.image.src} srcSet={s.image.srcSet} sizes="760px" alt={s.image.alt} className="h-full w-full object-cover" style={{ objectPosition: s.image.position }} />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-2 via-ink-2/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-6 md:p-10">
          <p className="eyebrow mb-3">Servicio</p>
          <h2 className="text-5xl font-semibold md:text-6xl">{s.name}</h2>
          <p className="mt-2 text-lg text-fg/85">{s.intent}</p>
        </div>
      </div>

      <div className="space-y-12 p-6 pb-32 md:p-10">
        <p className="text-[17px] leading-relaxed text-fg/90">{s.summary}</p>

        <div>
          <h3 className="eyebrow mb-4">Beneficios</h3>
          <ul className="space-y-3">
            {s.benefits.map((b) => (
              <li key={b} className="flex gap-3 text-[16px]">
                <Check className="mt-0.5 size-5 shrink-0 text-accent" />
                {b}
              </li>
            ))}
          </ul>
        </div>

        <div className="grid gap-10 sm:grid-cols-2">
          <div>
            <h3 className="eyebrow mb-4">Aplicaciones</h3>
            <ul className="space-y-2 text-[15px] text-fg/85">
              {s.applications.map((a) => (
                <li key={a} className="border-b border-white/10 pb-2">{a}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="eyebrow mb-4">Opciones disponibles</h3>
            <ul className="space-y-2 text-[15px] text-fg/85">
              {s.options.map((a) => (
                <li key={a} className="border-b border-white/10 pb-2">{a}</li>
              ))}
            </ul>
          </div>
        </div>

        {related.length > 0 && (
          <div>
            <h3 className="eyebrow mb-4">Proyectos relacionados</h3>
            <Carousel label="Proyectos relacionados" itemClass="w-[70%] sm:w-[45%]">
              {related.map((p) => (
                <a key={p.id} href={routeHref.project(p.id)} className="group block">
                  <div className="aspect-[4/5] overflow-hidden bg-ink-3">
                    <img src={p.images[0].src} alt={p.images[0].alt} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                  </div>
                  <p className="mt-3 font-display text-lg">{projectTitle(p)}</p>
                  <p className="text-sm text-mute">{p.serviceLabel}</p>
                </a>
              ))}
            </Carousel>
          </div>
        )}

        <div>
          <h3 className="eyebrow mb-4">Preguntas frecuentes</h3>
          <div className="divide-y divide-white/10 border-y border-white/10">
            {s.faqs.map((f, i) => (
              <div key={f.q}>
                <button type="button" className="flex min-h-14 w-full items-center justify-between gap-4 py-4 text-left text-[16px]" aria-expanded={faq === i} onClick={() => setFaq(faq === i ? null : i)}>
                  {f.q}
                  <Plus className={`size-5 shrink-0 transition-transform ${faq === i ? 'rotate-45' : ''}`} />
                </button>
                {faq === i && <p className="pb-5 text-[15px] leading-relaxed text-mute">{f.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="sticky bottom-0 border-t border-white/10 bg-ink-2/95 p-4 backdrop-blur md:px-10">
        <button
          type="button"
          className="btn btn-primary w-full"
          onClick={() => {
            track('start_quote', { source: `service_${s.id}` })
            closeRoute()
            setTimeout(() => carry(s.id, null), 150)
          }}
        >
          {s.quoteLabel}
        </button>
      </div>
    </article>
  )
}
