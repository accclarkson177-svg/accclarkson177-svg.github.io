import type { APIRoute, GetStaticPaths } from 'astro';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import { wallpapers } from '../../lib/wallpapers';

export const getStaticPaths = (async () => {
  const images = new Map((await wallpapers).filter((item) => !item.animated).map((item) => [item.id, item]));
  return Array.from(images.values()).flatMap(({ id, path }) => [
    { params: { name: id }, props: { path, portrait: false } },
    { params: { name: id + '-portrait' }, props: { path, portrait: true } },
  ]);
}) satisfies GetStaticPaths;

async function encode(path: string, portrait: boolean) {
  const image = sharp(path).rotate();
  if (portrait) {
    image.resize(1200, 1500, { fit: 'cover', withoutEnlargement: true });
  } else {
    image.resize(2560, 1600, { fit: 'inside', withoutEnlargement: true });
  }
  return image.webp({ quality: 83 }).toBuffer();
}

// Reuse content-addressed variants in dev and on subsequent builds.
const cache = join(process.cwd(), 'node_modules', '.astro', 'wallpapers');
export const GET: APIRoute = async ({ props, params }) => {
  const file = join(cache, params.name + '.webp');
  let data: Buffer;
  try {
    data = await readFile(file);
  } catch {
    data = await encode(props.path, props.portrait);
    await mkdir(cache, { recursive: true });
    await writeFile(file, data);
  }
  return new Response(new Uint8Array(data), { headers: { 'Content-Type': 'image/webp' } });
};
