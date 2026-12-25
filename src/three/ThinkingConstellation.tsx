import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  configureRenderer,
  createLuxuryMaterials,
  detectSoftwareGl,
  disposeLuxuryMaterials,
  disposeObjectTree,
  hasWebGLSupport,
  prefersReducedMotion,
  scheduleNextFrame,
  setupEditorialLights,
  setupStudioEnvironment,
} from './sceneUtils';

interface ThinkingConstellationProps {
  activeIndex: number;
  className?: string;
}

/**
 * Clean, spacious 3D stage displaying ONE large sculpted PM/Tech artifact at a time
 * (framed inside an architectural compass ring) so there is zero overlap or crowding.
 */
export function ThinkingConstellation({
  activeIndex,
  className = '',
}: ThinkingConstellationProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(activeIndex);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    activeRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    if (!hasWebGLSupport()) {
      setFallback(true);
      return;
    }

    const isSoftwareGl = detectSoftwareGl();
    const reduced = prefersReducedMotion();

    const scene = new THREE.Scene();
    const width = container.clientWidth || 420;
    const height = container.clientHeight || 360;
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0, 0.35, 5.8);
    camera.lookAt(0, 0, 0);

    const renderer = configureRenderer(container, isSoftwareGl, true);
    const envTex = setupStudioEnvironment(renderer, scene);
    setupEditorialLights(scene);
    const mats = createLuxuryMaterials(renderer, isSoftwareGl);

    // Elegant architectural framing rings around the active centerpiece artifact
    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    const outerHalo = new THREE.Mesh(
      new THREE.TorusGeometry(1.62, 0.014, 14, 96),
      mats.champagneGold
    );
    stageGroup.add(outerHalo);

    const tiltedHalo = new THREE.Mesh(
      new THREE.TorusGeometry(1.42, 0.008, 10, 88),
      mats.hairlineWire
    );
    tiltedHalo.rotation.x = Math.PI / 2.6;
    tiltedHalo.rotation.y = 0.35;
    stageGroup.add(tiltedHalo);

    // Subtle ground pedestal disc
    const baseDisc = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.012, 10, 64),
      mats.antiqueBronze
    );
    baseDisc.rotation.x = Math.PI / 2;
    baseDisc.position.y = -1.05;
    stageGroup.add(baseDisc);

    // Build 5 spacious, distinct, hero-scale PM & Technology artifacts
    const artifacts: THREE.Group[] = [];

    // 01. Understand Before Solving — Large Discovery Magnifying Lens & Core
    const lensGrp = new THREE.Group();
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.072, 20, 64), mats.champagneGold);
    bezel.position.set(-0.14, 0.2, 0);
    lensGrp.add(bezel);
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.08, 40), mats.crystalGlass);
    glass.rotation.x = Math.PI / 2;
    glass.position.set(-0.14, 0.2, 0);
    lensGrp.add(glass);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.92, 16), mats.burgundyLacquer);
    handle.rotation.z = -0.68;
    handle.position.set(0.52, -0.44, 0);
    lensGrp.add(handle);
    const insightPin = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), mats.illuminatedCore);
    insightPin.position.set(-0.14, 0.2, 0.16);
    lensGrp.add(insightPin);
    artifacts.push(lensGrp);

    // 02. Think in Outcomes — Ascending 3D Outcome Bars + Target Crystal
    const barsGrp = new THREE.Group();
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.56, 0.32), mats.ivoryAlabaster);
    b1.position.set(-0.52, -0.34, 0);
    barsGrp.add(b1);
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.94, 0.32), mats.antiqueBronze);
    b2.position.set(0, -0.15, 0);
    barsGrp.add(b2);
    const b3 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.38, 0.32), mats.champagneGold);
    b3.position.set(0.52, 0.07, 0);
    barsGrp.add(b3);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.08, 0.52), mats.burgundyLacquer);
    plinth.position.set(0, -0.66, 0);
    barsGrp.add(plinth);
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.19, 0), mats.illuminatedCore);
    star.position.set(0.52, 1.0, 0);
    barsGrp.add(star);
    artifacts.push(barsGrp);

    // 03. Balance Business & Technology — Equilibrium Beam
    const balGrp = new THREE.Group();
    const fulcrum = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.72, 4), mats.champagneGold);
    fulcrum.position.set(0, -0.38, 0);
    balGrp.add(fulcrum);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.075, 0.1), mats.champagneGold);
    beam.position.set(0, 0.04, 0);
    balGrp.add(beam);
    const bizCube = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.46), mats.burgundyLacquer);
    bizCube.position.set(-0.68, 0.34, 0);
    balGrp.add(bizCube);
    const techGem = new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 0), mats.crystalGlass);
    techGem.position.set(0.68, 0.38, 0);
    balGrp.add(techGem);
    const techCore = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 16), mats.ivoryAlabaster);
    techCore.position.set(0.68, 0.38, 0);
    balGrp.add(techCore);
    artifacts.push(balGrp);

    // 04. Make Complexity Clear — Aligned Layered Architecture Slabs
    const stackGrp = new THREE.Group();
    const c1 = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.15, 0.84), mats.burgundyLacquer);
    c1.position.set(0, -0.44, 0);
    stackGrp.add(c1);
    const c2 = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.15, 0.74), mats.ivoryAlabaster);
    c2.position.set(0, 0, 0);
    stackGrp.add(c2);
    const c3 = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.15, 0.64), mats.champagneGold);
    c3.position.set(0, 0.44, 0);
    stackGrp.add(c3);
    [-0.4, 0.4].forEach((px) => {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.18, 12), mats.champagneGold);
      rod.position.set(px, 0, -0.22);
      stackGrp.add(rod);
    });
    artifacts.push(stackGrp);

    // 05. Keep Improving — Iterative Feedback Orbit Loop
    const loopGrp = new THREE.Group();
    const mainLoop = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.075, 20, 64), mats.champagneGold);
    loopGrp.add(mainLoop);
    const crossLoop = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.028, 14, 56), mats.ivoryAlabaster);
    crossLoop.rotation.y = Math.PI / 3;
    crossLoop.rotation.x = 0.25;
    loopGrp.add(crossLoop);
    const nodeA = new THREE.Mesh(new THREE.SphereGeometry(0.18, 18, 18), mats.burgundyLacquer);
    nodeA.position.set(0.76, 0, 0);
    loopGrp.add(nodeA);
    const nodeB = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 18), mats.illuminatedCore);
    nodeB.position.set(-0.76, 0, 0);
    loopGrp.add(nodeB);
    artifacts.push(loopGrp);

    artifacts.forEach((grp, idx) => {
      const visible = idx === activeRef.current;
      grp.scale.setScalar(visible ? 1 : 0.001);
      grp.visible = visible;
      stageGroup.add(grp);
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let disposed = false;
    let inView = true;
    let handleId = 0;
    let handleIsTimeout = false;
    let elapsed = 0;
    const clock = new THREE.Clock();

    const clearScheduled = () => {
      if (handleIsTimeout) window.clearTimeout(handleId);
      else window.cancelAnimationFrame(handleId);
      handleId = 0;
    };

    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 300;
      const h = container.clientHeight || 300;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.render(scene, camera);
    };
    window.addEventListener('resize', onResize);

    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries.some((e) => e.isIntersecting);
      },
      { threshold: 0.04 }
    );
    observer.observe(container);

    const updatePose = (dt: number) => {
      outerHalo.rotation.z = elapsed * 0.08;
      tiltedHalo.rotation.z = -elapsed * 0.14;

      artifacts.forEach((grp, idx) => {
        const isActive = idx === activeRef.current;
        const target = isActive ? 1.0 : 0.001;
        const nextScale = THREE.MathUtils.damp(grp.scale.x, target, 6.2, dt);
        grp.scale.setScalar(nextScale);
        grp.visible = nextScale > 0.03;
        if (grp.visible) {
          grp.rotation.y = elapsed * 0.38;
          grp.rotation.x = Math.sin(elapsed * 0.65) * 0.08;
          grp.position.y = Math.sin(elapsed * 1.1) * 0.06;
        }
      });
    };

    updatePose(0.8);
    renderer.render(scene, camera);

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      if (inView) {
        elapsed += dt;
        updatePose(dt);
        renderer.render(scene, camera);
      }
      scheduleNextFrame(renderer, isSoftwareGl, tick, (id, isTimeout) => {
        handleId = id;
        handleIsTimeout = isTimeout;
      });
    };

    if (!reduced) {
      scheduleNextFrame(renderer, isSoftwareGl, tick, (id, isTimeout) => {
        handleId = id;
        handleIsTimeout = isTimeout;
      });
    }

    return () => {
      disposed = true;
      clearScheduled();
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      disposeObjectTree(scene);
      disposeLuxuryMaterials(mats);
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (fallback) {
    return (
      <div className={`flex items-center justify-center ${className}`} aria-hidden="true">
        <svg viewBox="0 0 280 280" className="w-full max-w-[260px] opacity-80">
          <circle cx="140" cy="140" r="102" fill="none" stroke="#C5A46D" strokeWidth="1.2" strokeOpacity="0.55" />
          <circle cx="140" cy="140" r="46" fill="#481C2B" stroke="#DFC89D" strokeWidth="1.4" />
          <text
            x="140"
            y="148"
            textAnchor="middle"
            fill="#F7F1E9"
            style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: '26px' }}
          >
            0{activeIndex + 1}
          </text>
        </svg>
      </div>
    );
  }

  return <div ref={mountRef} className={`w-full h-full select-none ${className}`} aria-hidden="true" />;
}
