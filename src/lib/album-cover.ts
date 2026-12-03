import sharp from "sharp";

export const ALLOWED_IMAGE_MIMES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;

export type AllowedImageMime = (typeof ALLOWED_IMAGE_MIMES)[number];

export const MAX_INPUT_BYTES = 2 * 1024 * 1024;
export const MAX_OUTPUT_BYTES = 1024 * 1024;
export const MAX_COVER_DIMENSION = 1200;

const JPEG_SIGNATURE = [0xff, 0xd8, 0xff];
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const AVIF_BRANDS = new Set(["avif", "avis"]);

function startsWith(buffer: Buffer, bytes: number[]): boolean {
  return bytes.every((byte, index) => buffer[index] === byte);
}

/**
 * Detecta el tipo real por firma de bytes. El `Content-Type` del navegador no
 * es suficiente: un SVG o un HTML puede llegar con extensión `.png`.
 */
export function sniffImageMime(input: Buffer): AllowedImageMime | null {
  if (input.length >= 3 && startsWith(input, JPEG_SIGNATURE)) return "image/jpeg";
  if (input.length >= 8 && startsWith(input, PNG_SIGNATURE)) return "image/png";

  if (
    input.length >= 12 &&
    startsWith(input, [0x52, 0x49, 0x46, 0x46]) &&
    input.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }

  if (
    input.length >= 12 &&
    input.subarray(4, 8).toString("ascii") === "ftyp" &&
    AVIF_BRANDS.has(input.subarray(8, 12).toString("ascii"))
  ) {
    return "image/avif";
  }

  return null;
}

async function toWebp(input: Buffer, quality: number): Promise<Buffer> {
  return sharp(input, { failOn: "error" })
    .rotate()
    .resize({
      width: MAX_COVER_DIMENSION,
      height: MAX_COVER_DIMENSION,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality, effort: 4 })
    .toBuffer();
}

/**
 * Pipeline único del formulario y del backfill: orienta según EXIF, limita a
 * 1200 px, convierte a WebP sin metadata y reintenta a calidad 75 si el
 * resultado supera 1 MiB.
 */
export async function processAlbumCover(
  input: Buffer,
): Promise<{ data: Buffer; mime: "image/webp" }> {
  let data = await toWebp(input, 82);
  if (data.byteLength > MAX_OUTPUT_BYTES) data = await toWebp(input, 75);
  if (data.byteLength > MAX_OUTPUT_BYTES) {
    throw new Error("cover too large after processing");
  }
  return { data, mime: "image/webp" };
}
