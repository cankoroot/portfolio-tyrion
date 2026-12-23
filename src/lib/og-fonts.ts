import { readFile } from 'node:fs/promises';
import path from 'node:path';

export interface OgFontEntry {
  name: string;
  data: ArrayBuffer;
  weight: 500 | 700;
  style: 'normal';
}

interface FontSpec {
  name: string;
  relativePath: string;
  weight: 500 | 700;
}

const FONT_SPECS: readonly FontSpec[] = [
  {
    name: 'Space Grotesk',
    relativePath:
      'node_modules/@fontsource/space-grotesk/files/space-grotesk-latin-700-normal.woff',
    weight: 700,
  },
  {
    name: 'Space Grotesk',
    relativePath:
      'node_modules/@fontsource/space-grotesk/files/space-grotesk-latin-ext-700-normal.woff',
    weight: 700,
  },
  {
    name: 'JetBrains Mono',
    relativePath:
      'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff',
    weight: 500,
  },
  {
    name: 'JetBrains Mono',
    relativePath:
      'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-ext-500-normal.woff',
    weight: 500,
  },
];

const ALLOWED_NODE_MODULES_ROOT = path.resolve(
  process.cwd(),
  'node_modules',
  '@fontsource'
);

let cachedFontsPromise: Promise<OgFontEntry[]> | null = null;

async function loadOgFontsInternal(): Promise<OgFontEntry[]> {
  const loaded: OgFontEntry[] = [];

  for (const spec of FONT_SPECS) {
    try {
      const fullPath = path.resolve(process.cwd(), spec.relativePath);
      if (!fullPath.startsWith(ALLOWED_NODE_MODULES_ROOT + path.sep)) {
        continue;
      }
      const buf = await readFile(fullPath);
      const arrayBuffer = buf.buffer.slice(
        buf.byteOffset,
        buf.byteOffset + buf.byteLength
      ) as ArrayBuffer;
      loaded.push({
        name: spec.name,
        data: arrayBuffer,
        weight: spec.weight,
        style: 'normal',
      });
    } catch {
      // Gracefully skip unavailable font file; never make network requests.
    }
  }

  return loaded;
}

export async function getOgFonts(): Promise<OgFontEntry[]> {
  if (!cachedFontsPromise) {
    cachedFontsPromise = loadOgFontsInternal()
      .then((fonts) => {
        if (fonts.length === 0) {
          cachedFontsPromise = null;
        }
        return fonts;
      })
      .catch(() => {
        cachedFontsPromise = null;
        return [];
      });
  }
  return cachedFontsPromise;
}
