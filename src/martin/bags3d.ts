import {
  AmbientLight,
  Box3,
  DirectionalLight,
  Group,
  HemisphereLight,
  MathUtils,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
  type Material,
  type Object3D,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export type BagPose = {
  url: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rx: number;
  ry: number;
  rz: number;
  opacity: number;
};

type ReadyModel = { pivot: Group; materials: Material[]; height: number };

export function createBagStage(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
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
        const materials: Material[] = [];
        root.traverse((obj: Object3D) => {
          const mesh = obj as Object3D & { isMesh?: boolean; material?: Material | Material[] };
          if (/seal|gusset/i.test(obj.name) && mesh.isMesh) {
            mesh.material = new MeshStandardMaterial({ color: 0xe6ded0, roughness: 0.6, metalness: 0.02 });
            return;
          }
          if (!mesh.material) return;
          const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          list.forEach((material) => {
            material.transparent = true;
            const shaded = material as Material & {
              roughness?: number;
              map?: { anisotropy: number; needsUpdate: boolean };
              normalMap?: { anisotropy: number; needsUpdate: boolean };
              emissiveMap?: { anisotropy: number; needsUpdate: boolean };
            };
            if (typeof shaded.roughness === "number") shaded.roughness = Math.min(shaded.roughness, 0.42);
            const aniso = renderer.capabilities.getMaxAnisotropy();
            for (const map of [shaded.map, shaded.normalMap, shaded.emissiveMap]) {
              if (!map) continue;
              map.anisotropy = aniso;
              map.needsUpdate = true;
            }
            materials.push(material);
          });
        });
        ready.set(url, { pivot, materials, height });
        resolve();
      }, undefined, () => resolve());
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
    renderOne(url: string, rx: number, ry: number, rz: number, w: number, h: number) {
      const model = ready.get(url);
      if (!model || w < 2 || h < 2) return false;
      renderer.setSize(w, h, false);
      renderer.setScissorTest(false);
      renderer.clear();
      model.materials.forEach((material) => {
        material.opacity = 1;
      });
      model.pivot.rotation.set(MathUtils.degToRad(-rx), MathUtils.degToRad(-ry), MathUtils.degToRad(-rz));
      scene.add(model.pivot);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const turn = Math.abs(((ry % 360) + 360) % 360);
      const fromFlat = Math.min(turn % 180, 180 - (turn % 180));
      const widen = Math.sin(MathUtils.degToRad(fromFlat));
      const dist = (model.height * 0.5) / Math.tan(MathUtils.degToRad(camera.fov * 0.5)) / (0.78 - widen * 0.18);
      camera.position.set(0, model.height * 0.02, dist);
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
      scene.remove(model.pivot);
      return true;
    },
    draw(poses: BagPose[]) {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (width < 2 || height < 2) return;
      if (canvas.width !== Math.floor(width * renderer.getPixelRatio()) || canvas.height !== Math.floor(height * renderer.getPixelRatio())) {
        renderer.setSize(width, height, false);
      }
      renderer.setScissorTest(false);
      renderer.clear();
      renderer.setScissorTest(true);
      for (const pose of poses) {
        const model = ready.get(pose.url);
        if (!model || pose.opacity < 0.03 || pose.w < 2 || pose.h < 2) continue;
        if (model.materials[0] && model.materials[0].opacity !== pose.opacity) {
          model.materials.forEach((material) => {
            material.opacity = pose.opacity;
          });
        }
        model.pivot.rotation.set(
          MathUtils.degToRad(-pose.rx),
          MathUtils.degToRad(-pose.ry),
          MathUtils.degToRad(-pose.rz),
        );
        if (!model.pivot.parent) scene.add(model.pivot);
        const pad = 0.28;
        const dw = pose.w * (1 + pad * 2);
        const dh = pose.h * (1 + pad * 2);
        const dx = pose.x - pose.w * pad;
        const dy = pose.y - pose.h * pad;
        camera.aspect = dw / dh;
        camera.updateProjectionMatrix();
        const dist = ((model.height * 0.5) / Math.tan(MathUtils.degToRad(camera.fov * 0.5)) / 0.86) * (dh / pose.h);
        camera.position.set(0, 0, dist);
        camera.rotation.set(0, 0, 0);
        renderer.setViewport(dx, height - dy - dh, dw, dh);
        renderer.setScissor(dx, height - dy - dh, dw, dh);
        renderer.render(scene, camera);
        scene.remove(model.pivot);
      }
    },
    dispose() {
      renderer.dispose();
      ready.clear();
    },
  };
}

