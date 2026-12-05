import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const SOURCE = path.join(ROOT, "public", "brand", "logoSBS.png");
const ICONS_DIR = path.join(ROOT, "public", "icons");
const MASKABLE_BACKGROUND = "#ffffff";
const APPLE_BACKGROUND = "#ffffff";

const ICONS: { file: string; size: number; background: string | null }[] = [
  {
    file: path.join(ICONS_DIR, "icon-192.png"),
    size: 192,
    background: null,
  },
  {
    file: path.join(ICONS_DIR, "icon-512.png"),
    size: 512,
    background: null,
  },
  {
    file: path.join(ICONS_DIR, "icon-maskable-192.png"),
    size: 192,
    background: MASKABLE_BACKGROUND,
  },
  {
    file: path.join(ICONS_DIR, "icon-maskable-512.png"),
    size: 512,
    background: MASKABLE_BACKGROUND,
  },
  {
    file: path.join(ROOT, "public", "apple-touch-icon.png"),
    size: 180,
    background: APPLE_BACKGROUND,
  },
];

async function main() {
  await mkdir(ICONS_DIR, { recursive: true });

  for (const { file, size, background } of ICONS) {
    let image = sharp(SOURCE).resize(size, size, {
      fit: "cover",
      position: "centre",
    });

    if (background) {
      image = image.flatten({ background });
    }

    await image.png({ compressionLevel: 9 }).toFile(file);

    console.log(
      `wrote ${path.relative(ROOT, file)} (${size}x${size}${background ? `, ${background}` : ", transparent"})`,
    );
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
