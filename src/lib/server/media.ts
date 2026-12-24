const MB = 1024 * 1024;

export const UPLOAD_CHUNK_SIZE = 3 * MB;
export const UPLOAD_TYPES: Record<string, { max: number; check: (data: Buffer) => boolean }> = {
  "image/jpeg": { max: 8 * MB, check: (data) => data[0] === 0xff && data[1] === 0xd8 },
  "image/png": { max: 8 * MB, check: (data) => data.subarray(1, 4).toString("latin1") === "PNG" },
  "image/webp": { max: 8 * MB, check: (data) => data.subarray(8, 12).toString("latin1") === "WEBP" },
  "video/mp4": { max: 40 * MB, check: (data) => data.subarray(4, 8).toString("latin1") === "ftyp" },
  "video/quicktime": {
    max: 40 * MB,
    check: (data) => ["ftyp", "moov", "wide"].includes(data.subarray(4, 8).toString("latin1")),
  },
  "video/webm": { max: 40 * MB, check: (data) => data[0] === 0x1a && data[1] === 0x45 },
};

export function validMediaType(mime: string, data: Buffer) {
  return UPLOAD_TYPES[mime]?.check(data) ?? false;
}
