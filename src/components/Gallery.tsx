import { useEffect, useMemo, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { projects, projectById, projectTitle, type Project } from '../config/projects'
import { site } from '../config/site'
import { Carousel, InstagramIcon, LazyVideo, SectionHead, Sheet } from './ui'
import { backRoute, closeRoute, navigate, routeHref } from '../lib/route'
import { track } from '../lib/core'
import { useQuote } from '../lib/quote'

const filters = [
  { id: 'all', label: 'Todos' },
  { id: 'ppf', label: 'PPF' },
  { id: 'wrap', label: 'Wrap' },
  { id: 'detailing', label: 'Detailing' },
  { id: 'polarizado', label: 'Polarizado' },
] as const


/** Catálogo de proyectos: filtros + tarjetas deslizables, una a la vez en celular. */
export default function Gallery() {
  const [filter, setFilter] = useState<(typeof filters)[number]['id']>('all')
  const list = useMemo(() => (filter === 'all' ? projects : projects.filter((p) => p.service === filter)), [filter])
  const available = new Set(projects.map((p) => p.service))

  return (
    <section id="proyectos" className="section">
      <div className="container-x">
        <SectionHead eyebrow="Proyectos" title="Cada auto tiene una historia." intro="Trabajos reales del taller. Desliza y toca uno para verlo completo." />

        <div className="no-scrollbar -mx-5 mb-6 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0" role="group" aria-label="Filtrar proyectos">
          {filters.map((f) => (
            <button key={f.id} type="button" aria-pressed={filter === f.id} disabled={f.id !== 'all' && !available.has(f.id)} onClick={() => setFilter(f.id)} className="chip shrink-0 disabled:opacity-30">
              {f.label}
            </button>
          ))}
        </div>

        <Carousel key={filter} label="Proyectos" itemClass="w-[84%] sm:w-[48%] lg:w-[32%]">
          {list.map((p) => (
            <a key={p.id} href={routeHref.project(p.id)} onClick={(e) => { e.preventDefault(); navigate(routeHref.project(p.id)) }} className="group relative block overflow-hidden bg-ink-3">
              <div className="aspect-[4/5] overflow-hidden">
                <img src={p.images[0].src} srcSet={p.images[0].srcSet} sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 85vw" alt={p.images[0].alt} loading="lazy" className="h-full w-full object-cover transition duration-[1.2s] ease-[var(--ease-lux)] group-hover:scale-[1.04]" />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 md:p-5">
                <div>
                  <p className="text-[11px] tracking-[0.25em] text-fg/70 uppercase">{p.serviceLabel}</p>
                  <p className="mt-1 font-display text-2xl leading-tight">{projectTitle(p)}</p>
                  <p className="mt-1 text-xs text-fg/60">{p.images.length + (p.video ? 1 : 0)} {p.images.length + (p.video ? 1 : 0) === 1 ? 'foto' : 'fotos y videos'}</p>
                </div>
                <span className="grid size-10 shrink-0 place-items-center ring-1 ring-white/30 transition group-hover:bg-fg group-hover:text-ink">
                  <ArrowUpRight className="size-4" />
                </span>
              </div>
            </a>
          ))}
        </Carousel>

        <div className="mt-10 flex flex-col items-start gap-4 border-t border-white/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-md text-mute">Más trabajos y procesos completos en nuestro Instagram.</p>
          <a href={site.social.instagram} target="_blank" rel="noopener" onClick={() => track('click_instagram', { source: 'gallery' })} className="btn btn-ghost">
            <InstagramIcon /> @vantorecarstudio
          </a>
        </div>
      </div>
    </section>
  )
}

/** Detalle de un proyecto como pantalla propia (#proyecto-<id>). */
export function ProjectSheet({ route }: { route: string[] }) {
  const current = route[0] === 'proyectos' ? projectById(route[1]) : undefined
  useEffect(() => {
    if (current) track('view_project', { project: current.id })
  }, [current])
  return (
    <Sheet open={Boolean(current)} onClose={backRoute} label={current ? projectTitle(current) : 'Proyecto'}>
      {current && <ProjectDetail p={current} />}
    </Sheet>
  )
}

function ProjectDetail({ p }: { p: Project }) {
  const { carry } = useQuote()
  const facts = [
    ['Marca', p.brand],
    ['Modelo', p.model],
    ['Año', p.year ? String(p.year) : null],
    ['Servicio', p.serviceLabel],
    ['Material', p.material],
    ['Acabado', p.finish],
    ['Tiempo de ejecución', p.duration],
  ].filter(([, v]) => v) as [string, string][]
  const edited = p.images.some((i) => i.editedBackground)

  return (
    <article className="pb-28">
      <div className="bg-black pt-16 md:pt-0">
        <Carousel label={`Fotos de ${projectTitle(p)}`} itemClass="w-full" controlsClass="px-5 md:px-8 pb-4">
          {[
            ...p.images.map((im) => (
              <div key={im.src} className="grid h-[62svh] max-h-[640px] place-items-center bg-black">
                <img src={im.src} srcSet={im.srcSet} sizes="760px" alt={im.alt} className="max-h-full max-w-full object-contain" />
              </div>
            )),
            ...(p.video
              ? [
                  <div key="video" className="grid h-[62svh] max-h-[640px] place-items-center bg-black">
                    <LazyVideo src={p.video} className="max-h-full max-w-full" label={`Video del proceso en ${projectTitle(p)}`} />
                  </div>,
                ]
              : []),
          ]}
        </Carousel>
      </div>
      <div className="p-6 md:p-10">
        <p className="eyebrow mb-3">{p.serviceLabel}</p>
        <h2 className="text-4xl font-semibold md:text-5xl">{projectTitle(p)}</h2>
        <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5">
          {facts.map(([k, v]) => (
            <div key={k} className="border-t border-white/10 pt-3">
              <dt className="text-xs tracking-widest text-mute uppercase">{k}</dt>
              <dd className="mt-1 text-[16px]">{v}</dd>
            </div>
          ))}
        </dl>
        {edited && <p className="mt-6 text-xs text-mute">En algunas fotos el fondo se reemplazó digitalmente; el vehículo y el trabajo son reales.</p>}
      </div>
      <div className="fixed inset-x-0 bottom-0 border-t border-white/10 bg-ink-2/95 p-4 backdrop-blur md:absolute md:px-10">
        <button
          type="button"
          className="btn btn-primary w-full"
          onClick={() => {
            track('start_quote', { source: `project_${p.id}` })
            closeRoute()
            setTimeout(() => carry(p.service, { source: 'project', summary: `algo similar al proyecto ${projectTitle(p)} (${p.serviceLabel}${p.finish ? `, ${p.finish.toLowerCase()}` : ''})` }), 150)
          }}
        >
          Quiero algo similar
        </button>
      </div>
    </article>
  )
}

/** Probadita de trabajos reales en la portada; el catálogo completo vive en su pantalla. */
export function FeaturedProjects() {
  const list = projects.slice(0, 6)
  return (
    <section id="destacados" className="section pb-4 md:pb-8">
      <div className="container-x">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow mb-3">Trabajos reales</p>
            <h2 className="text-[30px] leading-tight font-semibold md:text-5xl">Salidos del taller.</h2>
          </div>
          <a href={routeHref.section('proyectos')} onClick={(e) => { e.preventDefault(); navigate(routeHref.section('proyectos')) }} className="shrink-0 text-sm text-fg/80 underline-offset-4 hover:underline">
            Ver todos
          </a>
        </div>
        <Carousel label="Proyectos destacados" itemClass="w-[72%] sm:w-[40%] lg:w-[24%]">
          {list.map((p) => (
            <a key={p.id} href={routeHref.project(p.id)} onClick={(e) => { e.preventDefault(); navigate(routeHref.project(p.id)) }} className="group relative block overflow-hidden bg-ink-3">
              <div className="aspect-[3/4] overflow-hidden">
                <img src={p.images[0].src} srcSet={p.images[0].srcSet} sizes="(min-width:1024px) 25vw, 72vw" alt={p.images[0].alt} loading="lazy" className="h-full w-full object-cover transition duration-[1.2s] group-hover:scale-[1.04]" />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4">
                <p className="text-[10px] tracking-[0.25em] text-fg/70 uppercase">{p.serviceLabel}</p>
                <p className="mt-1 font-display text-lg leading-tight">{projectTitle(p)}</p>
              </div>
            </a>
          ))}
        </Carousel>
      </div>
    </section>
  )
}
