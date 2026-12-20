import { Component, useCallback, useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { GlassEnvironment } from './GlassEnvironment.jsx'
import { CausticBackdrop } from './CausticBackdrop.jsx'
import { HeroGlassSculpture } from './HeroGlassSculpture.jsx'
import { WebGLFallback } from './WebGLFallback.jsx'
import { useVisualQuality } from '../../context/VisualQualityContext.jsx'

class CanvasErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch() {
    this.props.onError?.()
  }

  render() {
    if (this.state.hasError) return this.props.fallback
    return this.props.children
  }
}

export default function SceneCanvas() {
  const {
    effectiveQuality,
    prefersReducedMotion,
    isTabVisible,
    setContextLost,
    scrollProgressRef,
    pointerNdcRef,
  } = useVisualQuality()
  const [canvasEl, setCanvasEl] = useState(null)

  const handleContextLost = useCallback(
    (event) => {
      event.preventDefault()
      setContextLost(true)
    },
    [setContextLost]
  )

  useEffect(() => {
    if (!canvasEl) return undefined
    canvasEl.addEventListener('webglcontextlost', handleContextLost, false)
    return () => {
      canvasEl.removeEventListener('webglcontextlost', handleContextLost, false)
    }
  }, [canvasEl, handleContextLost])

  if (effectiveQuality === 'reduced') {
    return <WebGLFallback />
  }

  const animate = !prefersReducedMotion && isTabVisible
  const dpr = effectiveQuality === 'high' ? [1, 1.75] : [1, 1.25]

  return (
    <CanvasErrorBoundary fallback={<WebGLFallback />} onError={() => setContextLost(true)}>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#020204]"
      >
        <Canvas
          shadows
          dpr={dpr}
          camera={{ position: [0, 0.05, 7.6], fov: 36, near: 0.1, far: 30 }}
          frameloop={animate ? 'always' : 'demand'}
          gl={{
            antialias: effectiveQuality === 'high',
            alpha: false,
            powerPreference: 'high-performance',
            toneMappingExposure: 1.05,
          }}
          onCreated={({ gl }) => {
            setCanvasEl(gl.domElement)
          }}
        >
          <color attach="background" args={['#060608']} />
          <ambientLight intensity={0.28} color="#e7e5e4" />
          {/* Primary key light aligned with top-right SideRays */}
          <directionalLight
            castShadow
            position={[5.5, 6.8, 3.8]}
            intensity={3.1}
            color="#fef3c7"
            shadow-mapSize-width={effectiveQuality === 'high' ? 1024 : 512}
            shadow-mapSize-height={effectiveQuality === 'high' ? 1024 : 512}
            shadow-camera-near={1}
            shadow-camera-far={20}
            shadow-camera-left={-4}
            shadow-camera-right={4}
            shadow-camera-top={4}
            shadow-camera-bottom={-4}
            shadow-bias={-0.0005}
          />
          <pointLight position={[4.5, 4.2, 2.5]} intensity={14} color="#f59e0b" distance={16} />
          <pointLight position={[-5, 1.5, -2]} intensity={3.2} color="#d97706" distance={14} />

          <GlassEnvironment resolution={effectiveQuality === 'high' ? 256 : 128} />
          <CausticBackdrop
            scrollProgressRef={scrollProgressRef}
            pointerNdcRef={pointerNdcRef}
            animate={animate}
          />
          <HeroGlassSculpture
            quality={effectiveQuality}
            animate={animate}
            scrollProgressRef={scrollProgressRef}
            pointerNdcRef={pointerNdcRef}
          />
        </Canvas>
        {/* Studio edge vignette */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,transparent_22%,rgba(2,2,4,0.78)_88%)]" />
      </div>
    </CanvasErrorBoundary>
  )
}
