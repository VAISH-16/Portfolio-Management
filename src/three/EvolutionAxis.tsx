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

interface EvolutionAxisProps {
  activeStage: number;
  className?: string;
}

/**
 * Clean, spacious 4-tier ascending architectural sculpture representing career progression
 * with generous separation between layers and zero overlapping decorative clutter.
 */
export function EvolutionAxis({ activeStage, className = '' }: EvolutionAxisProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef(activeStage);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    stageRef.current = activeStage;
  }, [activeStage]);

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
    const width = container.clientWidth || 360;
    const height = container.clientHeight || 310;
    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 40);
    camera.position.set(0, 1.3, 8.6);
    camera.lookAt(0, 0.05, 0);

    const renderer = configureRenderer(container, isSoftwareGl, true);
    const envTex = setupStudioEnvironment(renderer, scene);
    setupEditorialLights(scene);
    const mats = createLuxuryMaterials(renderer, isSoftwareGl);

    const column = new THREE.Group();
    scene.add(column);

    // Single slender central axis rod
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.036, 4.1, 18),
      mats.champagneGold
    );
    column.add(shaft);

    // 4 clean, generously spaced ascending discs (bottom 0 -> top 3)
    const tierGroups: THREE.Group[] = [];
    const tierRadii = [1.45, 1.22, 1.0, 0.78];
    const tierMaterials = [
      mats.burgundyLacquer,
      mats.antiqueBronze,
      mats.ivoryAlabaster,
      mats.champagneGold,
    ];

    for (let i = 0; i < 4; i += 1) {
      const tier = new THREE.Group();
      const y = -1.38 + i * 0.96;
      tier.position.y = y;

      const disc = new THREE.Mesh(
        new THREE.CylinderGeometry(tierRadii[i], tierRadii[i] * 0.96, 0.12, 56),
        tierMaterials[i]
      );
      tier.add(disc);

      const bevel = new THREE.Mesh(
        new THREE.TorusGeometry(tierRadii[i], 0.022, 14, 72),
        mats.champagneGold
      );
      bevel.rotation.x = Math.PI / 2;
      tier.add(bevel);

      // Single crisp orbiting marker showing current stage position
      const marker = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.11, 0),
        mats.illuminatedCore
      );
      const markerAngle = (i / 4) * Math.PI * 2 + 0.6;
      marker.position.set(
        Math.cos(markerAngle) * (tierRadii[i] + 0.2),
        0.16,
        Math.sin(markerAngle) * (tierRadii[i] + 0.2)
      );
      marker.name = 'marker';
      tier.add(marker);

      column.add(tier);
      tierGroups.push(tier);
    }

    // Minimal apex jewel floating cleanly above top tier
    const crown = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), mats.crystalGlass);
    crown.position.y = 2.08;
    column.add(crown);
    const crownCore = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), mats.illuminatedCore);
    crownCore.position.y = 2.08;
    column.add(crownCore);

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
      const h = container.clientHeight || 280;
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

    const update = (dt: number) => {
      column.rotation.y = elapsed * 0.16;
      crown.rotation.y = -elapsed * 0.4;

      tierGroups.forEach((tier, idx) => {
        const active = idx === stageRef.current;
        const targetScale = active ? 1.14 : 0.94;
        const s = THREE.MathUtils.damp(tier.scale.x, targetScale, 4.8, dt);
        tier.scale.set(s, active ? 1.25 : 0.92, s);
        const marker = tier.getObjectByName('marker');
        if (marker) {
          marker.visible = active;
          marker.rotation.y = elapsed * 1.4;
        }
      });
    };

    update(0.6);
    renderer.render(scene, camera);

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      if (inView) {
        elapsed += dt;
        update(dt);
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
        <svg viewBox="0 0 240 280" className="w-full max-w-[200px] opacity-85">
          <line x1="120" y1="24" x2="120" y2="256" stroke="#C5A46D" strokeWidth="1" />
          {[0, 1, 2, 3].map((i) => {
            const y = 216 - i * 54;
            const rx = 74 - i * 11;
            const active = i === activeStage;
            return (
              <ellipse
                key={i}
                cx="120"
                cy={y}
                rx={rx}
                ry="11"
                fill={active ? '#C5A46D' : 'none'}
                fillOpacity={active ? 0.35 : 0}
                stroke="#DFC89D"
                strokeWidth={active ? 1.8 : 1}
              />
            );
          })}
        </svg>
      </div>
    );
  }

  return <div ref={mountRef} className={`w-full h-full select-none ${className}`} aria-hidden="true" />;
}