let stage: ReturnType<typeof createBagStage> | null = null;
const painted = new WeakMap<HTMLElement, string>();
let paintGen = 0;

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
  cssW = 420,
  cssH = 680,
) {
  if (!stage) return;
  const w = 720;
  const h = 1160;
  const key = `${paintGen}|${url}|${rx.toFixed(1)}|${ry.toFixed(1)}|${rz.toFixed(1)}|${w}x${h}`;
  if (painted.get(canvas) === key) return;
  const gl = document.querySelector<HTMLCanvasElement>(".bag-stage");
  if (!gl) return;
  const drew = stage.renderOne(url, rx, ry, rz, w, h);
  if (!drew) return;
  painted.set(canvas, key);
  if (canvas.width !== gl.width) canvas.width = gl.width;
  if (canvas.height !== gl.height) canvas.height = gl.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(gl, 0, 0);
}

export function tickBags() {
  if (!stage) return;
  const nodes = document.querySelectorAll<HTMLElement>(".bag[data-bag-view]");
  nodes.forEach((el) => {
    const url = el.dataset.bagView;
    if (!url || !stage?.has(url)) return;
    if (el.dataset.model !== "on") el.dataset.model = "on";
    el.querySelectorAll(":scope > .bag-spin").forEach((node) => node.remove());
    const opacity = Number(el.dataset.bagOpacity ?? "1");
    const view = viewFor(el);
    if (view) view.style.opacity = opacity < 0.03 ? "0" : String(opacity);
    if (opacity < 0.03 || !view) return;
    copyRender(
      view,
      url,
      Number(el.dataset.rx ?? "0"),
      Number(el.dataset.ry ?? "0"),
      Number(el.dataset.rz ?? "0"),
      el.offsetWidth,
      el.offsetHeight,
    );
  });
}

function paintStill(el: HTMLElement, url: string) {
  const view = viewFor(el);
  if (!view) return;
  view.style.opacity = "1";
  copyRender(view, url, 0, 0, 0);
}

function paintStills() {
  if (!stage) return;
  document.querySelectorAll<HTMLElement>("img[data-bag-view]").forEach((el) => {
    const url = el.dataset.bagView;
    if (!url || !stage?.has(url)) return;
    if (el.dataset.bagOpacity === "0") {
      const view = viewFor(el);
      if (view) view.style.opacity = "0";
      return;
    }
    const rect = el.getBoundingClientRect();
    if (rect.width < 2) return;
    el.dataset.model = "on";
    const view = viewFor(el);
    if (view) view.style.opacity = "1";
    paintStill(el, url);
  });
}

export function ensureBagStage(urls: string[]) {
  if (typeof document === "undefined") return;
  if (!stage) {
    const canvas = document.createElement("canvas");
    canvas.className = "bag-stage";
    document.body.appendChild(canvas);
    stage = createBagStage(canvas);
    window.addEventListener("resize", () => { paintGen += 1; }, { passive: true });
    let stillTimer = 0;
    window.addEventListener(
      "scroll",
      () => {
        window.clearTimeout(stillTimer);
        stillTimer = window.setTimeout(paintStills, 140);
      },
      { passive: true },
    );
  }
  stage.preload(urls).then(() => {
    paintStills();
    tickBags();
  });
}
