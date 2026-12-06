import { useEffect, useRef, useState } from "react";
import {
  AmbientLight,
  Box3,
  DirectionalLight,
  Group,
  HemisphereLight,
  LinearFilter,
  LinearMipmapLinearFilter,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
  type Material,
  type Mesh,
  type Object3D,
  type Texture,
} from "three";
import { packSlots } from "./pack-layout";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const models = new Map<string, Promise<Object3D>>();

function loadModel(url: string) {
  let job = models.get(url);
  if (!job) {
    job = new Promise((resolve, reject) => {
      new GLTFLoader().load(
        url,
        (gltf) => {
          const root = gltf.scene;
          const box = new Box3().setFromObject(root);
          root.position.sub(box.getCenter(new Vector3()));
          root.userData.size = box.getSize(new Vector3());
          resolve(root);
        },
        undefined,
        () => reject(new Error("model")),
      );
    });
    models.set(url, job);
    void job.catch(() => { models.delete(url); });
  }
  return job;
}

function sharpen(root: Object3D, maxAniso: number) {
  root.traverse((obj) => {
    const mesh = obj as Mesh;
    if (!mesh.isMesh) return;
    const list = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) as Material[];
    list.forEach((material) => {
      const record = material as Material & Record<string, Texture | null | undefined>;
      for (const key of ["map", "normalMap", "roughnessMap", "metalnessMap", "emissiveMap"]) {
        const tex = record[key];
        if (!tex?.isTexture) continue;
        tex.anisotropy = maxAniso;
        tex.magFilter = LinearFilter;
        tex.minFilter = LinearMipmapLinearFilter;
        tex.generateMipmaps = true;
        tex.needsUpdate = true;
      }
    });
  });
}


