"use client";

import { useEffect, useRef } from "react";

/*
  A small moving picture for each research theme, drawn from the physics rather than from stock art.
  Themes are edited by admins, so a theme without its own scene gets the pixel pattern of the logo.
*/

type Ctx = CanvasRenderingContext2D;
type Scene = { caption: string; draw: (c: Ctx, w: number, h: number, t: number) => void };

const AMBER = "#f0b254";
const CYAN = "#62c3d8";
const FROST = "#e8ebf8";
const BLUE = "#5f73d6";

/** Eases back and forth between 0 and 1, resting at both ends. */
const swing = (t: number, period: number) => {
  const s = 0.5 - 0.5 * Math.cos((2 * Math.PI * t) / period);
  return s * s * (3 - 2 * s);
};

function mix(a: string, b: string, k: number) {
  const p = (s: string, i: number) => parseInt(s.slice(1 + 2 * i, 3 + 2 * i), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * k)).join(",")})`;
}

function dot(c: Ctx, x: number, y: number, r: number, color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, 2 * Math.PI);
  c.fill();
}

// Spin direction over momentum space. Pure Rashba coupling makes spins circulate, s ∝ (ky, −kx);
// dropping the ky term leaves every spin along one axis, which is the persistent spin texture.
const spin: Scene = {
  caption: "Spin texture: from Rashba to persistent",
  draw(c, w, h, t) {
    const m = swing(t, 12);
    const step = Math.max(26, w / 18);
    const len = step * 0.36;
    c.lineWidth = 2;
    c.lineCap = "round";
    const nx = Math.ceil(w / step / 2);
    const ny = Math.ceil(h / step / 2);
    for (let i = -nx; i < nx; i++) {
      for (let j = -ny; j < ny; j++) {
        const kx = i + 0.5;
        const ky = j + 0.5;
        const sx = ky * (1 - m);
        const sy = -kx;
        const n = Math.hypot(sx, sy);
        const ux = sx / n;
        const uy = sy / n;
        const x = w / 2 + kx * step;
        const y = h / 2 - ky * step;
        const color = mix(CYAN, AMBER, (uy + 1) / 2);
        c.globalAlpha = Math.max(0.12, 1 - Math.hypot(kx / nx, ky / ny) * 0.75);
        c.strokeStyle = c.fillStyle = color;
        const ex = x + ux * len;
        const ey = y - uy * len;
        c.beginPath();
        c.moveTo(x - ux * len, y + uy * len);
        c.lineTo(ex, ey);
        c.stroke();
        c.beginPath();
        c.moveTo(ex + ux * 4, ey - uy * 4);
        c.lineTo(ex - ux * 5 + uy * 4.5, ey + uy * 5 + ux * 4.5);
        c.lineTo(ex - ux * 5 - uy * 4.5, ey + uy * 5 - ux * 4.5);
        c.fill();
      }
    }
    c.globalAlpha = 1;
  },
};

// Bands of a finite strip while the mass term changes sign: E = ±√(k² + q² + m²). The gap closes and
// reopens, and on the topological side two edge states cross it.
const bands: Scene = {
  caption: "A gap closes, reopens, and edge states cross it",
  draw(c, w, h, t) {
    const m = 0.62 - 1.24 * swing(t, 12);
    const X = (k: number) => w / 2 + (k / 2.2) * (w / 2);
    const Y = (e: number) => h / 2 - (e / 2.1) * (h / 2);
    const curve = (f: (k: number) => number, color: string, width: number, alpha: number, kmax = 2.2) => {
      c.beginPath();
      for (let i = 0; i <= 90; i++) {
        const k = -kmax + (2 * kmax * i) / 90;
        if (i) c.lineTo(X(k), Y(f(k)));
        else c.moveTo(X(k), Y(f(k)));
      }
      c.strokeStyle = color;
      c.lineWidth = width;
      c.globalAlpha = alpha;
      c.stroke();
    };
    for (let n = 9; n >= 0; n--) {
      const q = n * 0.2;
      const e = (k: number) => Math.sqrt(k * k + q * q + m * m);
      curve(e, n ? BLUE : FROST, n ? 1.2 : 2.4, n ? 0.75 - n * 0.055 : 1);
      curve((k) => -e(k), n ? BLUE : FROST, n ? 1.2 : 2.4, n ? 0.75 - n * 0.055 : 1);
    }
    const edge = Math.max(0, Math.min(1, -m / 0.3));
    if (edge > 0) {
      // Schematic edge states: cross at k = 0 and merge with the bulk bands at ±K.
      const K = 1.2;
      const e = (k: number) => Math.sqrt(k * k + m * m) * Math.sin((Math.PI * k) / (2 * K));
      curve(e, AMBER, 2.8, edge, K);
      curve((k) => -e(k), CYAN, 2.8, edge, K);
    }
    c.globalAlpha = 1;
  },
};

// Graphene with a pore, and CO₂ molecules settling into it.
const pore: Scene = {
  caption: "CO₂ molecules at a pore in graphene",
  draw(c, w, h, t) {
    const a = Math.max(17, w / 26);
    const S3 = Math.sqrt(3);
    // Centre the pore on a hexagon and remove whole rings (54 atoms), so no atom is left dangling.
    const cx = Math.round((w * 0.56) / (S3 * a)) * S3 * a;
    const cy = 3 * a * Math.round((h * 0.5 + a) / (3 * a)) - a;
    const R = a * 4.7;
    const inPore = (x: number, y: number) => Math.hypot(x - cx, y - cy) < R;
    c.lineWidth = 1.8;
    c.strokeStyle = BLUE;
    const atoms: [number, number][] = [];
    for (let row = -1; row * 1.5 * a < h + 2 * a; row++) {
      for (let col = -1; col * S3 * a < w + 2 * a; col++) {
        const x = (col + (row % 2 ? 0.5 : 0)) * S3 * a;
        const y = row * 1.5 * a;
        if (inPore(x, y)) continue;
        atoms.push([x, y]);
        const y2 = y + a;
        // second atom of the cell sits straight below; bonds run down and to both lower neighbours
        if (!inPore(x, y2)) {
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x, y2);
          c.stroke();
        }
      }
    }
    for (let row = -1; row * 1.5 * a < h + 2 * a; row++) {
      for (let col = -1; col * S3 * a < w + 2 * a; col++) {
        const x = (col + (row % 2 ? 0.5 : 0)) * S3 * a;
        const y = row * 1.5 * a + a;
        if (inPore(x, y)) continue;
        atoms.push([x, y]);
        for (const s of [-1, 1]) {
          const x2 = x + (s * S3 * a) / 2;
          const y2 = y + a / 2;
          if (inPore(x2, y2)) continue;
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x2, y2);
          c.stroke();
        }
      }
    }
    for (const [x, y] of atoms) dot(c, x, y, 3, "#aab6ee");
    const from = [
      [-0.9, -0.8, 0.4],
      [1.1, -0.6, 2.1],
      [0.2, 1.2, 1.2],
    ];
    from.forEach(([dx, dy, turn], i) => {
      const k = swing(t + 6 - i * 0.7, 14);
      const ang = i * 2.1 + 0.5;
      const x = cx + Math.cos(ang) * R * 0.48 * k + dx * w * 0.4 * (1 - k);
      const y = cy + Math.sin(ang) * R * 0.48 * k + dy * h * 0.5 * (1 - k);
      const r = turn + t * 0.25;
      const ox = Math.cos(r) * a * 0.62;
      const oy = Math.sin(r) * a * 0.62;
      dot(c, x - ox, y - oy, a * 0.36, AMBER);
      dot(c, x + ox, y + oy, a * 0.36, AMBER);
      dot(c, x, y, a * 0.42, FROST);
    });
  },
};

// Corner-sharing octahedra of a perovskite seen from above, tilting in alternate directions.
const perovskite: Scene = {
  caption: "Octahedra tilting in a perovskite",
  draw(c, w, h, t) {
    const a = Math.max(46, w / 9);
    const th = -0.28 + 0.56 * swing(t, 10);
    // Neighbours stay joined at the corners, so the lattice contracts as they turn.
    const L = a * Math.cos(th);
    const r = a / 2;
    const nx = Math.ceil(w / L / 2) + 1;
    const ny = Math.ceil(h / L / 2) + 1;
    for (let i = -nx; i <= nx; i++) {
      for (let j = -ny; j <= ny; j++) {
        const x = w / 2 + i * L;
        const y = h / 2 + j * L;
        const s = (i + j) % 2 ? -th : th;
        c.beginPath();
        for (let q = 0; q < 4; q++) {
          const g = s + (q * Math.PI) / 2;
          if (q) c.lineTo(x + r * Math.cos(g), y + r * Math.sin(g));
          else c.moveTo(x + r * Math.cos(g), y + r * Math.sin(g));
        }
        c.closePath();
        c.fillStyle = (i + j) % 2 ? "rgba(95,115,214,0.55)" : "rgba(95,115,214,0.3)";
        c.fill();
        c.strokeStyle = "#aab6ee";
        c.lineWidth = 1.5;
        c.stroke();
        dot(c, x, y, a * 0.07, FROST);
        dot(c, x + L / 2, y + L / 2, a * 0.12, AMBER);
        for (let q = 0; q < 4; q++) {
          const g = s + (q * Math.PI) / 2;
          dot(c, x + r * Math.cos(g), y + r * Math.sin(g), a * 0.05, CYAN);
        }
      }
    }
  },
};

const pixels: Scene = {
  caption: "",
  draw(c, w, h, t) {
    const s = 22;
    for (let i = 0; i * s < w; i++) {
      for (let j = 0; j * s < h; j++) {
        const n = Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1;
        const edge = 1 - (i * s) / w;
        const on = n < edge * (0.85 + 0.15 * Math.sin(t * 0.6 + n * 20));
        if (!on) continue;
        c.fillStyle = n < 0.06 ? AMBER : BLUE;
        c.globalAlpha = 0.35 + 0.6 * edge;
        c.fillRect(i * s, j * s, s - 3, s - 3);
      }
    }
    c.globalAlpha = 1;
  },
};

const SCENES: Record<string, Scene> = {
  "spin-orbit": spin,
  "topo-magnetic": bands,
  functional: pore,
  "ml-energy": perovskite,
};

export function ThemeVisual({ id, className = "" }: { id: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const scene = SCENES[id] ?? pixels;

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let visible = false;
    let t = 0;
    let last = 0;

    const paint = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const { clientWidth: w, clientHeight: h } = canvas;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      // The still picture shows a point where each scene is readable.
      scene.draw(ctx, w, h, still ? 4.6 : t);
    };
    const loop = (now: number) => {
      t += Math.min(0.05, (now - last) / 1000);
      last = now;
      paint();
      raf = requestAnimationFrame(loop);
    };

    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting === visible) return;
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible && !still) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    });
    io.observe(canvas);
    const ro = new ResizeObserver(paint);
    ro.observe(canvas);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, [scene]);

  return (
    <div className={`relative overflow-hidden bg-ink ${className}`}>
      <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />
      {scene.caption && (
        <p className="absolute bottom-3 left-3 rounded-[3px] bg-ink/85 px-2 py-1 text-[0.78rem] text-frost">
          {scene.caption}
        </p>
      )}
    </div>
  );
}
