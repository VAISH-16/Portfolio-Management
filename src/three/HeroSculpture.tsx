import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Float, Lightformer, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { detectSoftwareGl, hasWebGLSupport, prefersReducedMotion } from './sceneUtils';

gsap.registerPlugin(ScrollTrigger);

export type HeroPillarId = 'strategy' | 'people' | 'technology' | 'systems' | 'execution';

interface HeroSculptureProps {
  className?: string;
  activePillar?: HeroPillarId | null;
}

const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _euler = new THREE.Euler();
const _pos = new THREE.Vector3();
const _scale = new THREE.Vector3();

class CanvasErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: ReactNode; children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function ProceduralBrushedMap() {
  const { gl } = useThree();
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#505050';
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 1) {
        const v = 56 + Math.floor(Math.sin(y * 0.65) * 14 + Math.random() * 20);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(0, y, 256, 1);
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 1);
    tex.colorSpace = THREE.NoColorSpace;
    tex.anisotropy = Math.min(gl.capabilities.getMaxAnisotropy(), 4);
    return tex;
  }, [gl]);

  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

function DegreeTicks({ material }: { material: THREE.Material }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = 48;

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * Math.PI * 2;
      const major = i % 12 === 0;
      const mid = i % 4 === 0;
      _pos.set(Math.cos(angle) * 2.28, Math.sin(angle) * 2.28, 0);
      _euler.set(0, 0, angle + Math.PI / 2);
      _quat.setFromEuler(_euler);
      _scale.set(major ? 1.85 : mid ? 1.25 : 0.9, major ? 1.65 : mid ? 1.05 : 0.62, major ? 1.3 : 1);
      _mat4.compose(_pos, _quat, _scale);
      mesh.setMatrixAt(i, _mat4);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, []);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} material={material}>
      <boxGeometry args={[0.014, 0.11, 0.022]} />
    </instancedMesh>
  );
}

interface SculptureRigProps {
  isSoftwareGl: boolean;
  reduced: boolean;
  activePillar: HeroPillarId | null;
}

