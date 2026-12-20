import { lazy, Suspense, useRef } from 'react'
import { Route, Routes } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { VisualQualityProvider, useVisualQuality } from './context/VisualQualityContext.jsx'
import { PortfolioDataProvider } from './context/PortfolioDataContext.jsx'
import { SoundProvider, useSound } from './context/SoundContext.jsx'
import { LiquidGlassFilterDefs } from './components/glass/LiquidGlassFilterDefs.jsx'
import { WebGLFallback } from './components/three/WebGLFallback.jsx'
import SideRays from './components/effects/SideRays.jsx'
import { SkipLink } from './components/layout/SkipLink.jsx'
import { FloatingNav } from './components/layout/FloatingNav.jsx'
import { Footer } from './components/layout/Footer.jsx'
import { HeroSection } from './components/sections/HeroSection.jsx'
import { AboutSection } from './components/sections/AboutSection.jsx'
import { SkillsSection } from './components/sections/SkillsSection.jsx'
import { ProjectsSection } from './components/sections/ProjectsSection.jsx'
import { ContactSection } from './components/sections/ContactSection.jsx'
import { GSAP_REVEAL } from './lib/motionTokens.js'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const SceneCanvas = lazy(() => import('./components/three/SceneCanvas.jsx'))
const CertificatesPage = lazy(() => import('./pages/CertificatesPage.jsx'))
const AdminPage = lazy(() => import('./pages/AdminPage.jsx'))

function PortfolioShell() {
  const containerRef = useRef(null)
  const { effectiveQuality, prefersReducedMotion } = useVisualQuality()
  const { sfx } = useSound()

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.to('[data-scroll-progress]', {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.25,
          },
        })

        const singles = gsap.utils.toArray('[data-reveal]')
        singles.forEach((el) => {
          gsap.from(el, {
            opacity: 0,
            y: 26,
            scale: 0.975,
            filter: 'blur(7px)',
            duration: 0.72,
            ease: 'expo.out',
            clearProps: 'transform,opacity,filter',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          })
        })

        const groups = gsap.utils.toArray('[data-reveal-group]')
        groups.forEach((group) => {
          const items = group.querySelectorAll('[data-reveal-item]')
          if (!items.length) return
          gsap.from(items, {
            opacity: 0,
            y: 24,
            scale: 0.97,
            duration: 0.62,
            stagger: GSAP_REVEAL.stagger,
            ease: 'expo.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: group,
              start: 'top 86%',
              once: true,
            },
          })
        })
      })

      return () => mm.revert()
    },
    { scope: containerRef }
  )

  return (
    <div
      ref={containerRef}
      onPointerDown={(e) => {
        if (!e.target.closest('a, button, input, select, textarea')) {
          sfx.pulse()
        }
      }}
      className="relative min-h-[100svh] bg-[#060608] text-[#faf8f5]"
    >
      <div
        aria-hidden="true"
        data-scroll-progress
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-[#fbbf24] via-[#f59e0b] to-[#faf8f5]"
      />
      <SkipLink />
      <LiquidGlassFilterDefs />

      {/* Single persistent WebGL optical backdrop (lazy loaded for fast LCP) */}
      <Suspense fallback={<WebGLFallback />}>
        <SceneCanvas />
      </Suspense>

      {/* Volumetric corner SideRays (skipped in Matte/Reduced mode) */}
      {effectiveQuality !== 'reduced' && (
        <div className="pointer-events-none fixed inset-0 z-[1]">
          <SideRays
            rayColor1="#FFC46B"
            rayColor2="#fb923c"
            blend={0.45}
            origin="top-right"
            speed={prefersReducedMotion ? 0 : 2.2}
            intensity={1.55}
            spread={2}
            density={5}
            sharpness={0.5}
            falloff={1.6}
            glow={0.95}
            dust={0.22}
            followMouse={!prefersReducedMotion}
            mouseInfluence={0.45}
            opacity={0.78}
            maxDevicePixelRatio={effectiveQuality === 'high' ? 2 : 1.25}
          />
        </div>
      )}

      <FloatingNav />

      <Routes>
        <Route
          path="/"
          element={
            <main id="main" className="relative z-10">
              <HeroSection />
              <AboutSection />
              <SkillsSection />
              <ProjectsSection />
              <ContactSection />
            </main>
          }
        />
        <Route
          path="/certificates"
          element={
            <Suspense fallback={<div className="min-h-[100svh]" />}>
              <CertificatesPage />
            </Suspense>
          }
        />
        <Route
          path="/admin"
          element={
            <Suspense fallback={<div className="min-h-[100svh]" />}>
              <AdminPage />
            </Suspense>
          }
        />
      </Routes>

      <Footer />
    </div>
  )
}

export default function App() {
  return (
    <VisualQualityProvider>
      <PortfolioDataProvider>
        <SoundProvider>
          <MotionConfig reducedMotion="user">
            <PortfolioShell />
          </MotionConfig>
        </SoundProvider>
      </PortfolioDataProvider>
    </VisualQualityProvider>
  )
}
