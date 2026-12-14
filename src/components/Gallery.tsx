import { useEffect, useMemo, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { projects, projectById, projectTitle, type Project } from '../config/projects'
import { site } from '../config/site'
import { Carousel, InstagramIcon, LazyVideo, Reveal, SectionHead, Sheet } from './ui'
import { closeRoute, routeHref } from '../lib/route'
import { track } from '../lib/core'
import { useQuote } from '../lib/quote'

const filters = [
  { id: 'all', label: 'Todos' },
  { id: 'ppf', label: 'PPF' },
  { id: 'wrap', label: 'Wrap' },
  { id: 'detailing', label: 'Detailing' },
  { id: 'polarizado', label: 'Polarizado' },
] as const

const coverClass: Record<Project['cover'], string> = {
  wide: 'aspect-[4/3]',
  tall: 'aspect-[3/4]',
  square: 'aspect-square',
}

export default function Gallery({ route }: { route: string[] }) {
  const [filter, setFilter] = useState<(typeof filters)[number]['id']>('all')
  const list = useMemo(() => (filter === 'all' ? projects : projects.filter((p) => p.service === filter)), [filter])
  const available = new Set(projects.map((p) => p.service))
  const current = route[0] === 'proyectos' ? projectById(route[1]) : undefined

  useEffect(() => {
    if (current) track('view_project', { project: current.id })
  }, [current])

  return (
    <section id="proyectos" className="section">
      <div className="container-x">
        <Reveal>
          <SectionHead eyebrow="Proyectos" title="Cada auto tiene una historia." intro="Trabajos reales del taller. Toca cualquier proyecto para verlo completo." />
        </Reveal>

        <div className="no-scrollbar -mx-5 mb-8 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0" role="group" aria-label="Filtrar proyectos">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              disabled={f.id !== 'all' && !available.has(f.id)}
              onClick={() => setFilter(f.id)}
              className="chip shrink-0 disabled:opacity-30"
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="columns-1 gap-3 sm:columns-2 md:gap-4 lg:columns-3">
          {list.map((p, i) => (
            <Reveal key={p.id} delay={(i % 3) * 0.06} className="mb-3 break-inside-avoid md:mb-4">
              <a href={routeHref.project(p.id)} className="group relative block overflow-hidden bg-ink-3">
                <div className={`${coverClass[p.cover]} overflow-hidden`}>
                  <img src={p.images[0].src} srcSet={p.images[0].srcSet} sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" alt={p.images[0].alt} loading="lazy" className="h-full w-full object-cover transition duration-[1.2s] ease-[var(--ease-lux)] group-hover:scale-[1.04]" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 md:p-5">
                  <div>
                    <p className="text-[11px] tracking-[0.25em] text-fg/70 uppercase">{p.serviceLabel}</p>
                    <p className="mt-1 font-display text-xl leading-tight md:text-2xl">{projectTitle(p)}</p>
                  </div>
                  <span className="grid size-10 shrink-0 place-items-center ring-1 ring-white/30 transition group-hover:bg-fg group-hover:text-ink">
                    <ArrowUpRight className="size-4" />
                  </span>
                </div>
              </a>
            </Reveal>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-start gap-4 border-t border-white/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-md text-mute">Más trabajos y procesos completos en nuestro Instagram.</p>
          <a href={site.social.instagram} target="_blank" rel="noopener" onClick={() => track('click_instagram', { source: 'gallery' })} className="btn btn-ghost">
            <InstagramIcon /> @vantorecarstudio
          </a>
        </div>
      </div>

      <Sheet open={Boolean(current)} onClose={closeRoute} label={current ? projectTitle(current) : 'Proyecto'}>
        {current && <ProjectDetail p={current} />}
      </Sheet>
    </section>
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
