// Nano Banana 2.1 (Google Flow) synchronous texture + auto-cutout loader for Three.js + Remotion.
// Preloads images BEFORE <ThreeCanvas> mounts so R3F's demand-driven frame render ALWAYS has crisp textures synchronously.
// Includes flood-fill alpha keying (`useCutoutAiTexture`) for Nano Banana 2.1 hero props, vehicles, buildings, and 2.5D parallax layers!
import { useMemo } from 'react';
import { staticFile } from 'remotion';
import * as THREE from 'three';

export type AiTexOpts = {
  /** Repeat [u, v] for seamless wall/floor/rug textures. Default [1, 1] (clamp). */
  repeat?: [number, number];
  /** Fallback hex color if the asset isn't present. */
  fallback?: string;
  /** Flip Y (default true for standard Three.js meshes). */
  flipY?: boolean;
};

export type CutoutOpts = {
  /** Color distance tolerance (0..100) from corner background pixel. Default 34. */
  tolerance?: number;
  /** Also clear trapped pure-white islands along outer transparent borders. */
  clearOuterWhite?: boolean;
  /** Fallback hex color if missing. */
  fallback?: string;
};

const imgCache = new Map<string, HTMLImageElement>();
const texCache = new Map<string, THREE.Texture>();
const pendingLoads: Promise<void>[] = [];

function makeFallbackTex(color: string): THREE.CanvasTexture {
  if (typeof document === 'undefined') return new THREE.Texture() as any;
  const c = document.createElement('canvas');
  c.width = c.height = 16;
  const g = c.getContext('2d')!;
  g.fillStyle = color;
  g.fillRect(0, 0, 16, 16);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Register Nano Banana asset paths at module load so Video.tsx waits for them BEFORE mounting <ThreeCanvas>. */
export function preloadAiTextures(assetPaths: string[]): void {
  if (typeof window === 'undefined' || typeof Image === 'undefined') return;
  for (const assetPath of assetPaths) {
    if (imgCache.has(assetPath)) continue;
    const p = new Promise<void>((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        imgCache.set(assetPath, img);
        resolve();
      };
      img.onerror = (err) => {
        console.warn(`[aiTexture] Failed to preload ${assetPath}:`, err);
        resolve();
      };
      img.src = staticFile(assetPath);
    });
    pendingLoads.push(p);
  }
}

/** Resolves once all registered Nano Banana textures have finished loading. */
export function aiTexturesReady(): Promise<void> {
  return Promise.all(pendingLoads).then(() => undefined);
}

/** Synchronously returns the preloaded Three.js Texture for `public/<assetPath>`. */
export function useAiTexture(assetPath: string | null | undefined, opts: AiTexOpts = {}): THREE.Texture {
  const { repeat = [1, 1], fallback = '#d8d0c4', flipY = true } = opts;
  const rx = repeat[0], ry = repeat[1];

  return useMemo(() => {
    if (!assetPath) return makeFallbackTex(fallback);
    const key = `${assetPath}|${rx}|${ry}|${flipY}`;
    const hit = texCache.get(key);
    if (hit) return hit;

    const img = imgCache.get(assetPath);
    if (!img) return makeFallbackTex(fallback);

    const tex = new THREE.Texture(img);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.flipY = flipY;
    tex.anisotropy = 16;
    if (rx !== 1 || ry !== 1) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(rx, ry);
    } else {
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
    }
    tex.needsUpdate = true;
    texCache.set(key, tex);
    return tex;
  }, [assetPath, rx, ry, flipY, fallback]);
}

/**
 * Flood-fill alpha-keys out the solid background from Nano Banana 2.1 prop/building/layer cutouts
 * (generated on pure #FFFFFF or solid background) while keeping interior whites 100% opaque!
 */
export function useCutoutAiTexture(assetPath: string | null | undefined, opts: CutoutOpts = {}): THREE.Texture {
  const { tolerance = 34, clearOuterWhite = false, fallback = '#d8d0c4' } = opts;
  const baseTex = useAiTexture(assetPath, { fallback });

  return useMemo(() => {
    if (!assetPath || typeof document === 'undefined') return baseTex;
    const img = imgCache.get(assetPath);
    if (!img || img.width <= 16) return baseTex;

    const key = `${assetPath}|cutout|${tolerance}|${clearOuterWhite ? 1 : 0}`;
    const hit = texCache.get(key);
    if (hit) return hit;

    const w = img.width;
    const h = img.height;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d')!;
    g.drawImage(img, 0, 0);
    const id = g.getImageData(0, 0, w, h);
    const d = id.data;

    const br = d[0], bg = d[1], bb = d[2];
    const vis = new Uint8Array(w * h);
    const q = new Int32Array(w * h);
    let head = 0, tail = 0;
    const tolSq = tolerance * tolerance * 3;

    const matchBg = (idx: number) => {
      const p = idx * 4;
      const dr = d[p] - br, dg = d[p + 1] - bg, db = d[p + 2] - bb;
      return dr * dr + dg * dg + db * db <= tolSq;
    };

    for (let x = 0; x < w; x++) {
      const top = x, bot = (h - 1) * w + x;
      if (matchBg(top)) { vis[top] = 1; q[tail++] = top; }
      if (matchBg(bot) && !vis[bot]) { vis[bot] = 1; q[tail++] = bot; }
    }
    for (let y = 0; y < h; y++) {
      const l = y * w, r = y * w + (w - 1);
      if (matchBg(l) && !vis[l]) { vis[l] = 1; q[tail++] = l; }
      if (matchBg(r) && !vis[r]) { vis[r] = 1; q[tail++] = r; }
    }

    while (head < tail) {
      const cur = q[head++];
      d[cur * 4 + 3] = 0;
      const cx = cur % w, cy = (cur / w) | 0;
      if (cx > 0) { const n = cur - 1; if (!vis[n] && matchBg(n)) { vis[n] = 1; q[tail++] = n; } }
      if (cx + 1 < w) { const n = cur + 1; if (!vis[n] && matchBg(n)) { vis[n] = 1; q[tail++] = n; } }
      if (cy > 0) { const n = cur - w; if (!vis[n] && matchBg(n)) { vis[n] = 1; q[tail++] = n; } }
      if (cy + 1 < h) { const n = cur + w; if (!vis[n] && matchBg(n)) { vis[n] = 1; q[tail++] = n; } }
    }

    if (clearOuterWhite) {
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const p = (y * w + x) * 4;
          if (d[p + 3] > 0 && d[p] > 238 && d[p + 1] > 238 && d[p + 2] > 238) {
            const nearTrans =
              (x > 0 && d[(y * w + x - 1) * 4 + 3] === 0) ||
              (x + 1 < w && d[(y * w + x + 1) * 4 + 3] === 0) ||
              (y > 0 && d[((y - 1) * w + x) * 4 + 3] === 0) ||
              (y + 1 < h && d[((y + 1) * w + x) * 4 + 3] === 0);
            if (nearTrans) d[p + 3] = 0;
          }
        }
      }
    }

    g.putImageData(id, 0, 0);
    const out = new THREE.CanvasTexture(c);
    out.colorSpace = THREE.SRGBColorSpace;
    out.anisotropy = 16;
    out.needsUpdate = true;
    texCache.set(key, out);
    return out;
  }, [assetPath, baseTex, tolerance, clearOuterWhite]);
}
