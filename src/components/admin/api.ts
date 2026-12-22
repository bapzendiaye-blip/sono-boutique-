"use client";

export const TOKEN_KEY = "bdss-admin-token";

export class SessionError extends Error {}

export async function adminFetch<T = unknown>(path: string, init: Omit<RequestInit, "body"> & { json?: unknown; form?: FormData } = {}) {
  const { json, form, ...rest } = init;
  const token = localStorage.getItem(TOKEN_KEY);
  const headers = new Headers(rest.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (json !== undefined) headers.set("Content-Type", "application/json");

  const response = await fetch(path, {
    ...rest,
    headers,
    body: form ?? (json !== undefined ? JSON.stringify(json) : undefined),
    cache: "no-store",
  });
  const data = await response.json().catch(() => ({}));
  if (response.status === 401 && token) throw new SessionError(data.error);
  if (!response.ok) throw new Error(data.error ?? `Erreur ${response.status}`);
  return data as T;
}

const toBlob = (canvas: HTMLCanvasElement, type: string, quality: number) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

/** Redimensionne et compresse une image (le produit n'est pas retouché). */
async function encode(source: CanvasImageSource, width: number, height: number) {
  const scale = Math.min(1, 1600 / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  let blob = await toBlob(canvas, "image/webp", 0.86);
  if (!blob || blob.type !== "image/webp") {
    // Certains navigateurs ne produisent pas de WebP : repli en JPEG.
    ctx.globalCompositeOperation = "destination-over";
    ctx.fillStyle = "#ede9e2";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    blob = await toBlob(canvas, "image/jpeg", 0.88);
  }
  if (!blob) throw new Error("Impossible de préparer l'image.");
  return new File([blob], blob.type === "image/webp" ? "photo.webp" : "photo.jpg", { type: blob.type });
}

async function send(file: File) {
  const form = new FormData();
  form.set("file", file);
  return (await adminFetch<{ url: string }>("/api/admin/upload", { method: "POST", form })).url;
}

export async function uploadImage(file: File) {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => {
    throw new Error(`« ${file.name} » : format d'image non reconnu. Utilisez JPG, PNG ou WebP.`);
  });
  const prepared = await encode(bitmap, bitmap.width, bitmap.height);
  bitmap.close();
  return send(prepared);
}

async function videoPoster(file: File) {
  const url = URL.createObjectURL(file);
  try {
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.src = url;
    await new Promise((resolve, reject) => {
      video.onloadeddata = resolve;
      video.onerror = reject;
      setTimeout(reject, 8000);
    });
    video.currentTime = Math.min(1, (video.duration || 2) / 2);
    await new Promise((resolve) => {
      video.onseeked = resolve;
      setTimeout(resolve, 3000);
    });
    return await encode(video, video.videoWidth, video.videoHeight);
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function uploadVideo(file: File) {
  if (file.size > 40 * 1024 * 1024) throw new Error("Vidéo trop lourde (40 Mo maximum).");
  const poster = await videoPoster(file);
  const url = await send(file);
  return { url, poster: poster ? await send(poster) : "" };
}
