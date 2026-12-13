import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, Lightformer, MeshDistortMaterial } from '@react-three/drei';
import type { Group, Mesh } from 'three';

// Pointer in -1..1, written by a window listener so the canvas can sit under the text.
const pointer = { x: 0, y: 0 };
if (typeof window !== 'undefined') {
  window.addEventListener('pointermove', (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
  });
}

function Knot() {
  const group = useRef<Group>(null!);
  const mesh = useRef<Mesh>(null!);
  useFrame((_, dt) => {
    mesh.current.rotation.x += dt * 0.18;
    mesh.current.rotation.y += dt * 0.26;
    group.current.rotation.y += (pointer.x * 0.5 - group.current.rotation.y) * 0.05;
    group.current.rotation.x += (-pointer.y * 0.35 - group.current.rotation.x) * 0.05;
    group.current.position.x += (pointer.x * 0.5 - group.current.position.x) * 0.04;
    group.current.position.y += (pointer.y * 0.3 - group.current.position.y) * 0.04;
  });
  return (
    <group ref={group}>
      <mesh ref={mesh}>
        <torusKnotGeometry args={[1, 0.36, 256, 40, 2, 3]} />
        <MeshDistortMaterial color="#c8ff2e" roughness={0.12} metalness={1} distort={0.22} speed={1.8} />
      </mesh>
    </group>
  );
}

function Satellites() {
  const ref = useRef<Group>(null!);
  useFrame((_, dt) => {
    ref.current.rotation.z += dt * 0.12;
    ref.current.rotation.y += dt * 0.08;
  });
  const items: { p: [number, number, number]; c: string; s: number; wire?: boolean }[] = [
    { p: [2.6, 1.1, 0], c: '#ff4d2e', s: 0.28 },
    { p: [-2.7, -0.9, 0.6], c: '#f1eee7', s: 0.22 },
    { p: [-1.6, 1.8, -0.6], c: '#c8ff2e', s: 0.4, wire: true },
    { p: [1.9, -1.8, 0.4], c: '#f1eee7', s: 0.5, wire: true },
  ];
  return (
    <group ref={ref}>
      {items.map((it, i) => (
        <Float key={i} speed={2 + i * 0.4} rotationIntensity={1.6} floatIntensity={1.4}>
          <mesh position={it.p} scale={it.s}>
            {it.wire ? <icosahedronGeometry args={[1, 0]} /> : <sphereGeometry args={[1, 32, 32]} />}
            <meshStandardMaterial color={it.c} wireframe={it.wire} metalness={0.6} roughness={0.25} />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

export default function Hero3D() {
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0, 6.2], fov: 42 }} gl={{ antialias: true, alpha: true }}>
      <Environment resolution={256}>
        <group rotation={[-Math.PI / 3, 0, 1]}>
          <Lightformer form="rect" intensity={5} position={[0, 5, -5]} scale={[12, 12, 1]} />
          <Lightformer form="rect" intensity={3} position={[-5, 1, -1]} scale={[8, 4, 1]} color="#ffffff" />
          <Lightformer form="circle" intensity={4} position={[5, -1, 2]} scale={4} color="#ff4d2e" />
          <Lightformer form="ring" intensity={2} position={[0, -4, 3]} scale={6} color="#c8ff2e" />
        </group>
      </Environment>
      <Knot />
      <Satellites />
    </Canvas>
  );
}
