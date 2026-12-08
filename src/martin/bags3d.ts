import {
  AmbientLight,
  Box3,
  DirectionalLight,
  Group,
  HemisphereLight,
  MathUtils,
  LinearFilter,
  LinearMipmapLinearFilter,
  type Texture,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
  type Material,
  type Object3D,
  type Mesh,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { bagRenderSize } from "./render-quality";

type ReadyModel = { pivot: Group; height: number };

function createBagStage(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
    preserveDrawingBuffer: true,
  });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setPixelRatio(1);
  renderer.setClearColor(0x000000, 0);
  renderer.autoClear = false;
  const scene = new Scene();
  scene.add(new HemisphereLight(0xffffff, 0xe7e2da, 0.4));
  scene.add(new AmbientLight(0xffffff, 0.62));
  const key = new DirectionalLight(0xffffff, 1.05);
  key.position.set(1.6, 2.4, 3.2);
  scene.add(key);
  const fill = new DirectionalLight(0xffffff, 0.35);
  fill.position.set(-2, 0.4, 1.6);
  scene.add(fill);
  const camera = new PerspectiveCamera(28, 1, 0.01, 20);
  const loader = new GLTFLoader();
  const ready = new Map<string, ReadyModel>();
  const loading = new Map<string, Promise<void>>();

  function fit(url: string) {
    const existing = loading.get(url);
    if (existing) return existing;
    const job = new Promise<void>((resolve) => {
      loader.load(url, (gltf) => {
        const root = gltf.scene;
        const pivot = new Group();
        const bounds = new Box3().setFromObject(root);
        const center = bounds.getCenter(new Vector3());
        const height = bounds.getSize(new Vector3()).y;
        root.position.sub(center);
        pivot.add(root);
        root.traverse((obj: Object3D) => {
          const mesh = obj as Mesh;
          if (!mesh.isMesh || !mesh.material) return;
          const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const material of list) {
            const shaded = material as Material & Record<string, Texture | undefined>;
            for (const name of ["map", "normalMap", "roughnessMap", "metalnessMap", "emissiveMap"]) {
              const map = shaded[name];
              if (!map?.isTexture) continue;
              map.anisotropy = renderer.capabilities.getMaxAnisotropy();
              map.magFilter = LinearFilter;
              map.minFilter = LinearMipmapLinearFilter;
              map.generateMipmaps = true;
              map.needsUpdate = true;
            }
          }
        });
        ready.set(url, { pivot, height });
        resolve();
      }, undefined, () => { loading.delete(url); resolve(); });
    });
    loading.set(url, job);
    return job;
  }

  return {
    preload(urls: string[]) {
      return Promise.all(urls.map((url) => fit(url))).then(() => undefined);
    },
    has(url: string) {
      return ready.has(url);
    },
    renderOne(url: string, rx: number, ry: number, rz: number, w: number, h: number, padding = 1) {
      const model = ready.get(url);
      if (!model || w < 2 || h < 2) return false;
      // Reuse one growing GPU buffer instead of reallocating it for every bag.
      if (canvas.width < w || canvas.height < h) renderer.setSize(Math.max(w, canvas.width), Math.max(h, canvas.height), false);
      renderer.setViewport(0, 0, w, h);
      renderer.setScissor(0, 0, w, h);
      renderer.setScissorTest(true);
      renderer.clear();
      model.pivot.rotation.set(MathUtils.degToRad(-rx), MathUtils.degToRad(-ry), MathUtils.degToRad(-rz));
      scene.add(model.pivot);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const turn = Math.abs(((ry % 360) + 360) % 360);
      const fromFlat = Math.min(turn % 180, 180 - (turn % 180));
      const widen = Math.sin(MathUtils.degToRad(fromFlat));
      const dist = (model.height * 0.5) / Math.tan(MathUtils.degToRad(camera.fov * 0.5)) / (0.78 - widen * 0.18);
      camera.position.set(0, model.height * 0.02, dist * padding);
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
      scene.remove(model.pivot);
      return true;
    },
  };
}

let stage: ReturnType<typeof createBagStage> | null = null;
const painted = new WeakMap<HTMLElement, string>();
let paintGen = 0;
let contextLost = false;
let unavailable = false;

function viewFor(el: HTMLElement) {
  const host = el.classList.contains("bag") ? el : el.parentElement;
  if (!host) return null;
  let canvas = host.querySelector<HTMLCanvasElement>(":scope > canvas.bag-gl");
  if (!canvas) {
    if (getComputedStyle(host).position === "static") host.style.position = "relative";
    canvas = document.createElement("canvas");
    canvas.className = "bag-gl";
    canvas.style.animationDelay = `${-((el.dataset.bagView?.length ?? 1) * 0.17) % 5}s`;
    host.appendChild(canvas);
  }
  return canvas;
}

