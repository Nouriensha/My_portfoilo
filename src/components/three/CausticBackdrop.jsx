import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uPointer;
  varying vec2 vUv;

  void main() {
    vec2 uv = vUv - 0.5;
    float t = uTime * 0.25;

    // Studio spotlight centered behind the 3D subject, shifting subtly with pointer & scroll
    vec2 spotCenter = vec2(0.02, 0.06 - uScroll * 0.14) + uPointer * 0.025;
    float d = length((uv - spotCenter) * vec2(1.05, 1.25));

    // Pitch-black outer studio void -> warm obsidian spotlight core
    vec3 voidCol = vec3(0.012, 0.011, 0.014);
    vec3 slateCol = vec3(0.085, 0.078, 0.072);
    vec3 visorGlow = vec3(0.68, 0.42, 0.08);

    float spot = exp(-d * d * 4.2);
    float halo = exp(-length((uv - vec2(0.0, 0.18 - uScroll * 0.18)) * vec2(1.5, 1.6)) * 3.8);

    vec3 col = mix(voidCol, slateCol, spot);
    col += visorGlow * halo * (0.24 + 0.05 * sin(t));

    // Subtle film-grade vignette
    float vig = 1.0 - smoothstep(0.45, 0.92, length(uv));
    col *= mix(0.65, 1.0, vig);

    gl_FragColor = vec4(col, 1.0);
  }
`

export function CausticBackdrop({ scrollProgressRef, pointerNdcRef, animate = true }) {
  const materialRef = useRef(null)
  const { viewport } = useThree()

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
    }),
    []
  )

  useFrame((_, delta) => {
    const mat = materialRef.current
    if (!mat) return
    if (animate) {
      mat.uniforms.uTime.value += Math.min(delta, 0.05)
    }
    const targetScroll = scrollProgressRef?.current ?? 0
    mat.uniforms.uScroll.value = THREE.MathUtils.lerp(
      mat.uniforms.uScroll.value,
      targetScroll,
      animate ? 0.08 : 1
    )
    const px = pointerNdcRef?.current?.x ?? 0
    const py = pointerNdcRef?.current?.y ?? 0
    mat.uniforms.uPointer.value.x = THREE.MathUtils.lerp(mat.uniforms.uPointer.value.x, px, 0.06)
    mat.uniforms.uPointer.value.y = THREE.MathUtils.lerp(mat.uniforms.uPointer.value.y, py, 0.06)
  })

  return (
    <mesh position={[0, 0, -5.5]} scale={[viewport.width * 2.4, viewport.height * 2.4, 1]}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        uniforms={uniforms}
        depthWrite={false}
      />
    </mesh>
  )
}
