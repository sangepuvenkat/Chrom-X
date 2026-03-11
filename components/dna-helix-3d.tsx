"use client"

import { Canvas, useFrame } from "@react-three/fiber"
import { OrbitControls, Environment, Float } from "@react-three/drei"
import { useRef, useMemo } from "react"
import * as THREE from "three"

interface NucleotideProps {
  position: [number, number, number]
  color: string
  scale?: number
}

function Nucleotide({ position, color, scale = 1 }: NucleotideProps) {
  const meshRef = useRef<THREE.Mesh>(null)

  return (
    <mesh ref={meshRef} position={position} scale={scale}>
      <sphereGeometry args={[0.15, 32, 32]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} metalness={0.3} roughness={0.4} />
    </mesh>
  )
}

interface BasePairProps {
  y: number
  angle: number
  leftBase: string
  rightBase: string
  isMutation?: boolean
}

const baseColors: Record<string, string> = {
  A: "#22d3a0",
  T: "#a855f7",
  G: "#eab308",
  C: "#3b82f6",
}

function BasePair({ y, angle, leftBase, rightBase, isMutation }: BasePairProps) {
  const radius = 1
  const x1 = Math.cos(angle) * radius
  const z1 = Math.sin(angle) * radius
  const x2 = Math.cos(angle + Math.PI) * radius
  const z2 = Math.sin(angle + Math.PI) * radius

  const leftColor = isMutation ? "#ef4444" : baseColors[leftBase] || "#22d3a0"
  const rightColor = isMutation ? "#ef4444" : baseColors[rightBase] || "#a855f7"

  return (
    <group>
      <Nucleotide position={[x1, y, z1]} color={leftColor} />
      <Nucleotide position={[x2, y, z2]} color={rightColor} />
      <mesh position={[0, y, 0]} rotation={[0, angle, Math.PI / 2]}>
        <cylinderGeometry args={[0.03, 0.03, radius * 2, 8]} />
        <meshStandardMaterial
          color={isMutation ? "#ef4444" : "#334155"}
          emissive={isMutation ? "#ef4444" : "#334155"}
          emissiveIntensity={isMutation ? 0.5 : 0.1}
          transparent
          opacity={0.6}
        />
      </mesh>
    </group>
  )
}

interface DNAHelixProps {
  sequence?: string
  mutations?: number[]
  rotationSpeed?: number
}

function DNAHelix({ sequence = "ATCGATCGATCG", mutations = [], rotationSpeed = 0.3 }: DNAHelixProps) {
  const groupRef = useRef<THREE.Group>(null)
  const pairsCount = Math.min(sequence.length, 30)
  const helixPitch = 0.5
  const twistPerPair = (2 * Math.PI) / 10

  const complementBase: Record<string, string> = {
    A: "T",
    T: "A",
    G: "C",
    C: "G",
  }

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * rotationSpeed
    }
  })

  const basePairs = useMemo(() => {
    const pairs = []
    for (let i = 0; i < pairsCount; i++) {
      const y = (i - pairsCount / 2) * helixPitch
      const angle = i * twistPerPair
      const leftBase = sequence[i] || "A"
      const rightBase = complementBase[leftBase] || "T"
      const isMutation = mutations.includes(i)
      pairs.push(
        <BasePair key={i} y={y} angle={angle} leftBase={leftBase} rightBase={rightBase} isMutation={isMutation} />,
      )
    }
    return pairs
  }, [pairsCount, sequence, mutations])

  // Backbone strands
  const backbonePoints1 = useMemo(() => {
    const points = []
    for (let i = 0; i < pairsCount; i++) {
      const y = (i - pairsCount / 2) * helixPitch
      const angle = i * twistPerPair
      const x = Math.cos(angle) * 1
      const z = Math.sin(angle) * 1
      points.push(new THREE.Vector3(x, y, z))
    }
    return new THREE.CatmullRomCurve3(points)
  }, [pairsCount])

  const backbonePoints2 = useMemo(() => {
    const points = []
    for (let i = 0; i < pairsCount; i++) {
      const y = (i - pairsCount / 2) * helixPitch
      const angle = i * twistPerPair + Math.PI
      const x = Math.cos(angle) * 1
      const z = Math.sin(angle) * 1
      points.push(new THREE.Vector3(x, y, z))
    }
    return new THREE.CatmullRomCurve3(points)
  }, [pairsCount])

  return (
    <group ref={groupRef}>
      {basePairs}
      <mesh>
        <tubeGeometry args={[backbonePoints1, 64, 0.05, 8, false]} />
        <meshStandardMaterial color="#22d3a0" emissive="#22d3a0" emissiveIntensity={0.2} />
      </mesh>
      <mesh>
        <tubeGeometry args={[backbonePoints2, 64, 0.05, 8, false]} />
        <meshStandardMaterial color="#a855f7" emissive="#a855f7" emissiveIntensity={0.2} />
      </mesh>
    </group>
  )
}

interface DNAHelix3DProps {
  sequence?: string
  mutations?: number[]
  className?: string
}

export default function DNAHelix3D({ sequence, mutations, className }: DNAHelix3DProps) {
  return (
    <div className={className}>
      <Canvas camera={{ position: [0, 0, 6], fov: 50 }}>
        <ambientLight intensity={0.3} />
        <pointLight position={[10, 10, 10]} intensity={1} color="#22d3a0" />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#a855f7" />
        <spotLight position={[0, 10, 0]} angle={0.3} penumbra={1} intensity={0.5} color="#ffffff" />
        <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
          <DNAHelix sequence={sequence} mutations={mutations} />
        </Float>
        <OrbitControls enableZoom={true} enablePan={false} maxDistance={12} minDistance={3} />
        <Environment preset="night" />
      </Canvas>
    </div>
  )
}
