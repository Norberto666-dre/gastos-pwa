import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";

import sharp from "sharp";

const projectRoot = process.cwd();
const iconsDir = path.join(projectRoot, "public", "icons");
const appDir = path.join(projectRoot, "src", "app");
const logoPath = path.join(projectRoot, "public", "logo-abaco.svg");

const logoSvg = await readFile(logoPath);

async function writeRoundedIcon(filename, size) {
  const output = path.join(iconsDir, filename);

  await sharp(logoSvg).resize(size, size).png().toFile(output);
  console.log(`Icono generado: ${path.relative(projectRoot, output)} (${size}x${size})`);
}

async function writeFullBleedIcon(filename, size, glyphSize) {
  const output = path.join(iconsDir, filename);
  const glyph = await sharp(logoSvg)
    .resize(glyphSize, glyphSize)
    .png()
    .toBuffer();

  await sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: "#047857",
    },
  })
    .composite([{ input: glyph, gravity: "center" }])
    .png()
    .toFile(output);

  console.log(`Icono generado: ${path.relative(projectRoot, output)} (${size}x${size})`);
}

await mkdir(iconsDir, { recursive: true });
await mkdir(appDir, { recursive: true });

await writeRoundedIcon("icon-192.png", 192);
await writeRoundedIcon("icon-512.png", 512);
await writeFullBleedIcon("icon-maskable-512.png", 512, 512);
await writeFullBleedIcon("apple-touch-icon.png", 180, 180);

await sharp(logoSvg)
  .resize(512, 512)
  .png()
  .toFile(path.join(appDir, "icon.png"));
console.log("Icono generado: src/app/icon.png (512x512)");