function copyRender(
  canvas: HTMLCanvasElement,
  url: string,
  rx: number,
  ry: number,
  rz: number,
) {
  if (!stage || contextLost) return "miss";
  // Rotating hero bags need transparent space outside their unrotated bounds.
  // Match the expanded CSS canvas with camera distance to retain apparent size.
  const padding = canvas.parentElement?.classList.contains("bag") ? 1.7 : 1;
  // Match the backing buffer to the expanded CSS surface and Retina displays.
  // Grow in stable buckets; never lower resolution during scroll/rotation.
  const { width: w, height: h } = bagRenderSize(canvas.clientHeight, window.devicePixelRatio, canvas.height === 150 ? 0 : canvas.height);
  const key = `${paintGen}|${url}|${rx.toFixed(1)}|${ry.toFixed(1)}|${rz.toFixed(1)}|${w}x${h}|${padding}`;
  if (painted.get(canvas) === key) return "hit";
  const gl = document.querySelector<HTMLCanvasElement>(".bag-stage");
  if (!gl) return "miss";
  const drew = stage.renderOne(url, rx, ry, rz, w, h, padding);
  if (!drew) return "miss";
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "miss";
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(gl, 0, gl.height - h, w, h, 0, 0, w, h);
  painted.set(canvas, key);
  return "drew";
}

export function tickBags() {
  if (!stage || contextLost) return;
  let drawn = 0;
  const bags = [...document.querySelectorAll<HTMLElement>(".bag[data-bag-view]")];
  bags.sort((a, b) => Number(a.dataset.bagPri ?? "9") - Number(b.dataset.bagPri ?? "9"));
  for (const el of bags) {
    const url = el.dataset.bagView;
    const opacity = Number(el.dataset.bagOpacity ?? "0");
    if (!url || opacity < 0.03 || !stage.has(url)) continue;
    // Never spend GPU time on bags beyond the viewport.
    const rect = el.getBoundingClientRect();
    if (rect.right < 0 || rect.left > innerWidth || rect.bottom < 0 || rect.top > innerHeight) continue;
    const view = viewFor(el);
    if (!view) continue;
    const drew = copyRender(view, url, Number(el.dataset.rx ?? "0"), Number(el.dataset.ry ?? "0"), Number(el.dataset.rz ?? "0"));
    if (drew !== "miss") {
      view.style.opacity = "1"; // parent already controls the fade
      el.dataset.model = "on";
    }
    if (drew === "drew" && ++drawn >= 2) return;
  }

  for (const img of document.querySelectorAll<HTMLImageElement>('img[data-card-render]')) {
    const url = img.dataset.bagView;
    const rect = img.getBoundingClientRect();
    const visible = img.dataset.cardRender === "on" && rect.width > 2 && rect.height > 2 && rect.right > 0 && rect.left < innerWidth && rect.bottom > -80 && rect.top < innerHeight + 240;
    if (!url || !stage.has(url)) {
      delete img.dataset.model;
      continue;
    }
    if (!visible) continue;
    const view = viewFor(img);
    if (!view) continue;
    const drew = copyRender(view, url, Number(img.dataset.rx ?? "0"), Number(img.dataset.ry ?? "0"), 0);
    if (drew !== "miss") { img.style.transform = ""; img.dataset.model = "on"; }
    else delete img.dataset.model;
    if (drew === "drew" && ++drawn >= 2) return;
  }

}

function getStage() {
  if (stage || unavailable) return stage;
  const canvas = document.createElement("canvas");
  canvas.className = "bag-stage";
  document.body.appendChild(canvas);
  try { stage = createBagStage(canvas); }
  catch { canvas.remove(); unavailable = true; return null; }
  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    contextLost = true;
    document.querySelectorAll<HTMLElement>(".bag[data-model], img[data-card-render][data-model]").forEach(el => delete el.dataset.model);
  });
  canvas.addEventListener("webglcontextrestored", () => {
    contextLost = false;
    paintGen++;
    requestAnimationFrame(tickBags);
  });
  window.addEventListener("resize", () => { paintGen++; }, { passive: true });
  return stage;
}

export async function ensureBagStage(urls: string[]) {
  if (typeof document === "undefined") return;
  const current = getStage();
  if (!current) return;
  // Publish each finished model immediately rather than waiting for every neighbor.
  await Promise.all(urls.map(async url => {
    await current.preload([url]);
    requestAnimationFrame(tickBags);
  }));
}