function SculptureRig({ isSoftwareGl, reduced, activePillar }: SculptureRigProps) {
  const assemblyRef = useRef<THREE.Group>(null);
  const strategyRef = useRef<THREE.Group>(null);
  const systemsRef = useRef<THREE.Group>(null);
  const peopleRef = useRef<THREE.Group>(null);
  const executionRef = useRef<THREE.Group>(null);
  const technologyRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const coreLightRef = useRef<THREE.PointLight>(null);

  const scrollProgressRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const brushedMap = ProceduralBrushedMap();

  // Shared luxury PBR materials — Deep Burgundy × Champagne Gold × Warm Ivory
  const materials = useMemo(() => {
    const champagneGold = new THREE.MeshPhysicalMaterial({
      color: 0xd5b47c,
      metalness: 0.95,
      roughness: 0.22,
      roughnessMap: brushedMap,
      clearcoat: 0.35,
      clearcoatRoughness: 0.2,
    });

    const rosewoodBronze = new THREE.MeshPhysicalMaterial({
      color: 0x9b666d,
      metalness: 0.86,
      roughness: 0.3,
      clearcoat: 0.32,
      clearcoatRoughness: 0.24,
    });

    const burgundyLacquer = new THREE.MeshPhysicalMaterial({
      color: 0x5c1f33,
      metalness: 0.16,
      roughness: 0.22,
      clearcoat: 0.95,
      clearcoatRoughness: 0.1,
    });

    const ivorySatin = new THREE.MeshStandardMaterial({
      color: 0xf4ece0,
      metalness: 0.06,
      roughness: 0.52,
    });

    const crystalGeo = new THREE.MeshPhysicalMaterial({
      color: 0xfaf2e4,
      metalness: 0.04,
      roughness: 0.08,
      transmission: isSoftwareGl ? 0 : 0.86,
      transparent: true,
      opacity: isSoftwareGl ? 0.32 : 0.96,
      thickness: 1.35,
      ior: 1.54,
      attenuationColor: new THREE.Color(0xc5a46d),
      attenuationDistance: 2.6,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      depthWrite: false,
    });

    const burgundyCrystal = new THREE.MeshPhysicalMaterial({
      color: 0x7a2b42,
      metalness: 0.1,
      roughness: 0.14,
      transmission: isSoftwareGl ? 0 : 0.65,
      transparent: true,
      opacity: isSoftwareGl ? 0.44 : 0.88,
      ior: 1.48,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      depthWrite: false,
    });

    const corePearl = new THREE.MeshPhysicalMaterial({
      color: 0xfbf2e2,
      emissive: 0xd8b272,
      emissiveIntensity: 1.05,
      metalness: 0.08,
      roughness: 0.16,
      clearcoat: 0.9,
    });

    const wireGold = new THREE.MeshStandardMaterial({
      color: 0xc5a46d,
      metalness: 0.9,
      roughness: 0.32,
      transparent: true,
      opacity: 0.62,
    });

    return {
      champagneGold,
      rosewoodBronze,
      burgundyLacquer,
      ivorySatin,
      crystalGeo,
      burgundyCrystal,
      corePearl,
      wireGold,
    };
  }, [brushedMap, isSoftwareGl]);

  const cageEdges = useMemo(() => new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.9, 0)), []);
  const diamondEdges = useMemo(() => new THREE.EdgesGeometry(new THREE.OctahedronGeometry(0.62, 0)), []);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
      cageEdges.dispose();
      diamondEdges.dispose();
    };
  }, [materials, cageEdges, diamondEdges]);

  // GSAP entrance timeline + ScrollTrigger scroll-linked choreography
  useEffect(() => {
    const group = assemblyRef.current;
    if (!group || reduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        group.scale,
        { x: 0.84, y: 0.84, z: 0.84 },
        {
          x: 1,
          y: 1,
          z: 1,
          duration: 1.35,
          ease: 'power3.out',
        }
      );

      gsap.fromTo(
        group.rotation,
        { z: -0.22 },
        {
          z: 0,
          duration: 1.5,
          ease: 'power3.out',
        }
      );

      ScrollTrigger.create({
        trigger: '#top',
        start: 'top top',
        end: 'bottom top',
        scrub: 0.4,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
        },
      });
    });

    return () => ctx.revert();
  }, [reduced]);

  // Subtle mouse-responsive pointer listener
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerRef.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reduced ? 0 : state.clock.getElapsedTime();
    const s = scrollProgressRef.current;

    if (assemblyRef.current) {
      const targetRotX = pointerRef.current.y * 0.18 + s * 0.36;
      const targetRotY = pointerRef.current.x * 0.28 + t * 0.11 + s * 0.68;
      assemblyRef.current.rotation.x = THREE.MathUtils.damp(
        assemblyRef.current.rotation.x,
        targetRotX,
        3.2,
        dt
      );
      assemblyRef.current.rotation.y = THREE.MathUtils.damp(
        assemblyRef.current.rotation.y,
        targetRotY,
        3.2,
        dt
      );
      assemblyRef.current.position.y = THREE.MathUtils.damp(
        assemblyRef.current.position.y,
        Math.sin(t * 0.55) * 0.06 - s * 0.28,
        3.6,
        dt
      );
    }

    const boost = (id: HeroPillarId) => (activePillar === id ? 2.4 : 1.0);
    const scaleTarget = (id: HeroPillarId) =>
      activePillar === null ? 1.0 : activePillar === id ? 1.08 : 0.94;

    if (strategyRef.current) {
      strategyRef.current.rotation.z = -0.18 + t * 0.06 * boost('strategy');
      const sc = THREE.MathUtils.damp(strategyRef.current.scale.x, scaleTarget('strategy'), 4.5, dt);
      strategyRef.current.scale.setScalar(sc);
    }
    if (systemsRef.current) {
      systemsRef.current.rotation.x = -0.68 + t * 0.13 * boost('systems');
      const sc = THREE.MathUtils.damp(systemsRef.current.scale.x, scaleTarget('systems'), 4.5, dt);
      systemsRef.current.scale.setScalar(sc);
    }
    if (peopleRef.current) {
      peopleRef.current.rotation.y = -0.35 - t * 0.16 * boost('people');
      const sc = THREE.MathUtils.damp(peopleRef.current.scale.x, scaleTarget('people'), 4.5, dt);
      peopleRef.current.scale.setScalar(sc);
    }
    if (executionRef.current) {
      executionRef.current.rotation.z = 0.42 + t * 0.2 * boost('execution');
      const sc = THREE.MathUtils.damp(executionRef.current.scale.x, scaleTarget('execution'), 4.5, dt);
      executionRef.current.scale.setScalar(sc);
    }
    if (technologyRef.current) {
      technologyRef.current.rotation.y = -t * 0.15 * boost('technology');
      technologyRef.current.rotation.x = t * 0.09 * boost('technology');
      const sc = THREE.MathUtils.damp(
        technologyRef.current.scale.x,
        scaleTarget('technology'),
        4.5,
        dt
      );
      technologyRef.current.scale.setScalar(sc);
    }

    if (coreRef.current) {
      const pulse = 1 + Math.sin(t * 1.45) * 0.07;
      coreRef.current.scale.setScalar(activePillar ? pulse * 1.12 : pulse);
    }
    if (coreLightRef.current) {
      coreLightRef.current.intensity = (activePillar ? 3.2 : 2.3) + Math.sin(t * 1.45) * 0.4;
    }
  });

  return (
    <Float
      speed={reduced ? 0 : 1.15}
      rotationIntensity={reduced ? 0 : 0.08}
      floatIntensity={reduced ? 0 : 0.22}
    >
      <group ref={assemblyRef}>
        {/* 1. STRATEGY — Primary brushed champagne gold outer armillary ring + compass emblem */}
        <group ref={strategyRef} rotation={[0.38, 0.24, -0.18]}>
          <mesh material={materials.champagneGold}>
            <torusGeometry args={[2.46, 0.052, 22, 128]} />
          </mesh>
          <mesh material={materials.wireGold}>
            <torusGeometry args={[2.57, 0.009, 10, 128]} />
          </mesh>
          <DegreeTicks material={materials.champagneGold} />
          {/* Strategy compass emblem */}
          <group position={[2.46, 0, 0]}>
            <mesh material={materials.ivorySatin}>
              <octahedronGeometry args={[0.13, 0]} />
            </mesh>
            <mesh rotation={[0, Math.PI / 2, 0]} material={materials.champagneGold}>
              <torusGeometry args={[0.2, 0.015, 10, 32]} />
            </mesh>
          </group>
          <group position={[-2.46, 0, 0]}>
            <mesh material={materials.burgundyLacquer}>
              <octahedronGeometry args={[0.105, 0]} />
            </mesh>
            <mesh material={materials.champagneGold}>
              <torusGeometry args={[0.16, 0.012, 10, 28]} />
            </mesh>
          </group>
        </group>

        {/* 2. SYSTEMS — Rosewood bronze gimbal ring with architectural flange & node cluster */}
        <group ref={systemsRef} rotation={[-0.68, 0.42, 0.3]}>
          <mesh material={materials.rosewoodBronze}>
            <torusGeometry args={[1.98, 0.042, 18, 112]} />
          </mesh>
          <mesh position={[0, 0, 0.054]} material={materials.champagneGold}>
            <torusGeometry args={[1.98, 0.013, 12, 112]} />
          </mesh>
          <mesh position={[0, 0, -0.054]} material={materials.champagneGold}>
            <torusGeometry args={[1.98, 0.01, 10, 112]} />
          </mesh>
          {/* Systems modular cube satellite */}
          <group position={[0, 1.98, 0]}>
            <mesh material={materials.champagneGold} rotation={[0.5, 0.6, 0.2]}>
              <boxGeometry args={[0.14, 0.14, 0.14]} />
            </mesh>
            <mesh material={materials.ivorySatin}>
              <torusGeometry args={[0.16, 0.012, 10, 28]} />
            </mesh>
          </group>
          <mesh position={[0, -1.98, 0]} material={materials.ivorySatin}>
            <sphereGeometry args={[0.075, 16, 16]} />
          </mesh>
        </group>

        {/* 3. PEOPLE — Warm ivory satin interlocking ring with twin orbital spheres */}
        <group ref={peopleRef} rotation={[1.05, -0.35, 0.16]}>
          <mesh material={materials.ivorySatin}>
            <torusGeometry args={[1.52, 0.052, 20, 96]} />
          </mesh>
          <mesh material={materials.champagneGold}>
            <torusGeometry args={[1.6, 0.011, 10, 96]} />
          </mesh>
          {/* Twin collaborative spheres */}
          <group position={[-1.52, 0, 0]}>
            <mesh position={[0, 0.06, 0]} material={materials.champagneGold}>
              <sphereGeometry args={[0.08, 16, 16]} />
            </mesh>
            <mesh position={[0.09, -0.05, 0.04]} material={materials.burgundyLacquer}>
              <sphereGeometry args={[0.062, 16, 16]} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.ivorySatin}>
              <torusGeometry args={[0.19, 0.01, 10, 28]} />
            </mesh>
          </group>
        </group>

        {/* 4. EXECUTION — Deep burgundy high-gloss lacquer meridian ring with directional spire */}
        <group ref={executionRef} rotation={[0.3, 1.02, 0.42]}>
          <mesh material={materials.burgundyLacquer}>
            <torusGeometry args={[1.16, 0.048, 20, 84]} />
          </mesh>
          <mesh material={materials.champagneGold}>
            <torusGeometry args={[1.21, 0.01, 10, 84]} />
          </mesh>
          <group position={[0, -1.16, 0]}>
            <mesh material={materials.champagneGold} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.09, 0.24, 6]} />
            </mesh>
            <mesh position={[0, 0.14, 0]} material={materials.ivorySatin}>
              <sphereGeometry args={[0.052, 14, 14]} />
            </mesh>
          </group>
        </group>

        {/* Outer dual gyroscopic meridian arcs + fine halo */}
        <mesh rotation={[1.34, 0.18, -0.15]} material={materials.wireGold}>
          <torusGeometry args={[2.82, 0.008, 10, 140]} />
        </mesh>
        <mesh rotation={[0.62, -1.1, 0.22]} material={materials.wireGold}>
          <torusGeometry args={[2.92, 0.006, 8, 140]} />
        </mesh>

        {/* Grounded architectural astrolabe projection rings below assembly */}
        <group position={[0, -2.52, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh material={materials.wireGold}>
            <torusGeometry args={[2.25, 0.009, 8, 96]} />
          </mesh>
          <mesh material={materials.wireGold}>
            <torusGeometry args={[1.5, 0.007, 8, 80]} />
          </mesh>
          <mesh material={materials.burgundyCrystal}>
            <ringGeometry args={[1.48, 2.24, 72]} />
          </mesh>
        </group>

        <group rotation={[0.12, 0, 0.24]}>
          <mesh material={materials.champagneGold}>
            <cylinderGeometry args={[0.01, 0.01, 5.2, 12]} />
          </mesh>
          <mesh position={[0, 2.62, 0]} material={materials.champagneGold}>
            <coneGeometry args={[0.052, 0.2, 12]} />
          </mesh>
          <mesh position={[0, -2.62, 0]} rotation={[0, 0, Math.PI]} material={materials.champagneGold}>
            <coneGeometry args={[0.052, 0.2, 12]} />
          </mesh>
        </group>

        {/* 5. TECHNOLOGY — Translucent geometric crystal structures inside golden wire cage */}
        <group ref={technologyRef}>
          <mesh material={materials.crystalGeo} renderOrder={2}>
            <icosahedronGeometry args={[0.84, 1]} />
          </mesh>
          <mesh rotation={[0.4, 0.6, 0]} material={materials.burgundyCrystal} renderOrder={1}>
            <octahedronGeometry args={[0.6, 0]} />
          </mesh>
          <mesh rotation={[0.8, 0.2, 0.5]} material={materials.wireGold}>
            <torusGeometry args={[0.96, 0.01, 8, 64]} />
          </mesh>
          <lineSegments geometry={cageEdges}>
            <lineBasicMaterial color="#c5a46d" transparent opacity={0.54} />
          </lineSegments>
          <lineSegments geometry={diamondEdges} rotation={[0.4, 0.6, 0]}>
            <lineBasicMaterial color="#dfc89d" transparent opacity={0.46} />
          </lineSegments>
        </group>

        {/* Central illuminated core */}
        <mesh ref={coreRef} material={materials.corePearl} renderOrder={1}>
          <icosahedronGeometry args={[0.33, 3]} />
        </mesh>
        <pointLight ref={coreLightRef} color="#e8c78d" intensity={2.5} distance={8} decay={2} />

        {/* Ambient muted champagne dust motes */}
        {!reduced && (
          <Sparkles
            count={58}
            scale={[6.5, 5.5, 4.8]}
            size={1.75}
            speed={0.24}
            opacity={0.48}
            color="#dfc89d"
          />
        )}
      </group>
    </Float>
  );
}