export function ProductView({ url, count, name, poster }: { url: string; count: number; name: string; poster: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [readyKey, setReadyKey] = useState("");
  const packRef = useRef(count);
  const changePack = useRef<((next: number) => void) | null>(null);
  useEffect(() => { packRef.current = count; changePack.current?.(count); }, [count]);
  const renderKey = `${url}|${count}`;
  const label =
    count === 1 ? `${name}. Drag to look around the bag.` : `${count} bags of ${name}. Drag to look around.`;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setReadyKey("");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: WebGLRenderer;
    try { renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" }); }
    catch { return; }
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(3, Math.max(2, window.devicePixelRatio || 1)));
    const scene = new Scene();
    scene.add(new HemisphereLight(0xffffff, 0xe7e2da, 0.55));
    scene.add(new AmbientLight(0xffffff, 0.45));
    const key = new DirectionalLight(0xffffff, 1.15);
    key.position.set(1.8, 2.6, 3.4);
    scene.add(key);
    const fill = new DirectionalLight(0xfff4e4, 0.38);
    fill.position.set(-2.2, 0.6, 1.4);
    scene.add(fill);
    const camera = new PerspectiveCamera(28, 1, 0.01, 80);
    const rig = new Group();
    scene.add(rig);
    let dead = false;
    let frame = 0;
    let currentCount = packRef.current;
    let yaw = 0.06;
    let pitch = 0;
    let spin = currentCount === 1 && !reduce;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let dist = 3;
    let lastFrame = 0;
    let lost = false;
    let published = false;
    let dirty = true;
    let lastWidth = 0;
    let lastHeight = 0;
    let lastDpr = 0;

    function fit() {
      const width = canvas!.clientWidth;
      const height = canvas!.clientHeight;
      if (width < 2 || height < 2 || rig.children.length === 0) return;
      const dpr = Math.min(3, Math.max(2, window.devicePixelRatio || 1));
      if (width !== lastWidth || height !== lastHeight || dpr !== lastDpr) {
        renderer.setPixelRatio(dpr);
        renderer.setSize(width, height, false);
        lastWidth = width; lastHeight = height; lastDpr = dpr;
      }
      dirty = true;
      camera.aspect = width / height;
      const savedY = rig.rotation.y;
      const savedX = rig.rotation.x;
      rig.rotation.set(0, 0, 0);
      rig.updateMatrixWorld(true);
      const box = new Box3().setFromObject(rig);
      const mid = box.getCenter(new Vector3());
      if (mid.lengthSq() > 0.0001) {
        for (const child of rig.children) child.position.sub(mid);
        rig.updateMatrixWorld(true);
      }
      const size = new Box3().setFromObject(rig).getSize(new Vector3());
      rig.rotation.set(savedX, savedY, 0);
      dist =
        (Math.max(size.y, size.x / Math.max(camera.aspect, 0.2)) * 0.5) /
        Math.tan((camera.fov * Math.PI) / 360) *
        1.18 + size.z * 0.65;
      camera.near = Math.max(0.01, dist / 100);
      camera.far = dist * 12;
      camera.updateProjectionMatrix();
    }

    function loop(now = performance.now()) {
      if (dead || lost) return;
      const elapsed = lastFrame ? Math.min(50, now - lastFrame) : 0;
      lastFrame = now;
      if (spin && !dragging && !document.hidden) yaw += elapsed * 0.00024;
      rig.rotation.y = yaw;
      rig.rotation.x = pitch;
      camera.position.set(0, 0, dist);
      camera.lookAt(0, 0, 0);
      if (!document.hidden && (dirty || (spin && !dragging) || dragging || !published)) {
        renderer.render(scene, camera);
        dirty = false;
        if (rig.children.length && !published) { published = true; setReadyKey(`${url}|${currentCount}`); }
      }
      frame = requestAnimationFrame(loop);
    }

    function onDown(event: PointerEvent) {
      if (event.button !== 0) return;
      dragging = true;
      spin = false;
      lastX = event.clientX;
      lastY = event.clientY;
      canvas!.setPointerCapture(event.pointerId);
    }
    function onMove(event: PointerEvent) {
      if (!dragging) return;
      yaw += (event.clientX - lastX) * 0.01;
      pitch = Math.max(-0.55, Math.min(0.4, pitch + (event.clientY - lastY) * 0.005));
      if (currentCount > 1) { yaw = Math.max(-0.32, Math.min(0.32, yaw)); pitch = Math.max(-0.2, Math.min(0.2, pitch)); }
      lastX = event.clientX;
      lastY = event.clientY;
      dirty = true;
    }
    function onUp() {
      dragging = false;
    }

    function onLost(event: Event) { event.preventDefault(); lost = true; published = false; cancelAnimationFrame(frame); setReadyKey(""); }
    function onRestored() { if (dead) return; lost = false; lastFrame = 0; dirty = true; fit(); if (rig.children.length) loop(); }
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("lostpointercapture", onUp);

    const watch = new ResizeObserver(() => fit());
    watch.observe(canvas);

    loadModel(url)
      .then((source) => {
        if (dead) return;
        const size = source.userData.size as Vector3;
        sharpen(source, renderer.capabilities.getMaxAnisotropy());
        const rebuild = (next: number) => {
          if (dead) return;
          currentCount = next;
          rig.clear();
          // Use a wrapper so the GLTF's center offset is preserved in every clone.
          for (const slot of packSlots(next, size.x || 1, size.y || 1)) {
            const bag = new Group();
            bag.add(source.clone(true));
            bag.position.set(slot.x, slot.y, slot.z);
            bag.rotation.y = slot.ry;
            rig.add(bag);
          }
          yaw = 0.06;
          pitch = 0;
          spin = next === 1 && !reduce;
          dragging = false;
          published = false;
          fit();
        };
        changePack.current = rebuild;
        rebuild(packRef.current);
        loop();
      })
      .catch(() => {
        if (!dead) setReadyKey("");
      });

    return () => {
      dead = true;
      changePack.current = null;
      cancelAnimationFrame(frame);
      watch.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("lostpointercapture", onUp);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      renderer.dispose();
    };
  }, [url]);


  return (
    <div className="product-view">
      {readyKey !== renderKey && <div className="product-model-fallback" style={{gridTemplateRows: `repeat(${Math.ceil(count / (count === 1 ? 1 : count === 12 ? 4 : 3))}, minmax(0, 1fr))`, gridTemplateColumns: `repeat(${count === 1 ? 1 : count === 12 ? 4 : 3}, minmax(0, 1fr))`}}>{Array.from({length: count}, (_, i) => <img key={i} src={poster} alt={i === 0 ? name : ""} />)}</div>}
      <canvas ref={canvasRef} aria-label={label} style={{ visibility: readyKey === renderKey ? "visible" : "hidden" }} />
      {readyKey === renderKey && <p className="product-view-hint">{count === 1 ? "Drag to rotate" : `${count} bags`}</p>}
    </div>
  );
}
