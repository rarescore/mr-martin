import {
  CanvasTexture,
  ClampToEdgeWrapping,
  Group,
  LinearFilter,
  LinearMipmapLinearFilter,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Raycaster,
  Scene,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector2,
  WebGLRenderer,
  BufferGeometry,
  Float32BufferAttribute,
  type Material,
} from "three";
import type { Reel } from "./data";

const FRAME = 9 / 16;

type Mode = "drag" | "coast" | "glide" | "hold" | "idle";

export type ReelStage = {
  dispose: () => void;
  setPaused: (paused: boolean) => void;
  setHolding: (holding: boolean) => void;
  setInView: (inView: boolean) => void;
  next: () => void;
  prev: () => void;
  getActiveTime: () => number;
  seekActive: (time: number) => void;
};

type Options = {
  reels: readonly Reel[];
  onActive: (index: number) => void;
  onOpen: (index: number) => void;
};

function wrapPi(angle: number) {
  const tau = Math.PI * 2;
  let value = ((angle % tau) + tau) % tau;
  if (value > Math.PI) value -= tau;
  return value;
}

function curvedPanel(width: number, height: number, sag: number, segX: number, segY: number) {
  const radius = (width * width) / (8 * sag) + sag / 2;
  const sweep = 2 * Math.asin(Math.min(0.999, width / (2 * radius)));
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const stride = segX + 1;
  for (let y = 0; y <= segY; y++) {
    const v = y / segY;
    const py = (0.5 - v) * height;
    for (let x = 0; x <= segX; x++) {
      const u = x / segX;
      const theta = (u - 0.5) * sweep;
      const sin = Math.sin(theta);
      const cos = Math.cos(theta);
      const px = sin * radius;
      const pz = cos * radius - (radius - sag);
      positions.push(px, py, pz);
      const len = Math.hypot(sin, cos) || 1;
      normals.push(sin / len, 0, cos / len);
      uvs.push(u, 1 - v);
    }
  }
  for (let y = 0; y < segY; y++) {
    for (let x = 0; x < segX; x++) {
      const a = y * stride + x;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, c, d, a, d, b);
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geo.setAttribute("normal", new Float32BufferAttribute(normals, 3));
  geo.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeBoundingSphere();
  return geo;
}

type Box = { x: number; y: number; w: number; h: number };

function contentBox(data: Uint8ClampedArray, width: number, height: number): Box {
  const dark = (index: number) => data[index] < 22 && data[index + 1] < 22 && data[index + 2] < 22;
  const rowDark = (y: number) => {
    let samples = 0;
    let hits = 0;
    for (let x = 0; x < width; x += 4) {
      samples += 1;
      if (dark((y * width + x) * 4)) hits += 1;
    }
    return hits / samples > 0.92;
  };
  const colDark = (x: number) => {
    let samples = 0;
    let hits = 0;
    for (let y = 0; y < height; y += 4) {
      samples += 1;
      if (dark((y * width + x) * 4)) hits += 1;
    }
    return hits / samples > 0.92;
  };
  let top = 0;
  while (top < height * 0.46 && rowDark(top)) top += 1;
  let bottom = height - 1;
  while (bottom > height * 0.54 && rowDark(bottom)) bottom -= 1;
  let left = 0;
  while (left < width * 0.46 && colDark(left)) left += 1;
  let right = width - 1;
  while (right > width * 0.54 && colDark(right)) right -= 1;
  const minBar = Math.round(Math.min(width, height) * 0.06);
  if (top < minBar) top = 0;
  if (height - 1 - bottom < minBar) bottom = height - 1;
  if (left < minBar) left = 0;
  if (width - 1 - right < minBar) right = width - 1;
  return { x: left, y: top, w: Math.max(1, right - left + 1), h: Math.max(1, bottom - top + 1) };
}

function measureSource(source: CanvasImageSource, sw: number, sh: number): Box {
  const scale = Math.min(1, 240 / sw);
  const pw = Math.max(1, Math.round(sw * scale));
  const ph = Math.max(1, Math.round(sh * scale));
  const probe = document.createElement("canvas");
  probe.width = pw;
  probe.height = ph;
  const ctx = probe.getContext("2d", { willReadFrequently: true });
  if (!ctx) return { x: 0, y: 0, w: sw, h: sh };
  ctx.drawImage(source, 0, 0, pw, ph);
  const box = contentBox(ctx.getImageData(0, 0, pw, ph).data, pw, ph);
  return {
    x: Math.round(box.x / scale),
    y: Math.round(box.y / scale),
    w: Math.max(1, Math.round(box.w / scale)),
    h: Math.max(1, Math.round(box.h / scale)),
  };
}

function mapFrame(texture: Texture, box: Box, imageW: number, imageH: number) {
  const u0 = box.x / imageW;
  const vTop = box.y / imageH;
  const du = box.w / imageW;
  const dv = box.h / imageH;
  const contentAspect = box.w / box.h;
  let repeatX = du;
  let repeatY = dv;
  let offsetX = u0;
  let offsetY = 1 - (vTop + dv);
  if (contentAspect > FRAME) {
    const keep = du * (FRAME / contentAspect);
    offsetX += (du - keep) / 2;
    repeatX = keep;
  } else {
    const keep = dv * (contentAspect / FRAME);
    offsetY += (dv - keep) / 2;
    repeatY = keep;
  }
  texture.repeat.set(repeatX, repeatY);
  texture.offset.set(offsetX, offsetY);
  texture.wrapS = ClampToEdgeWrapping;
  texture.wrapT = ClampToEdgeWrapping;
  texture.needsUpdate = true;
}

function shadeMaterial(map: Texture) {
  const material = new MeshBasicMaterial({
    map,
    transparent: true,
    toneMapped: false,
    depthWrite: true,
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uRadius = { value: 0.046 };
    shader.uniforms.uAspect = { value: FRAME };
    shader.uniforms.uDim = { value: 0 };
    shader.fragmentShader =
      "uniform float uRadius;\nuniform float uAspect;\nuniform float uDim;\n" + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <map_fragment>",
      `#include <map_fragment>
      diffuseColor.a = 1.0;
      diffuseColor.rgb *= mix(1.0, 0.7, uDim);
      {
        vec2 p = (vMapUv - 0.5) * vec2(uAspect, 1.0);
        vec2 b = vec2(uAspect, 1.0) * 0.5 - vec2(uRadius);
        vec2 q = abs(p) - b;
        float sdf = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
        float aa = max(fwidth(sdf), 0.0015);
        diffuseColor.a *= 1.0 - smoothstep(-aa, aa, sdf);
      }`,
    );
    material.userData.shader = shader;
  };
  material.customProgramCacheKey = () => "reel-curved-v2";
  return material;
}

function placeholderTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 4;
  canvas.height = 4;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#f4efe4";
    ctx.fillRect(0, 0, 4, 4);
  }
  const texture = new Texture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function mountReelStage(canvas: HTMLCanvasElement, options: Options): ReelStage {
  const { reels, onActive, onOpen } = options;
  const count = reels.length;
  const slot = (Math.PI * 2) / count;
  const radius = 2.35;
  const chord = 2 * radius * Math.sin((slot * 0.8) / 2);
  const height = chord * (16 / 9);
  const sag = chord * 0.16;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.05, 80);
  const raycaster = new Raycaster();
  const pointer = new Vector2();
  const blank = placeholderTexture();
  const geometry = curvedPanel(chord, height, sag, 56, 48);
  const loader = new TextureLoader();
  const posters: Texture[] = reels.map(() => blank);
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const meshes: Mesh[] = [];
  const pivots: Group[] = [];
  for (let i = 0; i < count; i++) {
    const mesh = new Mesh(geometry, shadeMaterial(blank));
    mesh.userData.index = i;
    mesh.position.z = radius;
    const pivot = new Group();
    pivot.add(mesh);
    scene.add(pivot);
    meshes.push(mesh);
    pivots.push(pivot);
  }

  reels.forEach((reel, index) => {
    loader.load(reel.poster, (texture) => {
      const image = texture.image as HTMLImageElement;
      const sw = image.naturalWidth || image.width || 0;
      const sh = image.naturalHeight || image.height || 0;
      texture.colorSpace = SRGBColorSpace;
      texture.anisotropy = maxAniso;
      texture.minFilter = LinearMipmapLinearFilter;
      texture.magFilter = LinearFilter;
      texture.generateMipmaps = true;
      if (sw && sh) mapFrame(texture, measureSource(image, sw, sh), sw, sh);
      posters[index] = texture;
      const mesh = meshes[index];
      if (mesh && mesh.userData.live !== true) {
        (mesh.material as MeshBasicMaterial).map = texture;
      }
    });
  });

  const video = document.createElement("video");
  video.muted = true;
  video.loop = false;
  video.playsInline = true;
  video.preload = "none";
  video.setAttribute("playsinline", "");
  video.setAttribute("aria-hidden", "true");
  video.tabIndex = -1;
  video.style.cssText =
    "position:fixed;left:-9999px;top:0;width:270px;height:480px;opacity:0.02;pointer-events:none";
  document.body.appendChild(video);
  video.addEventListener("ended", () => advance());
  const frameCanvas = document.createElement("canvas");
  const frameCtx = frameCanvas.getContext("2d", { alpha: false });
  const frameTex = new CanvasTexture(frameCanvas);
  frameTex.colorSpace = SRGBColorSpace;
  frameTex.minFilter = LinearFilter;
  frameTex.magFilter = LinearFilter;
  frameTex.generateMipmaps = false;

  function paintVideo() {
    if (!frameCtx || video.readyState < 2) return false;
    const nativeWidth = video.videoWidth;
    const nativeHeight = video.videoHeight;
    if (!nativeWidth || !nativeHeight) return false;
    const mobile = window.matchMedia("(max-width: 760px)").matches;
    const scale = mobile ? Math.min(1, 640 / Math.max(nativeWidth, nativeHeight)) : 1;
    const w = Math.max(1, Math.round(nativeWidth * scale));
    const h = Math.max(1, Math.round(nativeHeight * scale));
    if (frameCanvas.width !== w || frameCanvas.height !== h) {
      frameCanvas.width = w;
      frameCanvas.height = h;
    }
    frameTex.repeat.set(1, 1);
    frameTex.offset.set(0, 0);
    frameTex.wrapS = ClampToEdgeWrapping;
    frameTex.wrapT = ClampToEdgeWrapping;
    frameCtx.setTransform(1, 0, 0, 1, 0, 0);
    frameCtx.clearRect(0, 0, w, h);
    const videoAspect = nativeWidth / nativeHeight;
    const frameAspect = w / h;
    let sx = 0;
    let sy = 0;
    let sw = nativeWidth;
    let sh = nativeHeight;
    if (videoAspect > frameAspect) {
      sw = nativeHeight * frameAspect;
      sx = (nativeWidth - sw) / 2;
    } else if (videoAspect < frameAspect) {
      sh = nativeWidth / frameAspect;
      sy = (nativeHeight - sh) / 2;
    }
    frameCtx.drawImage(video, sx, sy, sw, sh, 0, 0, w, h);
    frameTex.needsUpdate = true;
    return true;
  }

  let angle = 0;
  let velocity = 0;
  let target = 0;
  let mode: Mode = "hold";
  let holdUntil = performance.now() + (reduced ? 1e15 : 12000);
  let paused = false;
  let holding = false;
  let inView = false;
  let running = false;
  let raf = 0;
  let last = performance.now();
  let active = 0;
  let live = -1;
  let disposed = false;
  let stepLock = 0;

  function armHold(now: number) {
    mode = "hold";
    const reel = reels[active];
    const same = Boolean(reel?.src) && video.dataset.reel === reel.id && Number.isFinite(video.duration) && video.duration > 0;
    const left = same ? Math.max(0.6, video.duration - video.currentTime) * 1000 : 8000;
    holdUntil = now + (paused || reduced ? 1e15 : Math.min(12000, left));
  }

  function advance() {
    if (disposed || paused || reduced || holding) return;
    if (mode === "drag" || mode === "glide" || mode === "coast") return;
    const now = performance.now();
    if (now < stepLock) return;
    stepLock = now + 500;
    goToIndex(nearest().index + 1);
  }

  function pxPerRad() {
    const dist = camera.position.z - radius;
    const worldPerRad = radius;
    const viewHeight = 2 * Math.tan((camera.fov * Math.PI) / 360) * Math.max(dist, 0.2);
    const pxPerWorld = canvas.clientHeight / Math.max(viewHeight, 0.001);
    return worldPerRad * pxPerWorld;
  }

  function resize() {
    const width = canvas.clientWidth;
    const heightPx = canvas.clientHeight;
    if (width < 2 || heightPx < 2) return;
    const aspect = width / heightPx;
    const narrow = aspect < 0.9;
    camera.fov = narrow ? 52 : 48;
    camera.aspect = aspect;
    const frac = narrow ? 0.62 : 0.68;
    const dist = height / (frac * 2 * Math.tan((camera.fov * Math.PI) / 360));
    camera.position.set(0, height * (narrow ? 0.12 : 0.14), radius + dist);
    camera.lookAt(0, -height * 0.04, 0);
    camera.updateProjectionMatrix();
    const dpr = Math.min(window.devicePixelRatio || 1, narrow ? 1.25 : 1.5);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, heightPx, false);
    const rect = canvas.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < window.innerHeight && rect.height > 2) {
      inView = true;
      if (!running) start();
    } else if (!running) {
      layout();
      renderer.render(scene, camera);
    }
  }

  function nearest() {
    let best = 0;
    let bestAbs = Infinity;
    for (let i = 0; i < count; i++) {
      const rel = Math.abs(wrapPi(i * slot - angle));
      if (rel < bestAbs) {
        bestAbs = rel;
        best = i;
      }
    }
    return { index: best, delta: bestAbs };
  }

  function goToIndex(index: number) {
    const rel = wrapPi(index * slot - angle);
    target = angle + rel;
    velocity = 0;
    mode = "glide";
  }

  function syncVideo(index: number, shouldPlay: boolean) {
    const mesh = meshes[index];
    const material = mesh.material as MeshBasicMaterial;
    const reel = reels[index];
    if (!shouldPlay || !reel?.src) {
      if (live !== -1) {
        video.pause();
        live = -1;
      }
      if (mesh.userData.live) {
        mesh.userData.live = false;
        material.map = posters[index];
      }
      return;
    }
    if (video.dataset.reel !== reel.id) {
      video.dataset.reel = reel.id;
      video.poster = reel.poster;
      video.src = reel.src;
      if (frameCtx && frameCanvas.width > 0) frameCtx.clearRect(0, 0, frameCanvas.width, frameCanvas.height);
      video.addEventListener(
        "loadedmetadata",
        () => {
          if (mode === "hold") armHold(performance.now());
        },
        { once: true },
      );
    }
    mesh.userData.live = true;
    if (live !== index) {
      live = index;
      const useVideo = () => {
        if (!paintVideo()) return;
        const current = meshes[index];
        if (!current) return;
        const mat = current.material as MeshBasicMaterial;
        if (mat.map !== frameTex) mat.map = frameTex;
      };
      if (video.readyState >= 2) useVideo();
      else video.addEventListener("playing", useVideo, { once: true });
    }
    if (video.paused) void video.play().catch(() => {});
  }

  function layout() {
    const { index, delta } = nearest();
    if (index !== active) {
      meshes.forEach((mesh) => {
        mesh.userData.live = false;
        const material = mesh.material as MeshBasicMaterial;
        material.map = posters[mesh.userData.index as number];
      });
      active = index;
      onActive(index);
    }
    const spinning = Math.abs(velocity) > slot * 1.15 || mode === "drag";
    const play = inView && !holding && !spinning && delta < slot * 0.45;
    for (let i = 0; i < count; i++) {
      const mesh = meshes[i];
      const pivot = pivots[i];
      const rel = wrapPi(i * slot - angle);
      pivot.rotation.y = rel;
      const proximity = 1 - MathUtils.smoothstep(Math.abs(rel), slot * 0.12, slot * 1.35);
      const scale = 1 + proximity * 0.06;
      mesh.scale.setScalar(scale);
      mesh.position.z = radius + proximity * 0.05;
      const dim = MathUtils.clamp(Math.abs(rel) / (slot * 2.5), 0, 1);
      const shader = (mesh.material as MeshBasicMaterial).userData.shader as
        | { uniforms: { uDim: { value: number } } }
        | undefined;
      if (shader) shader.uniforms.uDim.value = dim * (1 - proximity * 0.85);
      if (i !== index) {
        mesh.userData.live = false;
        const material = mesh.material as MeshBasicMaterial;
        if (material.map !== posters[i]) material.map = posters[i];
      }
    }
    syncVideo(index, play);
  }

  function step(dt: number, now: number) {
    if (mode === "coast") {
      angle += velocity * dt;
      velocity *= Math.exp(-3.4 * dt);
      if (Math.abs(velocity) < 0.28) {
        target = Math.round(angle / slot) * slot;
        mode = "glide";
      }
    } else if (mode === "glide") {
      const before = angle;
      angle = MathUtils.damp(angle, target, 8, dt);
      velocity = (angle - before) / Math.max(dt, 0.001);
      if (Math.abs(target - angle) < 0.0015) {
        angle = target;
        velocity = 0;
        armHold(now);
      }
    } else if (mode === "hold") {
      velocity = 0;
      if (!paused && !reduced && !holding && now > holdUntil) advance();
    } else if (mode === "idle") {
      target = Math.round(angle / slot) * slot;
      mode = "glide";
    }
    layout();
    if (live >= 0) paintVideo();
    renderer.render(scene, camera);
  }

  function frame(now: number) {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.034, (now - last) / 1000);
    last = now;
    if (!inView || document.hidden) return;
    step(dt, now);
  }

  function start() {
    if (running || disposed) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(raf);
    video.pause();
  }

  let dragging = false;
  let moved = 0;
  let lastX = 0;
  const samples: { x: number; t: number }[] = [];

  function onDown(event: PointerEvent) {
    if (event.button !== 0) return;
    dragging = true;
    moved = 0;
    mode = "drag";
    velocity = 0;
    lastX = event.clientX;
    samples.length = 0;
    samples.push({ x: event.clientX, t: performance.now() });
    canvas.setPointerCapture(event.pointerId);
  }

  function onMove(event: PointerEvent) {
    if (!dragging) return;
    const dx = event.clientX - lastX;
    moved += Math.abs(dx);
    lastX = event.clientX;
    samples.push({ x: event.clientX, t: performance.now() });
    if (samples.length > 5) samples.shift();
    angle -= dx / pxPerRad();
  }

  function onUp(event: PointerEvent) {
    if (!dragging) return;
    dragging = false;
    if (moved < 8) {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(meshes, false)[0];
      if (hit) {
        const index = hit.object.userData.index as number;
        const rel = wrapPi(index * slot - angle);
        if (Math.abs(rel) < slot * 0.38) onOpen(index);
        else goToIndex(index);
      } else if (!paused && !reduced) {
        armHold(performance.now());
      } else {
        target = Math.round(angle / slot) * slot;
        mode = "glide";
      }
      return;
    }
    const first = samples[0];
    const lastSample = samples[samples.length - 1];
    const dt = Math.max(16, lastSample.t - first.t) / 1000;
    velocity = MathUtils.clamp(-(lastSample.x - first.x) / dt / pxPerRad(), -7.5, 7.5);
    mode = "coast";
  }

  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);

  const resizeObserver = new ResizeObserver(() => resize());
  resizeObserver.observe(canvas);
  resize();
  const rect = canvas.getBoundingClientRect();
  if (rect.width > 2 && rect.bottom > 0 && rect.top < window.innerHeight) {
    inView = true;
    start();
  }

  return {
    setPaused(next) {
      paused = next;
      if (paused) {
        if (mode === "idle") {
          target = Math.round(angle / slot) * slot;
          mode = "glide";
        }
        holdUntil = Infinity;
      } else if (!reduced && !holding && mode === "hold") {
        armHold(performance.now());
      }
    },
    setHolding(next) {
      holding = next;
      if (holding) {
        video.pause();
        live = -1;
        meshes.forEach((mesh) => {
          mesh.userData.live = false;
          const material = mesh.material as MeshBasicMaterial;
          material.map = posters[mesh.userData.index as number];
        });
      }
    },
    setInView(next) {
      inView = next;
      if (next) start();
      else stop();
    },
    next() {
      goToIndex(nearest().index + 1);
    },
    prev() {
      goToIndex(nearest().index - 1);
    },
    getActiveTime() {
      return video.currentTime || 0;
    },
    seekActive(time: number) {
      const reel = reels[active];
      if (!reel?.src) return;
      if (video.dataset.reel !== reel.id) {
        video.dataset.reel = reel.id;
        video.src = reel.src;
      }
      const apply = () => {
        try {
          video.currentTime = time;
        } catch {
          /* not seekable yet */
        }
      };
      if (video.readyState >= 1) apply();
      else video.addEventListener("loadedmetadata", apply, { once: true });
    },
    dispose() {
      disposed = true;
      stop();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      resizeObserver.disconnect();
      video.pause();
      video.remove();
      video.removeAttribute("src");
      video.load();
      frameTex.dispose();
      blank.dispose();
      posters.forEach((texture) => {
        if (texture !== blank) texture.dispose();
      });
      geometry.dispose();
      meshes.forEach((mesh) => (mesh.material as Material).dispose());
      renderer.dispose();
    },
  };
}