function HeroFallbackSvg() {
  return (
    <div className="w-full h-full flex items-center justify-center" aria-hidden="true">
      <svg viewBox="0 0 460 460" className="w-full h-full opacity-80">
        <circle cx="230" cy="230" r="196" fill="none" stroke="#C5A46D" strokeWidth="0.75" strokeOpacity="0.45" />
        <ellipse cx="230" cy="230" rx="180" ry="76" transform="rotate(-24 230 230)" fill="none" stroke="#C5A46D" strokeWidth="1.2" strokeOpacity="0.78" />
        <ellipse cx="230" cy="230" rx="152" ry="62" transform="rotate(36 230 230)" fill="none" stroke="#F7F1E9" strokeWidth="0.9" strokeOpacity="0.58" />
        <ellipse cx="230" cy="230" rx="120" ry="48" transform="rotate(-62 230 230)" fill="none" stroke="#6E3446" strokeWidth="1.4" strokeOpacity="0.85" />
        <polygon points="230,178 272,230 230,282 188,230" fill="none" stroke="#DFC89D" strokeWidth="0.9" strokeOpacity="0.7" />
        <circle cx="230" cy="230" r="22" fill="#C5A46D" fillOpacity="0.35" stroke="#DFC89D" strokeWidth="1" />
      </svg>
    </div>
  );
}

