import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { ArrowDown } from 'lucide-react'
import { prefersReducedMotion, scrollToId, track } from '../lib/core'
import { navigate, routeHref } from '../lib/route'

/**
 * Hero cinematográfico.
 * Móvil: video vertical con clips reales del taller.
 * Escritorio: Corvette real del taller recortado sobre fondo de estudio.
 * Para reemplazar por un video horizontal propio basta con cambiar `desktopVideo`.
 */
const media = {
  mobileVideo: 'video/hero-mobile.mp4',
  mobilePoster: 'video/hero-mobile-poster.webp',
  desktopImage: 'img/hero/corvette-desk-1920.webp',
  desktopSrcSet: 'img/hero/corvette-desk-1280.webp 1280w, img/hero/corvette-desk-1920.webp 1920w',
  desktopVideo: null as string | null,
}

const words = ['TU AUTO.', 'TU IDENTIDAD.']

const heroServices = [
  ['ppf', 'PPF'],
  ['wrap', 'Wrap'],
  ['detailing', 'Detailing'],
  ['polarizado', 'Polarizado'],
] as const

export default function Hero() {
  const ref = useRef<HTMLElement>(null)
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches)
  const reduce = prefersReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const scale = useTransform(scrollYProgress, [0, 1], [1.04, 1.14])
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0])

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const on = () => setIsMobile(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  return (
    <section id="inicio" ref={ref} className="relative h-[100svh] min-h-[620px] w-full overflow-hidden bg-ink" aria-label="Presentación">
      <motion.div className="absolute inset-0" style={reduce ? undefined : { scale }}>
        {isMobile ? (
          <video className="h-full w-full object-cover" src={media.mobileVideo} poster={media.mobilePoster} autoPlay={!reduce} muted loop playsInline preload="auto" aria-hidden="true" />
        ) : media.desktopVideo ? (
          <video className="h-full w-full object-cover" src={media.desktopVideo} poster={media.desktopImage} autoPlay={!reduce} muted loop playsInline aria-hidden="true" />
        ) : (
          <img src={media.desktopImage} srcSet={media.desktopSrcSet} sizes="100vw" alt="Corvette amarillo de frente en el estudio de Vantore" className="h-full w-full object-cover object-[66%_60%]" fetchPriority="high" />
        )}
      </motion.div>

      {/* Overlays de legibilidad */}
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-ink/30 md:bg-gradient-to-r md:from-ink/95 md:via-ink/50 md:to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />
      <div className="grain absolute inset-0" />

      <motion.div style={reduce ? undefined : { opacity: fade }} className="relative z-10 flex h-full flex-col justify-end px-5 pb-28 sm:px-8 md:justify-center md:pb-0 lg:px-14">
        <div className="container-x">
          <motion.div className="mb-6 flex items-center gap-3 [@media(max-height:720px)]:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2, duration: 1 }}>
            <span className="hairline" />
            <span className="eyebrow text-fg/70">Luxury Automotive Studio · Tlalnepantla</span>
          </motion.div>
          <h1 className="text-[15vw] leading-[0.88] [@media(max-height:720px)]:text-[12.5vw] font-semibold tracking-[-0.04em] sm:text-[11vw] md:text-[7.4vw] lg:text-[112px]">
            {words.map((w, i) => (
              <span key={w} className="block overflow-hidden pb-[0.06em]">
                <motion.span className="block" initial={{ y: '105%' }} animate={{ y: 0 }} transition={{ delay: 0.05 + i * 0.12, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
                  {w}
                </motion.span>
              </span>
            ))}
          </h1>
          <p className="mt-5 max-w-[34ch] text-[15px] leading-snug text-fg/80 md:text-xl">Protección, personalización y detailing automotriz de alto nivel.</p>
          {/* Acceso directo a cada servicio desde el primer pantallazo */}
          <nav className="mt-4 grid max-w-md grid-cols-4 gap-1.5" aria-label="Servicios">
            {heroServices.map(([id, label]) => (
              <a
                key={id}
                href={routeHref.service(id)}
                onClick={(e) => {
                  e.preventDefault()
                  track('select_service', { service: id, source: 'hero_chips' })
                  navigate(routeHref.service(id))
                }}
                className="grid min-h-10 place-items-center bg-black/40 px-1 text-[11.5px] font-semibold tracking-[0.08em] uppercase ring-1 ring-white/30 backdrop-blur transition hover:bg-fg hover:text-ink sm:text-[13px]"
              >
                {label}
              </a>
            ))}
          </nav>
          <motion.div className="mt-5 flex flex-col gap-3 sm:flex-row" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.8 }}>
            <button type="button" className="btn btn-primary h-auto flex-col gap-0.5 py-3 leading-tight" onClick={() => { track('select_service', { source: 'hero_simulator' }); navigate(routeHref.section('simulador')) }}>
              <span className="text-[15px] font-semibold">WRAP: cambia el color de tu auto sin pintar</span>
              <span className="text-[12.5px] font-normal opacity-75">Prueba nuestro simulador con una foto de tu auto</span>
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => { track('start_quote', { source: 'hero' }); scrollToId('cotizar') }}>
              Cotiza tu proyecto
            </button>
          </motion.div>
        </div>
      </motion.div>

      <button type="button" onClick={() => scrollToId('explora')} className="absolute bottom-24 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] tracking-[0.3em] text-mute uppercase md:bottom-8 md:flex" aria-label="Ver lo que podemos hacer por tu auto">
        Desliza
        <motion.span animate={reduce ? undefined : { y: [0, 6, 0] }} transition={{ repeat: Infinity, duration: 2 }}>
          <ArrowDown className="size-4" />
        </motion.span>
      </button>
    </section>
  )
}
