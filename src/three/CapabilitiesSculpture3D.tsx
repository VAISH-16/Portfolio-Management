import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, Lightformer, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { detectSoftwareGl, hasWebGLSupport, prefersReducedMotion } from './sceneUtils';

interface CapabilitiesSculpture3DProps {
  selectedId: string;
  className?: string;
}

const DOMAIN_ORDER = ['product', 'project', 'technology', 'technical', 'leadership'];

class MiniErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  constructor(props: { fallback: ReactNode; children: ReactNode }) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function PolyhedronRig({
  selectedId,
  isSoftwareGl,
  reduced,
}: {
  selectedId: string;
  isSoftwareGl: boolean;
  reduced: boolean;
}) {
  const wheelRef = useRef<THREE.Group>(null);
  const nodeRefs = useRef<(THREE.Group | null)[]>([]);
  const coreRef = useRef<THREE.Mesh>(null);
  const rotYRef = useRef(0);

  const mats = useMemo(() => {
    return {
      gold: new THREE.MeshPhysicalMaterial({
        color: 0xc5a46d,
        metalness: 0.94,
        roughness: 0.2,
        clearcoat: 0.4,
      }),
      burgundy: new THREE.MeshPhysicalMaterial({
        color: 0x481c2b,
        metalness: 0.2,
        roughness: 0.24,
        clearcoat: 0.92,
      }),
      rosewood: new THREE.MeshPhysicalMaterial({
        color: 0x874d5c,
        metalness: 0.65,
        roughness: 0.3,
      }),
      ivory: new THREE.MeshStandardMaterial({
        color: 0xf4ece0,
        metalness: 0.08,
        roughness: 0.42,
      }),
      crystal: new THREE.MeshPhysicalMaterial({
        color: 0xefe2cd,
        metalness: 0.05,
        roughness: 0.1,
        transmission: isSoftwareGl ? 0 : 0.72,
        transparent: true,
        opacity: isSoftwareGl ? 0.38 : 0.95,
        ior: 1.5,
        clearcoat: 1,
        depthWrite: false,
      }),
      strut: new THREE.MeshStandardMaterial({
        color: 0x9b7c4b,
        metalness: 0.85,
        roughness: 0.32,
        transparent: true,
        opacity: 0.72,
      }),
      core: new THREE.MeshPhysicalMaterial({
        color: 0x481c2b,
        emissive: 0xc5a46d,
        emissiveIntensity: 0.62,
        metalness: 0.25,
        roughness: 0.18,
        clearcoat: 0.9,
      }),
    };
  }, [isSoftwareGl]);

  const strutGeo = useMemo(() => new THREE.CylinderGeometry(0.01, 0.01, 1.65, 8), []);

  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose());
      strutGeo.dispose();
    };
  }, [mats, strutGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reduced ? 0 : state.clock.getElapsedTime();
    const activeIdx = DOMAIN_ORDER.indexOf(selectedId);

    if (wheelRef.current) {
      if (activeIdx >= 0) {
        const targetRot = -((activeIdx / 5) * Math.PI * 2);
        let diff = targetRot - rotYRef.current;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        rotYRef.current += diff * (1 - Math.exp(-4.2 * dt));
      } else {
        rotYRef.current += dt * 0.22;
      }
      wheelRef.current.rotation.y = rotYRef.current;
      wheelRef.current.rotation.x = 0.26 + Math.sin(t * 0.5) * 0.05;
    }

    if (coreRef.current) {
      coreRef.current.rotation.y = -t * 0.35;
      coreRef.current.rotation.z = t * 0.22;
    }

    nodeRefs.current.forEach((grp, idx) => {
      if (!grp) return;
      const isSelected = activeIdx === -1 ? false : activeIdx === idx;
      const targetS = activeIdx === -1 ? 0.95 : isSelected ? 1.48 : 0.56;
      const s = THREE.MathUtils.damp(grp.scale.x, targetS, 5.2, dt);
      grp.scale.setScalar(s);
      grp.rotation.y = t * (isSelected ? 0.72 : 0.25);
      grp.position.y = THREE.MathUtils.damp(
        grp.position.y,
        (isSelected ? 0.34 : -0.1) + Math.sin(t * 1.1 + idx * 1.2) * 0.05,
        5.0,
        dt
      );
    });
  });

  const radius = 1.65;

  return (
    <Float speed={reduced ? 0 : 1.0} rotationIntensity={0.04} floatIntensity={0.1}>
      <group ref={wheelRef}>
        {/* Single crisp outer brass compass ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.gold}>
          <torusGeometry args={[radius, 0.022, 16, 100]} />
        </mesh>

        {/* Central burgundy-gold faceted core */}
        <mesh ref={coreRef} material={mats.core}>
          <octahedronGeometry args={[0.38, 0]} />
        </mesh>
        <mesh material={mats.gold}>
          <torusGeometry args={[0.56, 0.016, 12, 64]} />
        </mesh>

        {/* 5 Distinct Domain Nodes */}
        {DOMAIN_ORDER.map((id, i) => {
          const angle = (i / 5) * Math.PI * 2;
          const x = Math.sin(angle) * radius;
          const z = Math.cos(angle) * radius;

          return (
            <group key={id}>
              {/* Connecting strut */}
              <mesh
                geometry={strutGeo}
                material={mats.strut}
                position={[x / 2, 0, z / 2]}
                rotation={[Math.PI / 2, 0, -angle]}
              />

              <group
                ref={(el) => {
                  nodeRefs.current[i] = el;
                }}
                position={[x, 0, z]}
              >
                {i === 0 && (
                  /* Product Management — Staggered 3D Roadmap / Gantt Bars */
                  <group>
                    <mesh position={[-0.14, 0.24, 0]} material={mats.burgundy}>
                      <boxGeometry args={[0.48, 0.09, 0.14]} />
                    </mesh>
                    <mesh position={[0.04, 0.06, 0]} material={mats.gold}>
                      <boxGeometry args={[0.58, 0.09, 0.14]} />
                    </mesh>
                    <mesh position={[0.16, -0.12, 0]} material={mats.ivory}>
                      <boxGeometry args={[0.46, 0.09, 0.14]} />
                    </mesh>
                    <mesh position={[-0.36, 0.06, 0]} material={mats.gold}>
                      <cylinderGeometry args={[0.014, 0.014, 0.62, 8]} />
                    </mesh>
                    <mesh position={[0.38, 0.24, 0]} material={mats.gold}>
                      <octahedronGeometry args={[0.08, 0]} />
                    </mesh>
                  </group>
                )}
                {i === 1 && (
                  /* Project & Program Management — Critical-Path Milestone Gates */
                  <group>
                    <mesh rotation={[0, 0, Math.PI / 2]} material={mats.gold}>
                      <cylinderGeometry args={[0.018, 0.018, 0.88, 10]} />
                    </mesh>
                    <mesh position={[-0.32, 0, 0]} material={mats.burgundy}>
                      <octahedronGeometry args={[0.13, 0]} />
                    </mesh>
                    <mesh position={[0, 0, 0]} material={mats.ivory}>
                      <octahedronGeometry args={[0.16, 0]} />
                    </mesh>
                    <mesh position={[0.32, 0, 0]} material={mats.gold}>
                      <octahedronGeometry args={[0.13, 0]} />
                    </mesh>
                    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.24, 0]} material={mats.rosewood}>
                      <boxGeometry args={[0.78, 0.16, 0.04]} />
                    </mesh>
                  </group>
                )}
                {i === 2 && (
                  /* Technology Management — Interconnected Modular ERP Cubes & API Rods */
                  <group>
                    <mesh position={[-0.22, -0.14, 0]} material={mats.burgundy}>
                      <boxGeometry args={[0.26, 0.26, 0.26]} />
                    </mesh>
                    <mesh position={[0.22, -0.14, 0]} material={mats.crystal}>
                      <boxGeometry args={[0.26, 0.26, 0.26]} />
                    </mesh>
                    <mesh position={[0, 0.22, 0]} material={mats.gold}>
                      <boxGeometry args={[0.26, 0.26, 0.26]} />
                    </mesh>
                    <mesh position={[0, -0.14, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.gold}>
                      <cylinderGeometry args={[0.02, 0.02, 0.44, 8]} />
                    </mesh>
                    <mesh position={[-0.1, 0.04, 0]} rotation={[0, 0, -0.58]} material={mats.gold}>
                      <cylinderGeometry args={[0.018, 0.018, 0.38, 8]} />
                    </mesh>
                    <mesh position={[0.1, 0.04, 0]} rotation={[0, 0, 0.58]} material={mats.gold}>
                      <cylinderGeometry args={[0.018, 0.018, 0.38, 8]} />
                    </mesh>
                  </group>
                )}
                {i === 3 && (
                  /* Technical Foundation — Database & Full-Stack API Disc Stack */
                  <group>
                    <mesh position={[0, -0.24, 0]} material={mats.burgundy}>
                      <cylinderGeometry args={[0.32, 0.32, 0.12, 32]} />
                    </mesh>
                    <mesh position={[0, -0.02, 0]} material={mats.ivory}>
                      <cylinderGeometry args={[0.32, 0.32, 0.12, 32]} />
                    </mesh>
                    <mesh position={[0, 0.2, 0]} material={mats.rosewood}>
                      <cylinderGeometry args={[0.32, 0.32, 0.12, 32]} />
                    </mesh>
                    <mesh position={[0, -0.13, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.gold}>
                      <torusGeometry args={[0.33, 0.015, 8, 36]} />
                    </mesh>
                    <mesh position={[0, 0.09, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.gold}>
                      <torusGeometry args={[0.33, 0.015, 8, 36]} />
                    </mesh>
                  </group>
                )}
                {i === 4 && (
                  /* Leadership & Collaboration — Central Hub Aligned with 4 Team Nodes */
                  <group>
                    <mesh material={mats.gold}>
                      <sphereGeometry args={[0.16, 18, 18]} />
                    </mesh>
                    {[
                      [0.34, 0.12, 0],
                      [-0.34, 0.12, 0],
                      [0, 0.12, 0.34],
                      [0, 0.12, -0.34],
                    ].map(([nx, ny, nz], idx) => (
                      <mesh key={idx} position={[nx, ny, nz]} material={idx % 2 === 0 ? mats.burgundy : mats.ivory}>
                        <sphereGeometry args={[0.1, 14, 14]} />
                      </mesh>
                    ))}
                    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.12, 0]} material={mats.gold}>
                      <torusGeometry args={[0.34, 0.014, 10, 40]} />
                    </mesh>
                  </group>
                )}
              </group>
            </group>
          );
        })}

        {!reduced && (
          <Sparkles count={28} scale={[5, 3, 5]} size={1.2} speed={0.18} opacity={0.35} color="#9b7c4b" />
        )}
      </group>
    </Float>
  );
}

