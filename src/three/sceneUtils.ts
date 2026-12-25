import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function hasWebGLSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

export function configureRenderer(
  container: HTMLElement,
  isSoftwareGl: boolean,
  alpha = true
): THREE.WebGLRenderer {
  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    alpha,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(container.clientWidth || 300, container.clientHeight || 300);
  renderer.shadowMap.enabled = false;
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  return renderer;
}

export function setupStudioEnvironment(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene
): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmrem.dispose();
  return envTex;
}

export function setupEditorialLights(scene: THREE.Scene): void {
  const hemi = new THREE.HemisphereLight(0xfaf3e8, 0x3b1a28, 0.72);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xffe9c2, 2.35);
  keyLight.position.set(5, 6, 7);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xd9b3bc, 0.95);
  fillLight.position.set(-6, 2, 4);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xc5a46d, 1.85);
  rimLight.position.set(0, -4, -6);
  scene.add(rimLight);
}

export function createBrushedRoughnessTexture(
  renderer: THREE.WebGLRenderer
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#4a4a4a';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 1) {
      const shade = 52 + Math.floor(Math.sin(y * 0.7) * 14 + Math.random() * 24);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, 256, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
  return tex;
}

export interface LuxuryMaterials {
  champagneGold: THREE.MeshPhysicalMaterial;
  antiqueBronze: THREE.MeshPhysicalMaterial;
  burgundyLacquer: THREE.MeshPhysicalMaterial;
  ivoryAlabaster: THREE.MeshStandardMaterial;
  crystalGlass: THREE.MeshPhysicalMaterial;
  illuminatedCore: THREE.MeshPhysicalMaterial;
  hairlineWire: THREE.MeshStandardMaterial;
  roughnessMap: THREE.CanvasTexture;
}

export function createLuxuryMaterials(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean
): LuxuryMaterials {
  const roughnessMap = createBrushedRoughnessTexture(renderer);

  const champagneGold = new THREE.MeshPhysicalMaterial({
    color: 0xd1b179,
    metalness: 0.94,
    roughness: 0.24,
    roughnessMap,
    clearcoat: 0.35,
    clearcoatRoughness: 0.2,
  });

  const antiqueBronze = new THREE.MeshPhysicalMaterial({
    color: 0x996e68,
    metalness: 0.88,
    roughness: 0.32,
    clearcoat: 0.25,
    clearcoatRoughness: 0.28,
  });

  const burgundyLacquer = new THREE.MeshPhysicalMaterial({
    color: 0x5c2236,
    metalness: 0.14,
    roughness: 0.26,
    clearcoat: 0.92,
    clearcoatRoughness: 0.12,
  });

  const ivoryAlabaster = new THREE.MeshStandardMaterial({
    color: 0xf2e9dc,
    metalness: 0.05,
    roughness: 0.56,
  });

  const crystalGlass = new THREE.MeshPhysicalMaterial({
    color: 0xf8efe1,
    metalness: 0.04,
    roughness: 0.08,
    transmission: isSoftwareGl ? 0 : 0.84,
    transparent: true,
    opacity: isSoftwareGl ? 0.32 : 0.96,
    thickness: 1.2,
    ior: 1.52,
    attenuationColor: new THREE.Color(0xc5a46d),
    attenuationDistance: 2.5,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    depthWrite: false,
  });

  const illuminatedCore = new THREE.MeshPhysicalMaterial({
    color: 0xf9eedb,
    emissive: 0xc5a46d,
    emissiveIntensity: 0.9,
    metalness: 0.08,
    roughness: 0.18,
    clearcoat: 0.85,
  });

  const hairlineWire = new THREE.MeshStandardMaterial({
    color: 0xc5a46d,
    metalness: 0.85,
    roughness: 0.35,
    transparent: true,
    opacity: 0.65,
  });

  return {
    champagneGold,
    antiqueBronze,
    burgundyLacquer,
    ivoryAlabaster,
    crystalGlass,
    illuminatedCore,
    hairlineWire,
    roughnessMap,
  };
}

export function disposeLuxuryMaterials(mats: LuxuryMaterials): void {
  mats.champagneGold.dispose();
  mats.antiqueBronze.dispose();
  mats.burgundyLacquer.dispose();
  mats.ivoryAlabaster.dispose();
  mats.crystalGlass.dispose();
  mats.illuminatedCore.dispose();
  mats.hairlineWire.dispose();
  mats.roughnessMap.dispose();
}

export function disposeObjectTree(root: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>();
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry && typeof mesh.geometry.dispose === 'function') {
      geometries.add(mesh.geometry);
    }
  });
  geometries.forEach((g) => g.dispose());
}

/**
 * Software-WebGL-safe frame pacing using WebGL2 fenceSync so SwiftShader / llvmpipe
 * never starves the browser main thread.
 */
export function scheduleNextFrame(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean,
  cb: () => void,
  registerHandle: (id: number, isTimeout: boolean) => void
): void {
  if (!isSoftwareGl) {
    const id = window.requestAnimationFrame(cb);
    registerHandle(id, false);
    return;
  }

  const gl = renderer.getContext() as WebGL2RenderingContext;
  if (typeof gl.fenceSync === 'function') {
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        const id = window.setTimeout(poll, 6);
        registerHandle(id, true);
      } else {
        if (sync) gl.deleteSync(sync);
        const id = window.setTimeout(cb, 80);
        registerHandle(id, true);
      }
    };
    const id = window.setTimeout(poll, 6);
    registerHandle(id, true);
  } else {
    const id = window.setTimeout(cb, 85);
    registerHandle(id, true);
  }
}
