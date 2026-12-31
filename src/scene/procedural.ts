import * as THREE from "three";
import { getCountriesGeo } from "@/data/earthLocations";

const cache = new Map<string, THREE.Texture>();

function canvasTexture(
  key: string,
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
): THREE.Texture {
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  draw(ctx);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  cache.set(key, tex);
  return tex;
}

/** Simple deterministic pseudo random */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

/** Cratered grey lunar surface fallback */
export function moonTexture() {
  return canvasTexture("moon", 1024, 512, (ctx) => {
    const rand = rng(7);
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "#9a9a97");
    g.addColorStop(0.5, "#b9b9b4");
    g.addColorStop(1, "#8f8f8c");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1024, 512);

    for (let i = 0; i < 14; i++) {
      const x = rand() * 1024;
      const y = 90 + rand() * 330;
      const r = 40 + rand() * 110;
      const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, "rgba(70,70,74,0.55)");
      rg.addColorStop(1, "rgba(70,70,74,0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 320; i++) {
      const x = rand() * 1024;
      const y = 10 + rand() * 492;
      const r = 2 + Math.pow(rand(), 2.6) * 34;
      const rg = ctx.createRadialGradient(x, y, r * 0.15, x, y, r);
      rg.addColorStop(0, "rgba(255,255,255,0.10)");
      rg.addColorStop(0.62, "rgba(60,60,64,0.30)");
      rg.addColorStop(0.88, "rgba(228,228,226,0.45)");
      rg.addColorStop(1, "rgba(228,228,226,0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

/** Uranus faint ring band texture */
export function ringTexture(bands: "saturn" | "uranus") {
  const w = 1024;
  return canvasTexture("ring-" + bands, w, 4, (ctx) => {
    const rand = rng(bands === "saturn" ? 21 : 55);
    const img = ctx.createImageData(w, 4);
    const put = (x: number, r: number, g: number, b: number, a: number) => {
      for (let y = 0; y < 4; y++) {
        const o = (y * w + x) * 4;
        img.data[o] = r;
        img.data[o + 1] = g;
        img.data[o + 2] = b;
        img.data[o + 3] = a;
      }
    };
    for (let x = 0; x < w; x++) {
      const u = x / w;
      if (bands === "saturn") {
        let a = 0.85;
        if (u < 0.12) a *= 0.35 + u * 3;
        if (u > 0.13 && u < 0.5) a = 0.95;
        if (u > 0.5 && u < 0.58) a = 0.16;
        if (u > 0.58 && u < 0.93) a = 0.8;
        if (u > 0.855 && u < 0.868) a = 0.12;
        if (u > 0.93) a *= 1 - (u - 0.93) / 0.07;
        const n = 0.72 + 0.28 * Math.sin(u * 210) * Math.sin(u * 47);
        const m = 0.55 + 0.45 * rand();
        const c = 232 + 18 * n;
        put(x, c * m, (c - 12) * m, (c - 44) * m, Math.min(255, a * 255 * (0.75 + 0.25 * m)));
      } else {
        let a = 0.08;
        if (u > 0.05 && u < 0.3) a = 0.45;
        if (u > 0.45 && u < 0.52) a = 0.72;
        if (u > 0.6 && u < 0.64) a = 0.38;
        if (u > 0.72 && u < 0.76) a = 0.55;
        if (u > 0.9) a *= 0.3;
        const c = 205;
        put(x, c, c + 4, c + 10, Math.min(255, a * 255));
      }
    }
    ctx.putImageData(img, 0, 0);
  });
}

/** Soft radial halo */
export function glowTexture(
  stops: [number, string][],
  key = "glow",
  size = 256,
) {
  return canvasTexture("glow-" + key, size, size, (ctx) => {
    const g = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2,
    );
    for (const [o, c] of stops) g.addColorStop(o, c);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  });
}

/** Shining star diffraction spike + radial halo texture */
export function starFlareTexture(colorHex: string, key = "white") {
  const size = 256;
  return canvasTexture("star-flare-" + key, size, size, (ctx) => {
    const cx = size / 2;
    const cy = size / 2;
    const col = new THREE.Color(colorHex);
    const r = Math.round(col.r * 255);
    const g = Math.round(col.g * 255);
    const b = Math.round(col.b * 255);

    // Outer chromatic halo
    const outer = ctx.createRadialGradient(cx, cy, 0, cx, cy, cx);
    outer.addColorStop(0, "rgba(255,255,255,1)");
    outer.addColorStop(0.12, `rgba(${r},${g},${b},0.92)`);
    outer.addColorStop(0.32, `rgba(${r},${g},${b},0.35)`);
    outer.addColorStop(0.68, `rgba(${r},${g},${b},0.08)`);
    outer.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ctx.fillStyle = outer;
    ctx.fillRect(0, 0, size, size);

    // 4-point optical diffraction spikes
    const drawSpike = (angle: number, length: number, thickness: number, alpha: number) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      const sg = ctx.createLinearGradient(-length, 0, length, 0);
      sg.addColorStop(0, `rgba(${r},${g},${b},0)`);
      sg.addColorStop(0.38, `rgba(${r},${g},${b},${alpha * 0.45})`);
      sg.addColorStop(0.5, `rgba(255,255,255,${alpha})`);
      sg.addColorStop(0.62, `rgba(${r},${g},${b},${alpha * 0.45})`);
      sg.addColorStop(1, `rgba(${r},${g},${b},0)`);
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.ellipse(0, 0, length, thickness, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    drawSpike(0, cx * 0.95, 2.2, 0.9);
    drawSpike(Math.PI / 2, cx * 0.95, 2.2, 0.9);
    drawSpike(Math.PI / 4, cx * 0.55, 1.4, 0.4);
    drawSpike(-Math.PI / 4, cx * 0.55, 1.4, 0.4);

    // Crisp bright stellar core
    const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, 18);
    core.addColorStop(0, "rgba(255,255,255,1)");
    core.addColorStop(0.5, "rgba(255,255,255,0.85)");
    core.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, Math.PI * 2);
    ctx.fill();
  });
}

/** Crisp circular glow dot for catalog stars */
export function dotTexture() {
  return glowTexture(
    [
      [0, "rgba(255,255,255,1)"],
      [0.24, "rgba(255,255,255,0.9)"],
      [0.55, "rgba(255,255,255,0.28)"],
      [1, "rgba(255,255,255,0)"],
    ],
    "dot2",
    64,
  );
}

/** Google-Maps-style 2048x1024 country border + lat/lon graticule overlay for Earth */
export function earthOverlayTexture() {
  const w = 2048;
  const h = 1024;
  return canvasTexture("earth-overlay-v1", w, h, (ctx) => {
    ctx.clearRect(0, 0, w, h);

    const lonToX = (lon: number) => ((lon + 180) / 360) * w;
    const latToY = (lat: number) => ((90 - lat) / 180) * h;

    // Subtle 30-deg graticule lines
    ctx.lineWidth = 0.9;
    ctx.strokeStyle = "rgba(255,255,255,0.20)";
    for (let lon = -150; lon <= 180; lon += 30) {
      const x = lonToX(lon);
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let lat = -60; lat <= 60; lat += 30) {
      const y = latToY(lat);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Equator & Prime Meridian highlights
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = "rgba(186,230,253,0.42)";
    ctx.beginPath();
    ctx.moveTo(0, latToY(0));
    ctx.lineTo(w, latToY(0));
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(lonToX(0), 0);
    ctx.lineTo(lonToX(0), h);
    ctx.stroke();

    // Country borders from world-atlas 110m
    const fc = getCountriesGeo();
    ctx.strokeStyle = "rgba(255,255,255,0.52)";
    ctx.lineWidth = 1.05;

    const strokeRing = (ring: number[][]) => {
      if (ring.length < 2) return;
      ctx.beginPath();
      for (let i = 0; i < ring.length; i++) {
        const [lon, lat] = ring[i];
        const x = lonToX(lon);
        const y = latToY(lat);
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          const prevLon = ring[i - 1][0];
          if (Math.abs(lon - prevLon) > 180) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
    };

    for (const f of fc.features) {
      const g = f.geometry;
      if (!g) continue;
      if (g.type === "Polygon") {
        for (const r of g.coordinates) strokeRing(r);
      } else if (g.type === "MultiPolygon") {
        for (const poly of g.coordinates) {
          for (const r of poly) strokeRing(r);
        }
      }
    }
  });
}

/** Ring geometry whose UVs map u to the radial direction */
export function makeRingGeometry(inner: number, outer: number, segments = 128) {
  const geo = new THREE.RingGeometry(inner, outer, segments, 2);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const r = Math.sqrt(x * x + y * y);
    uv.setXY(i, (r - inner) / (outer - inner), 0.5);
  }
  uv.needsUpdate = true;
  return geo;
}
