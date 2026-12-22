/** Textures dessinées sur canvas : fond, cartes produits, halos. */

export type CardContent = { name: string; price: string; category: string; badge: string };

const DISPLAY = '"Bricolage Grotesque Variable", system-ui, sans-serif';
const BODY = '"Manrope Variable", system-ui, sans-serif';

function createCanvas(width: number, height = width) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function fit(ctx: CanvasRenderingContext2D, text: string, max: number) {
  if (ctx.measureText(text).width <= max) return text;
  let value = text;
  while (value && ctx.measureText(`${value}…`).width > max) value = value.slice(0, -1);
  return `${value.trimEnd()}…`;
}

/** La photo est entière (jamais déformée) sur un fond repris de son propre bord. */
export function paintCard(canvas: HTMLCanvasElement, item: CardContent, image: HTMLImageElement | null) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { width: W, height: H } = canvas;
  const imageHeight = 590;

  let background = "#ece8e1";
  if (image) {
    const probe = createCanvas(1);
    const p = probe.getContext("2d");
    if (p) {
      p.drawImage(image, 2, 2, 6, 6, 0, 0, 1, 1);
      const [r, g, b, a] = p.getImageData(0, 0, 1, 1).data;
      if (a > 200) background = `rgb(${r},${g},${b})`;
    }
  }
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, W, H);

  if (image) {
    const k = Math.min(W / image.naturalWidth, imageHeight / image.naturalHeight);
    const w = image.naturalWidth * k;
    const h = image.naturalHeight * k;
    ctx.drawImage(image, (W - w) / 2, (imageHeight - h) / 2, w, h);
  }

  ctx.fillStyle = "rgba(255,255,255,0.82)";
  ctx.fillRect(0, imageHeight, W, H - imageHeight);
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#6d6879";
  ctx.font = `800 23px ${BODY}`;
  ctx.fillText(fit(ctx, item.category.toUpperCase(), W - 70), 34, 630);
  ctx.fillStyle = "#13111b";
  ctx.font = `750 56px ${DISPLAY}`;
  ctx.fillText(fit(ctx, item.name, W - 64), 32, 690);
  ctx.fillStyle = "#8a5a0c";
  ctx.font = `800 46px ${BODY}`;
  ctx.fillText(item.price, 34, 750);

  if (item.badge) {
    ctx.font = `800 24px ${BODY}`;
    const label = item.badge.toUpperCase();
    const w = ctx.measureText(label).width + 34;
    ctx.fillStyle = "rgba(19,17,27,0.86)";
    ctx.beginPath();
    ctx.roundRect(24, 24, w, 46, 23);
    ctx.fill();
    ctx.fillStyle = "#ffe0a3";
    ctx.fillText(label, 41, 56);
  }
}

export function paintCardBack(brand: string) {
  const canvas = createCanvas(600, 778);
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createLinearGradient(0, 0, 600, 778);
  gradient.addColorStop(0, "#29234a");
  gradient.addColorStop(0.55, "#100e1d");
  gradient.addColorStop(1, "#2b2016");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 600, 778);
  ctx.strokeStyle = "rgba(242,197,114,0.35)";
  ctx.lineWidth = 3;
  for (let r = 90; r < 330; r += 52) {
    ctx.beginPath();
    ctx.arc(300, 360, r, 0, Math.PI * 2);
    ctx.globalAlpha = 1 - r / 380;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = "center";
  ctx.fillStyle = "#f2c572";
  ctx.font = `800 120px ${DISPLAY}`;
  ctx.fillText(brand.charAt(0).toLowerCase(), 300, 398);
  ctx.fillStyle = "#f5f1e8";
  ctx.font = `700 38px ${DISPLAY}`;
  ctx.fillText(brand, 300, 700);
  return canvas;
}

/** Halo circulaire doux (core = part pleine au centre). */
export function dotTexture(size: number, core: number) {
  const canvas = createCanvas(size);
  const ctx = canvas.getContext("2d")!;
  const half = size / 2;
  const gradient = ctx.createRadialGradient(half, half, 0, half, half, half);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  if (core) gradient.addColorStop(core, "rgba(255,255,255,0.9)");
  gradient.addColorStop(core + (1 - core) * 0.45, "rgba(255,255,255,0.28)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return canvas;
}

/** Bande de reflet qui balaie la carte au survol. */
export function shineTexture() {
  const canvas = createCanvas(256);
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createLinearGradient(0, 0, 256, 90);
  gradient.addColorStop(0.36, "rgba(255,255,255,0)");
  gradient.addColorStop(0.5, "rgba(255,255,255,1)");
  gradient.addColorStop(0.64, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);
  return canvas;
}

export function paintBackground(wide: boolean) {
  const size = 1024;
  const canvas = createCanvas(size);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#07070c";
  ctx.fillRect(0, 0, size, size);
  const glow = (x: number, y: number, r: number, color: string) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(7,7,12,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  };
  const cx = wide ? size * 0.705 : size / 2;
  glow(cx, 480, wide ? 470 : 540, "rgba(108,92,231,0.42)");
  glow(cx + 80, 730, 330, "rgba(242,197,114,0.17)");
  glow(wide ? 930 : 870, 210, 290, "rgba(94,230,208,0.1)");

  // Fondu vers la couleur de la page en haut et en bas.
  for (const [from, to] of [
    [0, 150],
    [size, size - 200],
  ]) {
    const fade = ctx.createLinearGradient(0, from, 0, to);
    fade.addColorStop(0, "#07070c");
    fade.addColorStop(1, "rgba(7,7,12,0)");
    ctx.fillStyle = fade;
    ctx.fillRect(0, Math.min(from, to), size, Math.abs(to - from));
  }
  return canvas;
}
