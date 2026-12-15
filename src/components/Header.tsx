import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Menu, X } from 'lucide-react'
import { track } from '../lib/core'
import { goTo, navigate, routeHref } from '../lib/route'
import { site } from '../config/site'
import { InstagramIcon, FacebookIcon, WhatsAppIcon } from './ui'
import { waLink } from '../lib/core'

/** `section`: abre la pantalla de esa sección; si no, baja a esa parte de la portada. */
const links = [
  { id: 'simulador', label: 'Simulador de wrap', section: true },
  { id: 'servicios', label: 'Servicios', section: true },
  { id: 'proyectos', label: 'Proyectos', section: true },
  { id: 'proceso', label: 'Cómo trabajamos', section: true },
  { id: 'contacto', label: 'Visítanos', section: true },
]

export default function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
  }, [open])

  const go = (id: string, section = false) => {
    setOpen(false)
    setTimeout(() => (section ? navigate(routeHref.section(id)) : goTo(id)), open ? 250 : 0)
  }

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled || open ? 'bg-ink/80 shadow-[0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md' : 'bg-gradient-to-b from-black/60 to-transparent'}`}
      >
        <div className="container-x flex h-16 items-center justify-between px-5 sm:px-8 md:h-[72px] lg:px-14">
          <a href="#inicio" onClick={(e) => { e.preventDefault(); go('inicio') }} className="relative z-10 block" aria-label="VANTORE CAR STUDIO, inicio">
            <img src="img/logo.webp" alt="VANTORE Luxury Automotive Studio" width={640} height={192} className="h-9 w-auto md:h-10" />
          </a>
          <nav className="hidden items-center gap-8 lg:flex" aria-label="Principal">
            {links.map((l) => (
              <a key={l.id} href={l.section ? routeHref.section(l.id) : `#${l.id}`} onClick={(e) => { e.preventDefault(); go(l.id, l.section) }} className="text-[14px] tracking-wide text-fg/80 transition hover:text-fg">
                {l.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => { track('start_quote', { source: 'header' }); go('cotizar') }} className="btn btn-primary hidden min-h-10 px-5 text-[14px] sm:inline-flex">
              Cotizar
            </button>
            <button type="button" onClick={() => setOpen((v) => !v)} className="grid size-11 place-items-center lg:hidden" aria-expanded={open} aria-controls="menu-movil" aria-label={open ? 'Cerrar menú' : 'Abrir menú'}>
              {open ? <X className="size-6" /> : <Menu className="size-6" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div id="menu-movil" className="fixed inset-0 z-40 flex flex-col bg-ink px-6 pt-24 pb-8 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <nav className="flex flex-col" aria-label="Menú móvil">
              {links.map((l, i) => (
                <motion.a
                  key={l.id}
                  href={l.section ? routeHref.section(l.id) : `#${l.id}`}
                  onClick={(e) => { e.preventDefault(); go(l.id, l.section) }}
                  className="flex items-baseline gap-4 border-b border-white/10 py-5 font-display text-[32px] leading-none font-medium"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 * i + 0.1, duration: 0.5 }}
                >
                  <span className="font-sans text-xs text-mute">0{i + 1}</span>
                  {l.label}
                </motion.a>
              ))}
            </nav>
            <div className="mt-auto flex flex-col gap-3">
              <button type="button" onClick={() => { track('start_quote', { source: 'menu' }); go('cotizar') }} className="btn btn-primary w-full">
                Cotiza tu proyecto
              </button>
              <a href={waLink('Hola VANTORE, me gustaría recibir información.')} target="_blank" rel="noopener" onClick={() => track('click_whatsapp', { source: 'menu' })} className="btn btn-ghost w-full">
                <WhatsAppIcon /> WhatsApp
              </a>
              <div className="mt-4 flex justify-center gap-6 text-mute">
                <a href={site.social.instagram} target="_blank" rel="noopener" aria-label="Instagram" onClick={() => track('click_instagram', { source: 'menu' })}>
                  <InstagramIcon className="size-6" />
                </a>
                <a href={site.social.facebook} target="_blank" rel="noopener" aria-label="Facebook">
                  <FacebookIcon className="size-6" />
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
