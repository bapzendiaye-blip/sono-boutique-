import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

import { liquidMaterial } from "./liquid-material";
import { dotTexture, paintBackground, paintCard, paintCardBack, shineTexture, type CardContent } from "./textures";

export type ShowroomItem = CardContent & { image: string | null };

type Options = {
  container: HTMLElement;
  tooltip: HTMLElement;
  items: ShowroomItem[];
  brand: string;
  onHover: (index: number | null) => void;
  onSelect: (index: number | null) => void;
  onReady: () => void;
};

export type ShowroomApi = {
  step: (direction: 1 | -1) => void;
  clearSelection: () => void;
  zoom: (factor: number) => void;
  reset: () => void;
  setPaused: (paused: boolean) => void;
  dispose: () => void;
};

const CARD_W = 1.46;
const CARD_H = 1.89;
const PALETTE = [0xf2c572, 0x8b7cff, 0x5ee6d0, 0xff8fa8];
const PHI = 1.3;

const damp = THREE.MathUtils.damp;
const clamp = THREE.MathUtils.clamp;
const wrapAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const easeInOut = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const easeOutBack = (k: number) => 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2);

function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

export function createShowroom(options: Options): ShowroomApi {
  const { container, tooltip, items, brand, onHover, onSelect, onReady } = options;
  const coarse = window.matchMedia("(pointer: coarse)").matches || container.clientWidth < 768;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let disposed = false;

  /* ---------- Rendu, caméra, lumières douces ---------- */
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, coarse ? 1.5 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.transmissionResolutionScale = 0.75;
  const canvas = renderer.domElement;
  canvas.style.cssText = "display:block;width:100%;height:100%;opacity:0;transition:opacity .9s ease";
  canvas.setAttribute("aria-label", "Vitrine 3D interactive des produits");
  canvas.setAttribute("role", "img");
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 80);
  const textures: THREE.Texture[] = [];
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const toTexture = (source: HTMLCanvasElement) => {
    const texture = new THREE.CanvasTexture(source);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = anisotropy;
    textures.push(texture);
    return texture;
  };

  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.55;

  scene.add(new THREE.HemisphereLight(0xfff0d8, 0x0b0a18, 0.8));
  const key = new THREE.DirectionalLight(0xffdfae, 1.5);
  key.position.set(4, 5, 6);
  const rim = new THREE.DirectionalLight(0x8b7cff, 2);
  rim.position.set(-5, 2, -4);
  scene.add(key, rim);

  /* ---------- Textures communes ---------- */
  const glow = toTexture(dotTexture(256, 0.0));
  const dot = toTexture(dotTexture(64, 0.25));
  const shine = toTexture(shineTexture());
  shine.wrapS = shine.wrapT = THREE.RepeatWrapping;
  shine.repeat.set(0.55, 0.55);

  const additive = (color: number, opacity: number, map?: THREE.Texture) =>
    new THREE.MeshBasicMaterial({
      color,
      map: map ?? null,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });

  /* ---------- Sculpture de verre liquide au centre ---------- */
  const core = new THREE.Group();
  scene.add(core);
  const uniforms = { uTime: { value: 0 }, uAmp: { value: 0.13 } };
  const blob = new THREE.Mesh(
    new THREE.SphereGeometry(0.82, coarse ? 96 : 160, coarse ? 72 : 120),
    liquidMaterial(uniforms, !coarse),
  );
  const knot = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.27, 0.085, 160, 24),
    new THREE.MeshStandardMaterial({ color: 0xf2c572, metalness: 1, roughness: 0.2, emissive: 0x4a2e05 }),
  );
  const hitSphere = new THREE.Mesh(new THREE.SphereGeometry(0.95, 16, 12), new THREE.MeshBasicMaterial({ visible: false }));
  hitSphere.userData.core = true;
  const aura = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: glow, color: 0x8b7cff, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  aura.scale.setScalar(3.4);
  core.add(aura, knot, blob, hitSphere);

  const halos = [
    { radius: 1.22, color: 0xf2c572, tilt: 1.25 },
    { radius: 1.45, color: 0x8b7cff, tilt: 1.9 },
  ].map(({ radius, color, tilt }) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.006, 8, 160), additive(color, 0.55));
    ring.rotation.x = tilt;
    core.add(ring);
    return ring;
  });

  const orbs = [0xf2c572, 0x8b7cff, 0x5ee6d0].map((color, i) => {
    const orb = new THREE.Group();
    orb.add(new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), new THREE.MeshBasicMaterial({ color })));
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: glow, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    sprite.scale.setScalar(0.55);
    orb.add(sprite, new THREE.PointLight(color, 5, 5));
    scene.add(orb);
    return { orb, radius: 1.35 + i * 0.22, speed: 0.45 - i * 0.09, phase: i * 2.1, tilt: 0.5 - i * 0.45 };
  });

  /* ---------- Sol lumineux ---------- */
  const radius = items.length > 1 ? clamp(items.length * 0.42, 2.45, 3.4) : 2.4;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(radius * 3, radius * 3), additive(0x6c5ce7, 0.32, glow));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.3;
  const track = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.007, 8, 220), additive(0xf2c572, 0.4));
  track.rotation.x = Math.PI / 2;
  track.position.y = -1.2;
  const comet = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: glow, color: 0xffe2ad, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  comet.scale.setScalar(0.5);
  scene.add(floor, track, comet);

  /* ---------- Poussière de lumière ---------- */
  const particleCount = coarse ? 130 : 280;
  const particlePositions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i += 1) {
    const a = Math.random() * Math.PI * 2;
    const r = 1.2 + Math.random() * (radius + 2.4);
    particlePositions.set([Math.cos(a) * r, -1.6 + Math.random() * 4.4, Math.sin(a) * r], i * 3);
  }
  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
  const particles = new THREE.Points(
    particleGeometry,
    new THREE.PointsMaterial({ map: dot, color: 0xffedc7, size: 0.05, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  scene.add(particles);

  /* ---------- Cartes produits ---------- */
  const carousel = new THREE.Group();
  scene.add(carousel);

  const faceShape = roundedRect(CARD_W, CARD_H, 0.11);
  const faceGeometry = new THREE.ShapeGeometry(faceShape, 12);
  const positions = faceGeometry.attributes.position;
  const uv = new Float32Array(positions.count * 2);
  for (let i = 0; i < positions.count; i += 1) {
    uv.set([positions.getX(i) / CARD_W + 0.5, positions.getY(i) / CARD_H + 0.5], i * 2);
  }
  faceGeometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));

  const slabGeometry = new THREE.ExtrudeGeometry(roundedRect(CARD_W + 0.07, CARD_H + 0.07, 0.14), {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.016,
    bevelSegments: 4,
    curveSegments: 12,
  });
  slabGeometry.translate(0, 0, -0.025);
  const slabMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xc9c4ff,
    metalness: 0.35,
    roughness: 0.1,
    clearcoat: 1,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  const backMaterial = new THREE.MeshBasicMaterial({ map: toTexture(paintCardBack(brand)), toneMapped: false });
  const haloGeometry = new THREE.PlaneGeometry(CARD_W * 2.1, CARD_H * 1.85);
  const edgeGeometry = new THREE.BufferGeometry().setFromPoints(roundedRect(CARD_W + 0.02, CARD_H + 0.02, 0.12).getPoints(10));

  const hitTargets: THREE.Object3D[] = [hitSphere];

  const cards = items.map((item, i) => {
    const angle = (i / items.length) * Math.PI * 2;
    const slot = new THREE.Group();
    slot.rotation.y = angle;
    const group = new THREE.Group();
    slot.add(group);
    carousel.add(slot);

    const paint = document.createElement("canvas");
    paint.width = 600;
    paint.height = 778;
    paintCard(paint, item, null);
    const texture = toTexture(paint);
    const face = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false });
    const front = new THREE.Mesh(faceGeometry, face);
    front.position.z = 0.047;
    const back = new THREE.Mesh(faceGeometry, backMaterial);
    back.position.z = -0.047;
    back.rotation.y = Math.PI;
    front.userData.card = back.userData.card = i;

    const color = PALETTE[i % PALETTE.length];
    const halo = new THREE.Mesh(haloGeometry, additive(color, 0, glow));
    halo.position.z = -0.14;
    const edge = new THREE.LineLoop(edgeGeometry, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0, toneMapped: false }));
    edge.position.z = 0.052;
    const sheen = new THREE.Mesh(faceGeometry, additive(0xffffff, 0, shine));
    sheen.position.z = 0.05;
    group.add(halo, new THREE.Mesh(slabGeometry, slabMaterial), front, back, sheen, edge);
    hitTargets.push(front, back);

    const source = item.image?.startsWith("/")
      ? `/_next/image?url=${encodeURIComponent(item.image)}&w=640&q=75`
      : item.image;
    const picture = source ? new Image() : null;
    const repaint = () => {
      if (disposed) return;
      paintCard(paint, item, picture?.complete && picture.naturalWidth ? picture : null);
      texture.needsUpdate = true;
    };
    if (picture && source) {
      picture.onload = repaint;
      picture.src = source;
    }
    void Promise.allSettled([
      document.fonts.load('700 40px "Bricolage Grotesque Variable"'),
      document.fonts.load('800 30px "Manrope Variable"'),
    ]).then(repaint);

    return { angle, color, slot, group, face, halo, edge, sheen, hover: 0, active: 0, dim: 0, spin: 1 };
  });

  /* ---------- Contrôles orbitaux ---------- */
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.rotateSpeed = 0.55;
  controls.minPolarAngle = 1.05;
  controls.maxPolarAngle = 1.68;
  // Le balayage vertical continue de faire défiler la page sur mobile.
  canvas.style.touchAction = "pan-y";

  // La molette fait défiler la page ; le pincement (tactile ou pavé) zoome.
  const onWheelCapture = (event: WheelEvent) => {
    controls.enableZoom = event.ctrlKey;
  };
  const onDownCapture = (event: PointerEvent) => {
    controls.enableZoom = event.pointerType === "touch";
  };
  container.addEventListener("wheel", onWheelCapture, { capture: true, passive: true });
  container.addEventListener("pointerdown", onDownCapture, { capture: true });

  /* ---------- Animations ponctuelles ---------- */
  type Effect = { t: number; duration: number; step: (k: number) => void; end: () => void };
  const effects: Effect[] = [];
  const ringGeometry = new THREE.RingGeometry(0.93, 1, 80);

  function ripple(at: THREE.Vector3, color: number, size: number, duration: number) {
    const material = additive(color, 0.9);
    material.side = THREE.DoubleSide;
    const mesh = new THREE.Mesh(ringGeometry, material);
    mesh.position.copy(at);
    scene.add(mesh);
    effects.push({
      t: 0,
      duration,
      step: (k) => {
        mesh.quaternion.copy(camera.quaternion);
        mesh.scale.setScalar(0.15 + (1 - Math.pow(1 - k, 3)) * size);
        material.opacity = (1 - k) * 0.9;
      },
      end: () => {
        scene.remove(mesh);
        material.dispose();
      },
    });
  }

  function burst(at: THREE.Vector3, color: number) {
    const count = coarse ? 40 : 80;
    const data = new Float32Array(count * 3);
    const velocity = Array.from({ length: count }, () =>
      new THREE.Vector3().randomDirection().multiplyScalar(0.5 + Math.random() * 1.4),
    );
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(data, 3));
    const material = new THREE.PointsMaterial({ map: dot, color, size: 0.11, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false;
    scene.add(points);
    effects.push({
      t: 0,
      duration: 1.15,
      step: (k) => {
        const spread = 1 - Math.pow(1 - k, 3);
        velocity.forEach((v, i) => data.set([at.x + v.x * spread, at.y + v.y * spread - k * k * 0.45, at.z + v.z * spread], i * 3));
        geometry.attributes.position.needsUpdate = true;
        material.opacity = 1 - k;
      },
      end: () => {
        scene.remove(points);
        geometry.dispose();
        material.dispose();
      },
    });
  }

  /* ---------- État et interactions ---------- */
  let hovered: number | null = null;
  let coreHovered = false;
  let selected: number | null = null;
  let carouselTarget: number | null = null;
  let spinSpeed = 0;
  let paused = false;
  let dragging = false;
  let pulse = 1;
  let radiusTarget: number | null = null;
  let resetting = false;
  let fitDistance = 0;
  let pointerInside = false;
  const pointer = new THREE.Vector2(9, 9);
  const raycaster = new THREE.Raycaster();
  let down: { x: number; y: number; time: number } | null = null;

  const setPointer = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
  };
  const pick = () => {
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(hitTargets, false)[0]?.object;
    return { card: (hit?.userData.card as number | undefined) ?? null, core: Boolean(hit?.userData.core) };
  };

  const frontIndex = () => {
    const azimuth = controls.getAzimuthalAngle();
    let best = 0;
    cards.forEach((c, i) => {
      if (Math.cos(c.angle + carousel.rotation.y - azimuth) > Math.cos(cards[best].angle + carousel.rotation.y - azimuth)) best = i;
    });
    return best;
  };

  function select(index: number | null) {
    selected = index;
    onSelect(index);
    if (index === null) return;
    const card = cards[index];
    const azimuth = controls.getAzimuthalAngle();
    carouselTarget = carousel.rotation.y + wrapAngle(azimuth - card.angle - carousel.rotation.y);
    card.spin = reduced ? 1 : 0;
    // L'onde part de derrière la carte, les éclats devant.
    const behind = new THREE.Vector3(Math.sin(azimuth) * (radius - 0.1), 0, Math.cos(azimuth) * (radius - 0.1));
    ripple(behind, card.color, 1.75, 0.95);
    ripple(behind, 0xffffff, 1.3, 0.7);
    if (!reduced) burst(behind.multiplyScalar((radius + 0.35) / (radius - 0.1)), card.color);
  }

  const onMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    pointerInside = true;
    setPointer(event);
  };
  const onDown = (event: PointerEvent) => {
    down = { x: event.clientX, y: event.clientY, time: performance.now() };
  };
  const onUp = (event: PointerEvent) => {
    if (!down || event.button > 0) return;
    const moved = Math.hypot(event.clientX - down.x, event.clientY - down.y);
    const quick = performance.now() - down.time < 650;
    down = null;
    if (moved > 8 || !quick) return;
    setPointer(event);
    const hit = pick();
    if (hit.card !== null) select(hit.card);
    else if (hit.core) {
      pulse = 0;
      ripple(core.position, 0x8b7cff, 3.6, 1.2);
      ripple(core.position, 0xf2c572, 2.4, 0.9);
      if (!reduced) burst(core.position.clone(), 0xffe2ad);
    } else select(null);
  };
  const onLeave = () => {
    pointerInside = false;
    down = null;
  };
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("pointercancel", onLeave);
  controls.addEventListener("start", () => {
    dragging = true;
    resetting = false;
    radiusTarget = null;
  });
  controls.addEventListener("end", () => {
    dragging = false;
  });

  /* ---------- Adaptation à la taille de l'écran ---------- */
  let backgroundWide: boolean | null = null;
  let backgroundTexture: THREE.CanvasTexture | null = null;

  function resize() {
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const wide = width >= 1024;
    // Sur grand écran, la composition est décalée à droite pour laisser place au texte.
    if (wide) camera.setViewOffset(width, height, -width * 0.205, 0, width, height);
    // Sur téléphone, la composition remonte pour être visible dès le premier écran.
    else if (width < 640) camera.setViewOffset(width, height, 0, height * 0.11, width, height);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();

    if (wide !== backgroundWide) {
      backgroundWide = wide;
      backgroundTexture?.dispose();
      backgroundTexture = toTexture(paintBackground(wide));
      scene.background = backgroundTexture;
    }

    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const needed = wide ? (radius + 0.3) / (half * camera.aspect * 0.59) : (radius * 0.79) / (half * camera.aspect);
    const distance = Math.max(radius + 1.55 / half, needed);
    const current = fitDistance ? camera.position.distanceTo(controls.target) * (distance / fitDistance) : distance;
    if (!fitDistance) camera.position.setFromSphericalCoords(distance, PHI, 0);
    else camera.position.setLength(current);
    fitDistance = distance;
    controls.minDistance = distance * 0.68;
    controls.maxDistance = distance * 1.35;
    controls.update();
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  resize();

  /* ---------- Boucle d'animation ---------- */
  let last = performance.now();
  let time = 0;
  let intro = reduced ? 10 : 0;
  let announcedHover: number | null = null;
  let ready = false;
  const temp = new THREE.Vector3();
  const spherical = new THREE.Spherical();

  function tick() {
    const now = performance.now();
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const motion = paused ? 0 : reduced ? 0.12 : 1;
    time += dt * motion;
    intro += dt;

    // Survol (souris uniquement)
    const hit = pointerInside && !dragging ? pick() : { card: null, core: false };
    hovered = hit.card;
    coreHovered = hit.core;
    canvas.style.cursor = dragging ? "grabbing" : hovered !== null || coreHovered ? "pointer" : "grab";
    if (hovered !== announcedHover) {
      announcedHover = hovered;
      onHover(hovered);
    }

    // Rotation douce ; elle s'arrête quand l'utilisateur regarde un produit.
    const still = hovered !== null || selected !== null || dragging || paused || reduced;
    spinSpeed = damp(spinSpeed, still ? 0 : 0.13, 3, dt);
    if (carouselTarget !== null) {
      carousel.rotation.y = damp(carousel.rotation.y, carouselTarget, 4.5, dt);
      if (Math.abs(carousel.rotation.y - carouselTarget) < 0.002) carouselTarget = null;
    } else carousel.rotation.y += spinSpeed * dt;

    const azimuth = controls.getAzimuthalAngle();
    cards.forEach((card, i) => {
      card.hover = damp(card.hover, hovered === i ? 1 : 0, 10, dt);
      card.active = damp(card.active, selected === i ? 1 : 0, 7, dt);
      card.dim = damp(card.dim, selected !== null && selected !== i ? 1 : 0, 6, dt);
      card.spin = Math.min(1, card.spin + dt / 1.05);

      const k = clamp((intro - 0.15 - i * 0.08) / 1.1, 0, 1);
      const r = radius * (0.35 + 0.65 * easeOutBack(k));
      card.slot.position.set(Math.sin(card.angle) * r, 0, Math.cos(card.angle) * r);

      const bob = Math.sin(time * 1.15 + i * 1.7) * 0.065;
      const lift = Math.max(card.hover, card.active);
      card.group.position.set(0, bob - 0.1 + card.hover * 0.09 + card.active * 0.12, card.active * 0.16 + card.hover * 0.14);
      card.group.scale.setScalar(Math.max(0.001, k) * (1 + card.hover * 0.09 + card.active * 0.06 + Math.sin(Math.PI * card.spin) * 0.07));
      // La carte survolée suit légèrement le pointeur.
      card.group.rotation.set(
        hovered === i ? damp(card.group.rotation.x, pointer.y * 0.09, 8, dt) : damp(card.group.rotation.x, 0, 8, dt),
        easeInOut(card.spin) * Math.PI * 2,
        Math.sin(time * 0.7 + i) * 0.012,
      );

      const facing = Math.max(0, Math.cos(card.angle + carousel.rotation.y - azimuth));
      card.face.color.setScalar(Math.min(1, 0.76 + Math.pow(facing, 4) * 0.2 + lift * 0.24) * (1 - card.dim * 0.5));
      card.halo.material.opacity = card.hover * 0.75 + card.active * 0.85 + Math.pow(facing, 6) * 0.16;
      card.edge.material.opacity = lift;
      card.sheen.material.opacity = card.hover * 0.22 + Math.sin(Math.PI * card.spin) * 0.45;
    });
    shine.offset.x = (now / 1700) % 1.82;

    // Sculpture centrale
    pulse = Math.min(1, pulse + dt / 0.9);
    const kick = Math.sin(Math.PI * pulse);
    uniforms.uTime.value = time;
    uniforms.uAmp.value = damp(uniforms.uAmp.value, (coreHovered ? 0.2 : 0.12) + kick * 0.14, 6, dt);
    const coreScale = damp(core.scale.x, coreHovered ? 1.09 : 1, 7, dt);
    core.scale.setScalar(coreScale + kick * 0.02);
    core.position.y = 0.28 + Math.sin(time * 0.8) * 0.07;
    knot.rotation.x += dt * (0.35 * motion + kick * 6);
    knot.rotation.y += dt * (0.5 * motion + kick * 4);
    blob.rotation.y = time * 0.12;
    halos.forEach((ring, i) => (ring.rotation.y = time * (i ? -0.28 : 0.36)));
    aura.material.opacity = damp(aura.material.opacity, coreHovered ? 0.8 : 0.45, 5, dt) + kick * 0.04;

    orbs.forEach(({ orb, radius: r, speed, phase, tilt }) => {
      const a = time * speed + phase;
      orb.position.set(Math.cos(a) * r, Math.sin(a * 1.3) * r * tilt * 0.6, Math.sin(a) * r);
    });
    comet.position.set(Math.sin(time * 0.45) * radius, -1.2, Math.cos(time * 0.45) * radius);

    for (let i = 0; i < particleCount; i += 1) {
      let y = particlePositions[i * 3 + 1] + dt * motion * (0.05 + (i % 7) * 0.012);
      if (y > 2.8) y = -1.6;
      particlePositions[i * 3 + 1] = y;
    }
    particleGeometry.attributes.position.needsUpdate = true;
    particles.rotation.y = time * 0.018;

    for (let i = effects.length - 1; i >= 0; i -= 1) {
      const effect = effects[i];
      effect.t += dt / effect.duration;
      effect.step(Math.min(1, effect.t));
      if (effect.t >= 1) {
        effect.end();
        effects.splice(i, 1);
      }
    }

    // Réinitialisation et zoom animés
    if (resetting || radiusTarget !== null) {
      spherical.setFromVector3(temp.copy(camera.position));
      if (resetting) {
        spherical.theta = damp(spherical.theta, 0, 4.5, dt);
        spherical.phi = damp(spherical.phi, PHI, 4.5, dt);
        spherical.radius = damp(spherical.radius, fitDistance, 4.5, dt);
        if (Math.abs(spherical.theta) < 0.003 && Math.abs(spherical.radius - fitDistance) < 0.02) resetting = false;
      } else if (radiusTarget !== null) {
        spherical.radius = damp(spherical.radius, radiusTarget, 6, dt);
        if (Math.abs(spherical.radius - radiusTarget) < 0.02) radiusTarget = null;
      }
      camera.position.setFromSpherical(spherical);
    }
    controls.update(dt);
    renderer.render(scene, camera);

    // Étiquette flottante au-dessus de la carte survolée
    if (hovered !== null && hovered !== selected) {
      temp.set(0, CARD_H / 2 + 0.08, 0.06).applyMatrix4(cards[hovered].group.matrixWorld).project(camera);
      const x = clamp(((temp.x + 1) / 2) * container.clientWidth, 90, container.clientWidth - 90);
      const y = Math.max(70, ((1 - temp.y) / 2) * container.clientHeight);
      tooltip.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
      tooltip.style.opacity = "1";
    } else tooltip.style.opacity = "0";

    if (!ready) {
      ready = true;
      canvas.style.opacity = "1";
      onReady();
    }
  }

  // Aucune image calculée quand la scène est hors écran ou l'onglet masqué.
  let onScreen = true;
  const updateLoop = () => {
    const run = onScreen && !document.hidden;
    last = performance.now();
    renderer.setAnimationLoop(run ? tick : null);
  };
  const visibility = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    updateLoop();
  });
  visibility.observe(container);
  document.addEventListener("visibilitychange", updateLoop);
  updateLoop();

  return {
    step(direction) {
      if (!cards.length) return;
      const from = selected ?? frontIndex();
      select(selected === null ? from : (from + direction + cards.length) % cards.length);
    },
    clearSelection: () => select(null),
    zoom(factor) {
      resetting = false;
      radiusTarget = clamp((radiusTarget ?? camera.position.length()) * factor, controls.minDistance, controls.maxDistance);
    },
    reset() {
      select(null);
      radiusTarget = null;
      resetting = true;
    },
    setPaused: (value) => {
      paused = value;
    },
    dispose() {
      disposed = true;
      renderer.setAnimationLoop(null);
      visibility.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", updateLoop);
      container.removeEventListener("wheel", onWheelCapture, { capture: true });
      container.removeEventListener("pointerdown", onDownCapture, { capture: true });
      controls.dispose();
      effects.splice(0).forEach((e) => e.end());
      scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        mesh.geometry?.dispose();
        const material = mesh.material;
        (Array.isArray(material) ? material : material ? [material] : []).forEach((m) => m.dispose());
      });
      ringGeometry.dispose();
      textures.forEach((t) => t.dispose());
      room.dispose();
      environment.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
