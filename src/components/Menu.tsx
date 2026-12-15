import { lazy, Suspense, useEffect, type ComponentType, type LazyExoticComponent } from 'react'
import { ArrowLeft, ArrowUpRight, Loader2 } from 'lucide-react'
import { SectionHead, Sheet } from './ui'
import { backRoute, navigate, routeHref } from '../lib/route'
import { track } from '../lib/core'

/**
 * Menú principal: cada sección vive en su propia pantalla, como una app.
 * La portada queda corta (video, simulador y este menú) y fácil de recorrer en celular.
 */

type Item = {
  id: string
  title: string
  hint: string
  img: string
  pos?: string
  Component: LazyExoticComponent<ComponentType>
  featured?: boolean
}

export const menu: Item[] = [
  { id: 'simulador', title: 'Simulador de wrap', hint: 'Cambia el color de tu auto sin pintar. Pruébalo con una foto de tu auto.', img: 'img/proj/ferrari-3-1200.webp', pos: '50% 55%', featured: true, Component: lazy(() => import('./DesignStudio')) },
  { id: 'servicios', title: 'Servicios', hint: 'PPF, wrap, detailing y polarizado', img: 'img/services/wrap-640.webp', pos: '50% 55%', Component: lazy(() => import('./Services')) },
  { id: 'proyectos', title: 'Proyectos', hint: 'Trabajos reales del taller', img: 'img/proj/velar-1-800.webp', pos: '55% 60%', Component: lazy(() => import('./Gallery')) },
  { id: 'proteccion', title: 'Protección PPF', hint: 'Elige qué piezas proteger', img: 'img/exp/instalacion-576.webp', pos: '50% 40%', Component: lazy(() => import('./PpfSimulator')) },
  { id: 'antes-despues', title: 'Antes y después', hint: 'Desliza y compara', img: 'img/proj/m4-1-800.webp', pos: '50% 60%', Component: lazy(() => import('./BeforeAfter')) },
  { id: 'proceso', title: 'Cómo trabajamos', hint: 'Cinco pasos, cero sorpresas', img: 'img/exp/preparacion-576.webp', pos: '50% 50%', Component: lazy(() => import('./Experience')) },
  { id: 'contacto', title: 'Visítanos', hint: 'Ubicación, horario y redes', img: 'img/contact/taller-640.webp', pos: '50% 45%', Component: lazy(() => import('./Contact')) },
]

export const openSection = (id: string) => {
  track('view_service', { section: id })
  navigate(routeHref.section(id))
}

export default function Menu() {
  return (
    <section id="explora" className="section">
      <div className="container-x">
        <SectionHead eyebrow="Explora VANTORE" title="Todo lo que podemos hacer por tu auto." />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
          {menu.map((m) => (
            <a
              key={m.id}
              href={routeHref.section(m.id)}
              onClick={(e) => {
                e.preventDefault()
                openSection(m.id)
              }}
              className={`group relative block overflow-hidden bg-ink-3 ${m.featured ? 'col-span-2 aspect-[16/10] md:col-span-3 md:aspect-[21/8]' : 'aspect-[4/5] md:aspect-[16/11]'}`}
            >
              <img src={m.img} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-[1.2s] ease-[var(--ease-lux)] group-hover:scale-[1.05]" style={{ objectPosition: m.pos }} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/5" />
              <span className="absolute top-3 right-3 grid size-9 place-items-center bg-black/40 ring-1 ring-white/25 backdrop-blur transition group-hover:bg-fg group-hover:text-ink">
                <ArrowUpRight className="size-4" />
              </span>
              <div className="absolute inset-x-0 bottom-0 p-4 md:p-6">
                {m.featured && <p className="mb-2 inline-block bg-fg px-2 py-1 text-[10px] font-semibold tracking-[0.2em] text-ink uppercase">Nuevo · Pruébalo gratis</p>}
                <h3 className={`font-display leading-tight font-semibold ${m.featured ? 'text-[26px] md:text-4xl' : 'text-[19px] md:text-2xl'}`}>{m.title}</h3>
                <p className={`mt-1 leading-snug text-fg/75 ${m.featured ? 'max-w-[32ch] text-[14px] md:text-base' : 'text-[13px] md:text-sm'}`}>{m.hint}</p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

/** Pantalla de sección (#ver-servicios, #ver-proyectos…). */
export function SectionSheet({ route }: { route: string[] }) {
  const item = route[0] === 'ver' ? menu.find((m) => m.id === route[1]) : undefined
  useEffect(() => {
    if (item) document.title = `${item.title} | VANTORE CAR STUDIO`
  }, [item])

  return (
    <Sheet open={Boolean(item)} onClose={backRoute} label={item?.title ?? 'Sección'} wide>
      {item && (
        <div className="in-sheet pb-24">
          <div className="sticky top-0 z-10 flex h-16 items-center gap-3 border-b border-white/10 bg-ink-2/90 px-4 pr-16 backdrop-blur">
            <button type="button" onClick={backRoute} className="grid size-11 place-items-center" aria-label="Regresar">
              <ArrowLeft className="size-5" />
            </button>
            <p className="font-display text-lg">{item.title}</p>
          </div>
          <Suspense
            fallback={
              <div className="grid h-64 place-items-center">
                <Loader2 className="size-6 animate-spin text-mute" />
              </div>
            }
          >
            <item.Component />
          </Suspense>
          <div className="px-5 pt-4 sm:px-8 lg:px-14">
            <p className="eyebrow mb-3">Sigue explorando</p>
            <div className="no-scrollbar flex gap-2 overflow-x-auto">
              {menu
                .filter((m) => m.id !== item.id)
                .map((m) => (
                  <button key={m.id} type="button" className="chip shrink-0" onClick={() => navigate(routeHref.section(m.id))}>
                    {m.title}
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}
    </Sheet>
  )
}
