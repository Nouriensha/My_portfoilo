import { Environment, Lightformer } from '@react-three/drei'

/**
 * Studio spotlight Lightformer rig: crisp cool-white top key, electric visor-blue rim, dark slate bounce.
 */
export function GlassEnvironment({ resolution = 256 }) {
  return (
    <Environment resolution={resolution} frames={1}>
      <Lightformer
        form="rect"
        intensity={5.2}
        color="#fef3c7"
        position={[6, 6, 3.5]}
        scale={[10, 4, 1]}
        target={[0, 0, 0]}
      />
      <Lightformer
        form="rect"
        intensity={4.6}
        color="#f59e0b"
        position={[6.5, 2.5, 1]}
        scale={[5, 8, 1]}
        target={[0, 0, 0]}
      />
      <Lightformer
        form="rect"
        intensity={1.2}
        color="#1c1917"
        position={[-6, 1.5, -2]}
        scale={[5, 8, 1]}
        target={[0, 0, 0]}
      />
      <Lightformer
        form="rect"
        intensity={0.45}
        color="#1c1917"
        position={[0, -6, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[20, 20, 1]}
      />
    </Environment>
  )
}