export function HeroSculpture({ className = '', activePillar = null }: HeroSculptureProps) {
  const [state] = useState(() => ({
    supported: typeof window !== 'undefined' ? hasWebGLSupport() : true,
    isSoftwareGl: typeof window !== 'undefined' ? detectSoftwareGl() : false,
    reduced: typeof window !== 'undefined' ? prefersReducedMotion() : false,
  }));

  if (!state.supported) {
    return (
      <div className={`pointer-events-none select-none ${className}`} aria-hidden="true">
        <HeroFallbackSvg />
      </div>
    );
  }

  return (
    <div className={`pointer-events-none select-none ${className}`} aria-hidden="true">
      <CanvasErrorBoundary fallback={<HeroFallbackSvg />}>
        <Canvas
          dpr={state.isSoftwareGl ? 1 : [1, 2]}
          camera={{ position: [0, 0.2, 8.9], fov: 35, near: 0.1, far: 60 }}
          gl={{
            antialias: !state.isSoftwareGl,
            alpha: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.12,
            outputColorSpace: THREE.SRGBColorSpace,
          }}
          style={{ width: '100%', height: '100%', background: 'transparent' }}
        >
          {/* Procedural studio lighting rig */}
          <hemisphereLight args={['#faf2e4', '#3b1826', 0.78]} />
          <directionalLight position={[5, 6, 7]} intensity={2.3} color="#ffe8be" />
          <directionalLight position={[-6, 2, 4]} intensity={0.95} color="#d9b2bd" />
          <directionalLight position={[0, -4, -6]} intensity={1.85} color="#c5a46d" />

          {/* Procedural Drei Environment using Lightformers (zero external HDR files) */}
          <Environment resolution={256} frames={1} environmentIntensity={0.82}>
            <Lightformer
              form="rect"
              intensity={2.4}
              color="#ffe9c4"
              position={[6, 5, 5]}
              scale={[8, 4, 1]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="ring"
              intensity={1.4}
              color="#c5a46d"
              position={[-5, 2, 4]}
              scale={6}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={1.6}
              color="#6e3446"
              position={[0, -5, -3]}
              scale={[12, 6, 1]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="circle"
              intensity={1.1}
              color="#f7f1e9"
              position={[0, 7, -4]}
              scale={5}
              target={[0, 0, 0]}
            />
          </Environment>

          <SculptureRig
            isSoftwareGl={state.isSoftwareGl}
            reduced={state.reduced}
            activePillar={activePillar}
          />
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
}
