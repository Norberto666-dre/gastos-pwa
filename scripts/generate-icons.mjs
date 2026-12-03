import { mkdir } from "node:fs/promises";
import path from "node:path";

import sharp from "sharp";

const projectRoot = process.cwd();
const iconsDir = path.join(projectRoot, "public", "icons");
const appDir = path.join(projectRoot, "src", "app");

function createIconSvg({ rounded, glyphScale }) {
  const radius = rounded ? 112 : 0;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#10b981" />
        <stop offset="1" stop-color="#047857" />
      </linearGradient>
      <linearGradient id="flap" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#d1fae5" />
        <stop offset="1" stop-color="#a7f3d0" />
      </linearGradient>
    </defs>
    <rect width="512" height="512" rx="${radius}" fill="url(#bg)" />
    <g transform="translate(256 256) scale(${glyphScale}) translate(-256 -256)">
      <rect x="104" y="148" width="304" height="220" rx="44" fill="#ffffff" />
      <path d="M132 148v-20c0-26.51 21.49-48 48-48h152c26.51 0 48 21.49 48 48v20" fill="url(#flap)" />
      <rect x="292" y="222" width="140" height="84" rx="42" fill="#d1fae5" />
      <circle cx="352" cy="264" r="18" fill="#059669" />
      <rect x="132" y="188" width="120" height="16" rx="8" fill="#d1fae5" />
    </g>
  </svg>`;
}

async function writeIcon(filename, size, options) {
  const svg = createIconSvg(options);
  const output = path.join(iconsDir, filename);

  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(output);
  console.log(`Icono generado: ${path.relative(projectRoot, output)} (${size}x${size})`);
}

await mkdir(iconsDir, { recursive: true });
await mkdir(appDir, { recursive: true });

await writeIcon("icon-192.png", 192, { rounded: true, glyphScale: 0.9 });
await writeIcon("icon-512.png", 512, { rounded: true, glyphScale: 0.9 });
await writeIcon("icon-maskable-512.png", 512, {
  rounded: false,
  glyphScale: 0.68,
});
await writeIcon("apple-touch-icon.png", 180, {
  rounded: false,
  glyphScale: 0.9,
});

await sharp(Buffer.from(createIconSvg({ rounded: true, glyphScale: 0.9 })))
  .resize(512, 512)
  .png()
  .toFile(path.join(appDir, "icon.png"));
console.log("Icono generado: src/app/icon.png (512x512)");
