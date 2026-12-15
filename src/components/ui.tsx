import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { track, waLink } from '../lib/core'

/* ---------- Iconos de marca (SVG propio, trazo discreto) ---------- */
export const WhatsAppIcon = ({ className = 'size-5' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M12.04 2a9.9 9.9 0 0 0-8.5 15l-1.5 5 5.2-1.4A9.9 9.9 0 1 0 12.04 2Zm0 18.1a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-3.1.82.83-3-.2-.31a8.2 8.2 0 1 1 6.97 3.82Zm4.5-6.15c-.25-.12-1.46-.72-1.69-.8-.23-.08-.39-.12-.55.12-.16.25-.63.8-.78.96-.14.17-.29.19-.53.06-.25-.12-1.04-.38-1.98-1.22a7.4 7.4 0 0 1-1.37-1.7c-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.15.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.13-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47a.9.9 0 0 0-.65.31c-.22.25-.86.84-.86 2.04s.88 2.37 1 2.53c.12.17 1.73 2.64 4.2 3.7.58.25 1.04.4 1.4.52.59.19 1.12.16 1.55.1.47-.07 1.46-.6 1.66-1.17.21-.58.21-1.07.15-1.17-.06-.1-.22-.17-.47-.29Z" />
  </svg>
)
export const InstagramIcon = ({ className = 'size-5' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4.2" />
    <circle cx="17.4" cy="6.6" r="0.9" fill="currentColor" stroke="none" />
  </svg>
)
export const FacebookIcon = ({ className = 'size-5' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.87.25-1.46 1.5-1.46h1.55V4.47A20 20 0 0 0 14.3 4.3c-2.24 0-3.78 1.37-3.78 3.88v2.32H8v3h2.52V21h2.98Z" />
  </svg>
)
export const TikTokIcon = ({ className = 'size-5' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.2v12.4a2.6 2.6 0 1 1-1.8-2.5V9.6a5.8 5.8 0 1 0 5 5.8V9.1a7.4 7.4 0 0 0 4.3 1.4V7.3a4.3 4.3 0 0 1-3.2-1.5Z" />
  </svg>
)

/* ---------- Encabezado de sección ---------- */
export function SectionHead({ eyebrow, title, intro, align = 'left' }: { eyebrow: string; title: ReactNode; intro?: ReactNode; align?: 'left' | 'center' }) {
  return (
    <div className={`mb-10 md:mb-14 ${align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-3xl'}`}>
      <div className={`mb-5 flex items-center gap-3 ${align === 'center' ? 'justify-center' : ''}`}>
        <span className="hairline" />
        <span className="eyebrow">{eyebrow}</span>
      </div>
      <h2 className="text-[34px] leading-[1.02] font-semibold sm:text-5xl md:text-6xl">{title}</h2>
      {intro && <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-mute md:text-lg">{intro}</p>}
    </div>
  )
}

/* ---------- Aparición al hacer scroll ---------- */
export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

/* ---------- Carrusel táctil con controles visibles ---------- */
export function Carousel({
  children,
  label,
  itemClass = 'w-[84%] sm:w-[60%] md:w-[44%] lg:w-[32%]',
  className = '',
  controlsClass = '',
}: {
  children: ReactNode[]
  label: string
  itemClass?: string
  className?: string
  controlsClass?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const count = children.length

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const items = Array.from(el.children) as HTMLElement[]
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting && e.intersectionRatio > 0.6) setIndex(items.indexOf(e.target as HTMLElement))
        })
      },
      { root: el, threshold: [0.6] },
    )
    items.forEach((i) => io.observe(i))
    return () => io.disconnect()
  }, [count])

  const go = (i: number) => {
    const el = ref.current
    if (!el) return
    const target = el.children[Math.max(0, Math.min(count - 1, i))] as HTMLElement
    el.scrollTo({ left: target.offsetLeft - el.offsetLeft, behavior: 'smooth' })
  }

  return (
    <div className={className} role="region" aria-roledescription="carrusel" aria-label={label}>
      <div ref={ref} className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth md:gap-4">
        {children.map((c, i) => (
          <div key={i} className={`shrink-0 snap-start ${itemClass}`} aria-roledescription="diapositiva" aria-label={`${i + 1} de ${count}`}>
            {c}
          </div>
        ))}
      </div>
      {count > 1 && (
        <div className={`mt-5 flex items-center justify-between gap-4 ${controlsClass}`}>
          <div className="flex gap-1.5" aria-hidden="true">
            {children.map((_, i) => (
              <span key={i} className={`h-[2px] transition-all duration-500 ${i === index ? 'w-8 bg-fg' : 'w-3 bg-white/25'}`} />
            ))}
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => go(index - 1)} disabled={index === 0} className="grid size-11 place-items-center ring-1 ring-white/20 transition hover:bg-white/10 disabled:opacity-30" aria-label="Anterior">
              <ChevronLeft className="size-5" />
            </button>
            <button type="button" onClick={() => go(index + 1)} disabled={index === count - 1} className="grid size-11 place-items-center ring-1 ring-white/20 transition hover:bg-white/10 disabled:opacity-30" aria-label="Siguiente">
              <ChevronRight className="size-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

/* ---------- Panel inmersivo (pantalla completa en móvil) ---------- */
export function Sheet({ open, onClose, label, children, wide = false }: { open: boolean; onClose: () => void; label: string; children: ReactNode; wide?: boolean }) {
  const closeRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[70] flex justify-end" role="dialog" aria-modal="true" aria-label={label} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button type="button" className="absolute inset-0 bg-black/70 backdrop-blur-sm" aria-label="Cerrar" onClick={onClose} tabIndex={-1} />
          <motion.div
            className={`relative h-full w-full overflow-y-auto bg-ink-2 ${wide ? 'md:max-w-[1180px]' : 'md:max-w-[760px]'}`}
            initial={{ x: 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 40, opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <button ref={closeRef} type="button" onClick={onClose} className="fixed top-4 right-4 z-10 grid size-11 place-items-center bg-black/60 ring-1 ring-white/20 backdrop-blur md:absolute" aria-label="Cerrar">
              <X className="size-5" />
            </button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ---------- Video diferido ---------- */
export function LazyVideo({ src, poster, className = '', label }: { src: string; poster?: string; className?: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [load, setLoad] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setLoad(true), { rootMargin: '200px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  return (
    <video
      ref={ref}
      className={className}
      src={load ? src : undefined}
      poster={poster}
      muted
      playsInline
      loop
      autoPlay={!reduce}
      controls={reduce}
      preload="none"
      aria-label={label}
    />
  )
}

/* ---------- Enlace a WhatsApp (enlace real, sin ventanas emergentes) ---------- */
export function WaLink({ message, source, className = '', children, ...rest }: { message: string; source: string; className?: string; children: ReactNode; 'aria-label'?: string }) {
  return (
    <a href={waLink(message)} target="_blank" rel="noopener" className={className} onClick={() => track('click_whatsapp', { source })} {...rest}>
      {children}
    </a>
  )
}
