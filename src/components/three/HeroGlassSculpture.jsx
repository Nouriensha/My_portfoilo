import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { MeshTransmissionMaterial, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'

const TRANSMISSION_BG = new THREE.Color('#05070b')

/**
 * Helper to create a tapered, anatomically contoured LatheGeometry limb segment.
 */
function createContouredLimb(profilePoints, segments = 28) {
  const pts = profilePoints.map(([r, y]) => new THREE.Vector2(r, y))
  const geo = new THREE.LatheGeometry(pts, segments)
  geo.computeVertexNormals()
  return geo
}

/**
 * Helper to create a beveled angular armor plate via ExtrudeGeometry.
 */
function createBeveledPlate(points, depth = 0.1, bevel = 0.025) {
  const shape = new THREE.Shape()
  points.forEach(([x, y], i) => {
    if (i === 0) shape.moveTo(x, y)
    else shape.lineTo(x, y)
  })
  shape.closePath()
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel,
  })
  geo.center()
  geo.computeVertexNormals()
  return geo
}

/**
 * Realistic full-body metallic humanoid robot (Boston Dynamics / Tesla Optimus / Unitree-inspired):
 * - Contoured LatheGeometry limbs (tapered thighs, calves, biceps, forearms)
 * - Beveled angular chest plates, shoulder pauldrons & knee shields
 * - Exposed hydraulic pistons, collarbone cables & articulated 5-finger hands
 * - Optical liquid-glass visor + glowing electric-blue neon halo
 */
