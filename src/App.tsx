import { lazy, Suspense, useEffect } from 'react'
import { MotionConfig } from 'motion/react'
import Header from './components/Header'
import Hero from './components/Hero'
import Services from './components/Services'
import { Footer, FloatingWhatsApp, MobileBar } from './components/Footer'
import { QuoteProvider } from './lib/quote'
import { useHashRoute } from './lib/route'
import { captureUtm } from './lib/core'

const load = {
  DesignStudio: () => import('./components/DesignStudio'),
  PpfSimulator: () => import('./components/PpfSimulator'),
  BeforeAfter: () => import('./components/BeforeAfter'),
  Gallery: () => import('./components/Gallery'),
  Experience: () => import('./components/Experience'),
  Trust: () => import('./components/Trust'),
  Quote: () => import('./components/Quote'),
  Contact: () => import('./components/Contact'),
  Privacy: () => import('./components/Privacy'),
}
const DesignStudio = lazy(load.DesignStudio)
const PpfSimulator = lazy(load.PpfSimulator)
const BeforeAfter = lazy(load.BeforeAfter)
const Gallery = lazy(load.Gallery)
const Experience = lazy(load.Experience)
const Trust = lazy(load.Trust)
const Quote = lazy(load.Quote)
const Contact = lazy(load.Contact)
const Privacy = lazy(load.Privacy)

/**
 * Dentro de una vista embebida (vista previa en Claude, iframes) los enlaces con
 * target="_blank" pueden bloquearse. Ahí se abren como enlace normal.
 */
function fixExternalLinksWhenFramed() {
  let framed = false
  try {
    framed = window.self !== window.top
  } catch {
    framed = true
  }
  if (!framed) return
  const onClick = (e: MouseEvent) => {
    const a = (e.target as HTMLElement | null)?.closest?.('a[target="_blank"]') as HTMLAnchorElement | null
    if (a && /^https?:/.test(a.href)) a.removeAttribute('target')
  }
  document.addEventListener('click', onClick, true)
  return () => document.removeEventListener('click', onClick, true)
}

/** Las secciones bajo el hero se cargan después del primer pintado. */
function preloadSections() {
  const run = () => Object.values(load).forEach((f) => f())
  if ('requestIdleCallback' in window) (window as Window & { requestIdleCallback: (cb: () => void) => void }).requestIdleCallback(run)
  else setTimeout(run, 1200)
}

export default function App() {
  const route = useHashRoute()
  useEffect(() => {
    captureUtm()
    preloadSections()
    return fixExternalLinksWhenFramed()
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <QuoteProvider>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-fg focus:px-4 focus:py-2 focus:text-ink">
          Saltar al contenido
        </a>
        <Header />
        <main id="main">
          <Hero />
          <Services route={route} />
          <Suspense fallback={<div className="min-h-screen" />}>
          <DesignStudio />
          <PpfSimulator />
          <BeforeAfter />
          <Gallery route={route} />
          <Experience />
          <Trust />
          <Quote />
          <Contact />
          </Suspense>
        </main>
        <Footer />
        <MobileBar />
        <FloatingWhatsApp />
        <Suspense fallback={null}>
          <Privacy open={route[0] === 'aviso-de-privacidad'} />
        </Suspense>
      </QuoteProvider>
    </MotionConfig>
  )
}
