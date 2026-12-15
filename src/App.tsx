import { lazy, Suspense, useEffect } from 'react'
import { MotionConfig } from 'motion/react'
import Header from './components/Header'
import Hero from './components/Hero'
import { Footer, FloatingWhatsApp, MobileBar } from './components/Footer'
import { QuoteProvider } from './lib/quote'
import { useHashRoute } from './lib/route'
import { captureUtm } from './lib/core'

const load = {
  DesignStudio: () => import('./components/DesignStudio'),
  Menu: () => import('./components/Menu'),
  Services: () => import('./components/Services'),
  Gallery: () => import('./components/Gallery'),
  Trust: () => import('./components/Trust'),
  Quote: () => import('./components/Quote'),
  Contact: () => import('./components/Contact'),
  Privacy: () => import('./components/Privacy'),
}
const DesignStudio = lazy(load.DesignStudio)
const Menu = lazy(load.Menu)
const FeaturedProjects = lazy(() => load.Gallery().then((m) => ({ default: m.FeaturedProjects })))
const SectionSheet = lazy(() => load.Menu().then((m) => ({ default: m.SectionSheet })))
const ServiceSheet = lazy(() => load.Services().then((m) => ({ default: m.ServiceSheet })))
const ProjectSheet = lazy(() => load.Gallery().then((m) => ({ default: m.ProjectSheet })))
const Closing = lazy(() => load.Contact().then((m) => ({ default: m.Closing })))
const Trust = lazy(load.Trust)
const Quote = lazy(load.Quote)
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
          <Suspense fallback={<div className="min-h-screen" />}>
            <DesignStudio />
            <FeaturedProjects />
            <Trust />
            <Menu />
            <Quote />
            <Closing />
          </Suspense>
        </main>
        <Footer />
        <MobileBar />
        <FloatingWhatsApp />
        <Suspense fallback={null}>
          <SectionSheet route={route} />
          <ServiceSheet route={route} />
          <ProjectSheet route={route} />
          <Privacy open={route[0] === 'aviso-de-privacidad'} />
        </Suspense>
      </QuoteProvider>
    </MotionConfig>
  )
}