export function HeroGlassSculpture({
  quality = 'high',
  animate = true,
  scrollProgressRef,
  pointerNdcRef,
}) {
  const rootRef = useRef(null)
  const headRef = useRef(null)
  const chestRef = useRef(null)
  const haloRef = useRef(null)
  const { size } = useThree()

  const isCompact = size.width < 840
  const isHigh = quality === 'high'
  const samples = isHigh ? 5 : 3
  const resolution = isHigh ? 512 : 256

  // Sculpted procedural geometries (memoized once)
  const geos = useMemo(() => {
    const thigh = createContouredLimb([
      [0.08, -0.34],
      [0.105, -0.22],
      [0.132, 0.0],
      [0.138, 0.2],
      [0.115, 0.34],
    ])

    const shin = createContouredLimb([
      [0.058, -0.36],
      [0.072, -0.2],
      [0.108, 0.06],
      [0.102, 0.24],
      [0.085, 0.35],
    ])

    const upperArm = createContouredLimb([
      [0.064, -0.22],
      [0.082, -0.08],
      [0.094, 0.08],
      [0.088, 0.22],
    ])

    const forearm = createContouredLimb([
      [0.048, -0.23],
      [0.064, -0.08],
      [0.082, 0.12],
      [0.072, 0.23],
    ])

    // Angled V-tapered pectoral armor plate (mirrored for L/R)
    const pecPlate = createBeveledPlate(
      [
        [0.02, -0.18],
        [0.34, -0.12],
        [0.42, 0.14],
        [0.24, 0.24],
        [0.03, 0.16],
      ],
      0.16,
      0.028
    )

    // Angular shoulder pauldron armor
    const pauldron = createBeveledPlate(
      [
        [-0.14, -0.12],
        [0.14, -0.12],
        [0.18, 0.06],
        [0.04, 0.16],
        [-0.14, 0.1],
      ],
      0.18,
      0.025
    )

    // Knee patella shield
    const kneeShield = createBeveledPlate(
      [
        [-0.075, -0.09],
        [0.075, -0.09],
        [0.095, 0.02],
        [0.0, 0.11],
        [-0.095, 0.02],
      ],
      0.06,
      0.018
    )

    // Curved collarbone hydraulic conduit
    const collarCurveL = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.14, 0.56, 0.08),
      new THREE.Vector3(-0.32, 0.58, 0.12),
      new THREE.Vector3(-0.5, 0.48, 0.02),
    ])
    const collarCurveR = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.14, 0.56, 0.08),
      new THREE.Vector3(0.32, 0.58, 0.12),
      new THREE.Vector3(0.5, 0.48, 0.02),
    ])
    const collarTubeL = new THREE.TubeGeometry(collarCurveL, 20, 0.022, 10, false)
    const collarTubeR = new THREE.TubeGeometry(collarCurveR, 20, 0.022, 10, false)

    return {
      thigh,
      shin,
      upperArm,
      forearm,
      pecPlate,
      pauldron,
      kneeShield,
      collarTubeL,
      collarTubeR,
    }
  }, [])

  useFrame((state) => {
    const elapsed = state.clock.elapsedTime
    const root = rootRef.current
    const head = headRef.current
    const chest = chestRef.current
    const halo = haloRef.current
    if (!root) return

    const s = scrollProgressRef?.current ?? 0
    const px = pointerNdcRef?.current?.x ?? 0
    const py = pointerNdcRef?.current?.y ?? 0

    const targetY = THREE.MathUtils.lerp(isCompact ? -0.35 : -0.45, -1.35, Math.min(1, s * 1.4))
    const targetZ = THREE.MathUtils.lerp(isCompact ? -1.4 : -0.35, -3.0, Math.min(1, s * 1.3))
    const baseScale = isCompact
      ? THREE.MathUtils.lerp(0.76, 0.58, s)
      : THREE.MathUtils.lerp(0.95, 0.72, Math.min(1, s * 1.2))

    const lerpRate = animate ? 0.07 : 1
    root.position.y = THREE.MathUtils.lerp(root.position.y, targetY, lerpRate)
    root.position.z = THREE.MathUtils.lerp(root.position.z, targetZ, lerpRate)
    root.scale.setScalar(THREE.MathUtils.lerp(root.scale.x, baseScale, lerpRate))

    if (animate) {
      root.rotation.y = THREE.MathUtils.lerp(
        root.rotation.y,
        px * 0.14 + Math.sin(elapsed * 0.45) * 0.04 + s * 0.38,
        0.05
      )
      if (head) {
        head.rotation.y = THREE.MathUtils.lerp(head.rotation.y, px * 0.36, 0.08)
        head.rotation.x = THREE.MathUtils.lerp(head.rotation.x, -py * 0.22, 0.08)
      }
      if (chest) {
        chest.position.y = 0.62 + Math.sin(elapsed * 1.6) * 0.01
      }
      if (halo) {
        halo.emissiveIntensity = 2.6 + Math.sin(elapsed * 2.2) * 0.35
      }
    } else if (head) {
      head.rotation.set(0, 0, 0)
    }
  })

  const steelArmor = {
    color: '#b8c4d4',
    metalness: 0.94,
    roughness: 0.2,
    clearcoat: 0.35,
    clearcoatRoughness: 0.14,
    envMapIntensity: 1.5,
  }

  const titanium = {
    color: '#26303f',
    metalness: 0.92,
    roughness: 0.28,
    envMapIntensity: 1.35,
  }

  const darkJoint = {
    color: '#0f141c',
    metalness: 0.86,
    roughness: 0.36,
    envMapIntensity: 1.2,
  }

  const chromeTrim = {
    color: '#e2e8f0',
    metalness: 0.98,
    roughness: 0.1,
    envMapIntensity: 1.65,
  }

  return (
    <group
      ref={rootRef}
      position={[0, isCompact ? -0.35 : -0.45, isCompact ? -1.4 : -0.35]}
    >
      {/* ================= SCULPTED HEAD & VISOR ================= */}
      <group ref={headRef} position={[0, 1.88, 0.02]}>
        {/* Outer brushed-steel helmet cranium */}
        <mesh castShadow receiveShadow position={[0, 0.04, -0.04]} scale={[0.29, 0.36, 0.32]}>
          <sphereGeometry args={[1, 40, 40]} />
          <meshPhysicalMaterial {...steelArmor} />
        </mesh>

        {/* Sculpted Jaw / Chin Guard */}
        <RoundedBox castShadow receiveShadow args={[0.32, 0.16, 0.28]} radius={0.07} smoothness={3} position={[0, -0.22, 0.03]}>
          <meshStandardMaterial {...titanium} />
        </RoundedBox>

        {/* Optical Liquid-Glass Faceplate */}
        <mesh position={[0, -0.01, 0.08]} scale={[0.255, 0.32, 0.24]}>
          <sphereGeometry args={[1, 48, 48]} />
          <MeshTransmissionMaterial
            transmission={0.95}
            thickness={0.75}
            roughness={0.04}
            ior={1.5}
            chromaticAberration={0.04}
            clearcoat={1}
            color="#fef3c7"
            background={TRANSMISSION_BG}
            samples={samples}
            resolution={resolution}
          />
        </mesh>

        {/* Glowing Solar-Amber Neon Visor Halo */}
        <mesh position={[0, 0.0, 0.22]} scale={[0.88, 1.12, 1]}>
          <torusGeometry args={[0.23, 0.024, 24, 72]} />
          <meshStandardMaterial
            ref={haloRef}
            color="#fde68a"
            emissive="#f59e0b"
            emissiveIntensity={2.7}
            toneMapped={false}
          />
        </mesh>

        {/* Temple Sensor Pods + Chrome Rings */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.28, 0.01, -0.02]} rotation={[0, 0, Math.PI / 2]}>
            <mesh>
              <cylinderGeometry args={[0.072, 0.072, 0.06, 24]} />
              <meshStandardMaterial {...darkJoint} />
            </mesh>
            <mesh position={[0, side * 0.032, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.055, 0.012, 12, 24]} />
              <meshStandardMaterial {...chromeTrim} />
            </mesh>
          </group>
        ))}

        <pointLight position={[0, -0.12, 0.45]} intensity={3.8} color="#fbbf24" distance={3.0} />
      </group>

      {/* ================= NECK & HYDRAULICS ================= */}
      <group position={[0, 1.38, 0]}>
        <mesh>
          <cylinderGeometry args={[0.08, 0.105, 0.3, 24]} />
          <meshStandardMaterial {...darkJoint} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.085, 0, 0.04]} rotation={[0.08, 0, side * -0.12]}>
            <cylinderGeometry args={[0.018, 0.018, 0.26, 12]} />
            <meshStandardMaterial {...chromeTrim} />
          </mesh>
        ))}
        <mesh position={[0, -0.11, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.165, 0.03, 16, 36]} />
          <meshStandardMaterial {...chromeTrim} />
        </mesh>
      </group>

      {/* ================= ANATOMICAL TORSO, PECTORAL PLATES & SPINE ================= */}
      <group ref={chestRef} position={[0, 0.62, 0]}>
        {/* Dark Gunmetal Inner Chassis Core */}
        <RoundedBox castShadow receiveShadow args={[0.74, 0.88, 0.38]} radius={0.14} smoothness={4} position={[0, 0.18, -0.02]}>
          <meshStandardMaterial {...darkJoint} />
        </RoundedBox>

        {/* Left & Right Angled Beveled Steel Pectoral Armor Plates */}
        <mesh
          castShadow
          receiveShadow
          geometry={geos.pecPlate}
          position={[-0.21, 0.3, 0.14]}
          rotation={[0.08, -0.16, 0.04]}
        >
          <meshPhysicalMaterial {...steelArmor} />
        </mesh>
        <mesh
          castShadow
          receiveShadow
          geometry={geos.pecPlate}
          position={[0.21, 0.3, 0.14]}
          scale={[-1, 1, 1]}
          rotation={[0.08, 0.16, -0.04]}
        >
          <meshPhysicalMaterial {...steelArmor} />
        </mesh>

        {/* Rear Scapula Armor */}
        <RoundedBox args={[0.72, 0.56, 0.16]} radius={0.08} smoothness={3} position={[0, 0.32, -0.18]}>
          <meshPhysicalMaterial {...steelArmor} />
        </RoundedBox>

        {/* Glowing Amber Core Strip inside Sternum Channel */}
        <mesh position={[0, 0.36, 0.21]}>
          <boxGeometry args={[0.035, 0.18, 0.025]} />
          <meshStandardMaterial color="#fde68a" emissive="#f59e0b" emissiveIntensity={2.4} toneMapped={false} />
        </mesh>

        {/* Curved Collarbone Hydraulic Conduits */}
        <mesh geometry={geos.collarTubeL}>
          <meshStandardMaterial {...chromeTrim} />
        </mesh>
        <mesh geometry={geos.collarTubeR}>
          <meshStandardMaterial {...chromeTrim} />
        </mesh>

        {/* Segmented Mechanical Spine + Dual Abdomen Pistons */}
        {[-0.3, -0.42, -0.54, -0.66].map((yPos, idx) => (
          <RoundedBox
            key={idx}
            args={[0.42 - idx * 0.025, 0.075, 0.3 - idx * 0.015]}
            radius={0.03}
            smoothness={2}
            position={[0, yPos, -0.01]}
          >
            <meshStandardMaterial {...titanium} />
          </RoundedBox>
        ))}
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.2, -0.48, 0.08]} rotation={[0, 0, side * 0.08]}>
            <cylinderGeometry args={[0.024, 0.02, 0.42, 12]} />
            <meshStandardMaterial {...chromeTrim} />
          </mesh>
        ))}

        {/* ================= ARMS & ARTICULATED HANDS ================= */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.54, 0.48, 0]} rotation={[0, 0, side * -0.11]}>
            {/* Shoulder Servo Sphere + Chrome Ring */}
            <mesh>
              <sphereGeometry args={[0.145, 28, 28]} />
              <meshStandardMaterial {...darkJoint} />
            </mesh>
            <mesh rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.148, 0.016, 14, 32]} />
              <meshStandardMaterial {...chromeTrim} />
            </mesh>

            {/* Angular Shoulder Pauldron */}
            <mesh
              castShadow
              receiveShadow
              geometry={geos.pauldron}
              position={[side * 0.08, 0.04, 0]}
              rotation={[0, side * 0.2, side * -0.22]}
            >
              <meshPhysicalMaterial {...steelArmor} />
            </mesh>

            {/* Contoured Lathe Bicep */}
            <mesh castShadow receiveShadow geometry={geos.upperArm} position={[side * 0.04, -0.32, 0]}>
              <meshPhysicalMaterial {...steelArmor} />
            </mesh>

            {/* Mechanical Elbow Rotary Discs */}
            <mesh castShadow position={[side * 0.04, -0.57, 0.01]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.072, 0.072, 0.14, 24]} />
              <meshStandardMaterial {...chromeTrim} />
            </mesh>

            {/* Contoured Lathe Forearm */}
            <mesh
              castShadow
              receiveShadow
              geometry={geos.forearm}
              position={[side * 0.04, -0.84, 0.07]}
              rotation={[-0.24, 0, 0]}
            >
              <meshPhysicalMaterial {...steelArmor} />
            </mesh>

            {/* Articulated Wrist, Palm & Curled Mechanical Fingers */}
            <group position={[side * 0.03, -1.11, 0.14]} rotation={[-0.22, side * -0.15, side * 0.06]}>
              <mesh>
                <sphereGeometry args={[0.048, 16, 16]} />
                <meshStandardMaterial {...chromeTrim} />
              </mesh>
              <RoundedBox args={[0.075, 0.11, 0.095]} radius={0.025} smoothness={2} position={[0, -0.08, 0]}>
                <meshStandardMaterial {...titanium} />
              </RoundedBox>
              {/* 4 Articulated Fingers */}
              {[-0.03, -0.01, 0.01, 0.03].map((zOff, fIdx) => (
                <group key={fIdx} position={[0, -0.145, zOff]} rotation={[0, 0, side * -0.28]}>
                  <RoundedBox args={[0.022, 0.07, 0.018]} radius={0.008} smoothness={2} position={[0, -0.03, 0]}>
                    <meshStandardMaterial {...darkJoint} />
                  </RoundedBox>
                </group>
              ))}
              {/* Opposable Thumb */}
              <RoundedBox
                args={[0.022, 0.06, 0.022]}
                radius={0.008}
                smoothness={2}
                position={[side * -0.035, -0.1, 0.05]}
                rotation={[0.45, 0, side * 0.3]}
              >
                <meshStandardMaterial {...darkJoint} />
              </RoundedBox>
            </group>
          </group>
        ))}
      </group>

      {/* ================= PELVIS & HIP CHASSIS ================= */}
      <group position={[0, -0.16, 0]}>
        <RoundedBox args={[0.56, 0.24, 0.34]} radius={0.1} smoothness={4}>
          <meshPhysicalMaterial {...steelArmor} />
        </RoundedBox>
        <RoundedBox args={[0.24, 0.25, 0.36]} radius={0.07} smoothness={3} position={[0, -0.04, 0]}>
          <meshStandardMaterial {...darkJoint} />
        </RoundedBox>
      </group>

      {/* ================= REALISTIC CONTOURED LEGS & BOOTS ================= */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.23, -0.28, 0]} rotation={[0, 0, side * 0.025]}>
          {/* Hip Servo Sphere + Chrome Collar */}
          <mesh>
            <sphereGeometry args={[0.125, 24, 24]} />
            <meshStandardMaterial {...chromeTrim} />
          </mesh>

          {/* Contoured Lathe Thigh Armor + Inner Hydraulic Strut */}
          <mesh castShadow receiveShadow geometry={geos.thigh} position={[0, -0.39, 0.01]}>
            <meshPhysicalMaterial {...steelArmor} />
          </mesh>
          <mesh castShadow position={[side * -0.05, -0.39, -0.05]}>
            <cylinderGeometry args={[0.035, 0.03, 0.62, 16]} />
            <meshStandardMaterial {...darkJoint} />
          </mesh>

          {/* Mechanical Knee Assembly + Beveled Patella Shield */}
          <group position={[0, -0.78, 0.02]}>
            <mesh castShadow rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.088, 0.088, 0.19, 24]} />
              <meshStandardMaterial {...chromeTrim} />
            </mesh>
            <mesh castShadow receiveShadow geometry={geos.kneeShield} position={[0, 0.01, 0.11]}>
              <meshPhysicalMaterial {...titanium} />
            </mesh>
          </group>

          {/* Contoured Lathe Shin & Calf + Rear Dual Dampers */}
          <group position={[0, -1.2, 0]}>
            <mesh castShadow receiveShadow geometry={geos.shin} position={[0, 0, 0.02]}>
              <meshPhysicalMaterial {...steelArmor} />
            </mesh>
            <mesh castShadow position={[0, 0.02, -0.095]} rotation={[0.09, 0, 0]}>
              <cylinderGeometry args={[0.032, 0.024, 0.64, 16]} />
              <meshStandardMaterial {...chromeTrim} />
            </mesh>
          </group>

          {/* Multi-Part Ankle & Sculpted Robotic Boot */}
          <group position={[0, -1.62, 0.04]}>
            <mesh castShadow rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.068, 0.068, 0.15, 20]} />
              <meshStandardMaterial {...chromeTrim} />
            </mesh>
            {/* Steel Heel Counter */}
            <RoundedBox castShadow receiveShadow args={[0.15, 0.1, 0.14]} radius={0.035} smoothness={3} position={[0, -0.06, -0.02]}>
              <meshPhysicalMaterial {...steelArmor} />
            </RoundedBox>
            {/* Angled Midfoot Armor Bridge */}
            <RoundedBox
              castShadow
              receiveShadow
              args={[0.155, 0.085, 0.22]}
              radius={0.035}
              smoothness={3}
              position={[0, -0.075, 0.1]}
              rotation={[0.18, 0, 0]}
            >
              <meshPhysicalMaterial {...steelArmor} />
            </RoundedBox>
            {/* Grounded Dark Titanium Sole */}
            <RoundedBox castShadow receiveShadow args={[0.17, 0.045, 0.36]} radius={0.02} smoothness={2} position={[0, -0.125, 0.06]}>
              <meshStandardMaterial {...darkJoint} />
            </RoundedBox>
          </group>
        </group>
      ))}

      {/* Real Shadow-Catcher Floor */}
      <mesh receiveShadow position={[0, -2.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10, 10]} />
        <shadowMaterial transparent opacity={0.72} color="#010204" />
      </mesh>
    </group>
  )
}