export function CapabilitiesSculpture3D({
  selectedId,
  className = '',
}: CapabilitiesSculpture3DProps) {
  const [env] = useState(() => ({
    supported: typeof window !== 'undefined' ? hasWebGLSupport() : true,
    isSoftwareGl: typeof window !== 'undefined' ? detectSoftwareGl() : false,
    reduced: typeof window !== 'undefined' ? prefersReducedMotion() : false,
  }));

  if (!env.supported) return null;

  return (
    <div className={`w-full h-full select-none pointer-events-none ${className}`} aria-hidden="true">
      <MiniErrorBoundary fallback={<div />}>
        <Canvas
          dpr={env.isSoftwareGl ? 1 : [1, 2]}
          camera={{ position: [0, 1.45, 7.2], fov: 35, near: 0.1, far: 40 }}
          gl={{
            antialias: !env.isSoftwareGl,
            alpha: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
            outputColorSpace: THREE.SRGBColorSpace,
          }}
          style={{ width: '100%', height: '100%', background: 'transparent' }}
        >
          <hemisphereLight args={['#f7f1e9', '#481c2b', 0.85]} />
          <directionalLight position={[5, 6, 5]} intensity={2.1} color="#fff2dc" />
          <directionalLight position={[-5, 2, 3]} intensity={0.95} color="#9e6d7a" />
          <Environment resolution={128} frames={1} environmentIntensity={0.8}>
            <Lightformer form="rect" intensity={2.2} color="#fff4df" position={[4, 4, 4]} scale={[6, 4, 1]} target={[0, 0, 0]} />
            <Lightformer form="ring" intensity={1.3} color="#c5a46d" position={[-4, 2, 2]} scale={5} target={[0, 0, 0]} />
          </Environment>
          <PolyhedronRig selectedId={selectedId} isSoftwareGl={env.isSoftwareGl} reduced={env.reduced} />
        </Canvas>
      </MiniErrorBoundary>
    </div>
  );
}
