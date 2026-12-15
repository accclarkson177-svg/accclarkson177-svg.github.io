import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const folder = join(process.cwd(), 'public', 'backgrounds');
const files = existsSync(folder) ? readdirSync(folder) : [];

// Keep the original files in public/backgrounds. Only small previews are inlined.
async function describe(file: string) {
  const path = join(folder, file);
  const source = readFileSync(path);
  const image = sharp(source);
  const { pages } = await image.metadata();
  const preview = await image.rotate().resize(48).webp({ quality: 48 }).toBuffer();
  const id = createHash('sha256').update('webp-v1').update(source).digest('hex').slice(0, 16);
  const original = `/backgrounds/${encodeURIComponent(file)}`;
  const animated = (pages ?? 1) > 1;
  return {
    path, id, animated,
    urls: {
      preview: `data:image/webp;base64,${preview.toString('base64')}`,
      desktop: animated ? original : `/wallpapers/${id}.webp`,
      portrait: animated ? original : `/wallpapers/${id}-portrait.webp`,
    },
  };
}

export const wallpapers = Promise.all(
  files.filter((file) => /\.(avif|gif|jpe?g|png|webp)$/i.test(file))
    .sort((a, b) => a.localeCompare(b))
    .map((file) => describe(file).catch(() => {
      console.warn(`Skipping unreadable wallpaper: ${file}`);
      return null;
    })),
).then((items) => items.filter((item) => item !== null));
