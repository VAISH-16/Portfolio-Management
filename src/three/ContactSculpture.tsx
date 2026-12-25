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

interface ContactSculptureProps {
  className?: string;
}

export function ContactSculpture({ className = '' }: ContactSculptureProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);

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
    const width = container.clientWidth || 320;
    const height = container.clientHeight || 320;
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0, 0, 6.2);

    const renderer = configureRenderer(container, isSoftwareGl, true);
    const envTex = setupStudioEnvironment(renderer, scene);
    setupEditorialLights(scene);
    const mats = createLuxuryMaterials(renderer, isSoftwareGl);

    const seal = new THREE.Group();
    scene.add(seal);

    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.04, 18, 96), mats.champagneGold);
    ring1.rotation.set(0.32, 0.25, 0);
    seal.add(ring1);

    const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.01, 10, 108), mats.hairlineWire);
    ringOuter.rotation.set(1.18, 0.3, -0.2);
    seal.add(ringOuter);

    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.028, 16, 80), mats.antiqueBronze);
    ring2.rotation.set(-0.62, 0.4, 0.2);
    seal.add(ring2);

    const ring3 = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.026, 14, 64), mats.ivoryAlabaster);
    ring3.rotation.set(0.95, -0.35, 0.1);
    seal.add(ring3);

    const satellite = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), mats.champagneGold);
    satellite.position.set(1.48, 0, 0);
    ring1.add(satellite);

    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 2), mats.crystalGlass);
    seal.add(core);

    const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 18), mats.illuminatedCore);
    seal.add(pearl);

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
      const w = container.clientWidth || 240;
      const h = container.clientHeight || 240;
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

    renderer.render(scene, camera);

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      if (inView) {
        elapsed += dt;
        ring1.rotation.z = elapsed * 0.1;
        ring2.rotation.x = -0.62 + elapsed * 0.16;
        ring3.rotation.y = -0.35 - elapsed * 0.22;
        core.rotation.y = elapsed * 0.18;
        seal.position.y = Math.sin(elapsed * 0.7) * 0.07;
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
        <svg viewBox="0 0 220 220" className="w-40 h-40 opacity-75">
          <circle cx="110" cy="110" r="90" fill="none" stroke="#C5A46D" strokeWidth="1" />
          <ellipse cx="110" cy="110" rx="70" ry="32" transform="rotate(-28 110 110)" fill="none" stroke="#DFC89D" strokeWidth="0.9" />
          <circle cx="110" cy="110" r="14" fill="#C5A46D" fillOpacity="0.4" />
        </svg>
      </div>
    );
  }

  return <div ref={mountRef} className={`w-full h-full select-none ${className}`} aria-hidden="true" />;
}
