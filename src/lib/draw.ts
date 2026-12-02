import { PAPERS, type Paper, type Tint } from '../data/papers';

// Hand-inked drawings: seeded per paper, so every plate is its own drawing.
type Pt = [number, number];
export type Tape = [number, number, number]; // x, y, angle
interface PenOpts { w?: number; j?: number; op?: number; fill?: string; noline?: boolean; twice?: boolean; closed?: boolean; n?: number; rot?: number; r?: number; ry?: number; }
export interface Pen {
  lines: string[]; fills: string[];
  poly(pts: number[][], o?: PenOpts): void;
  line(x1: number, y1: number, x2: number, y2: number, o?: PenOpts): void;
  ell(cx: number, cy: number, rx: number, ry: number, o?: PenOpts): void;
  rect(x: number, y: number, w: number, h: number, o?: PenOpts): void;
  arc(cx: number, cy: number, r: number, a0: number, a1: number, o?: PenOpts): void;
  dot(x: number, y: number, r?: number, c?: string): void;
  dash(x1: number, y1: number, x2: number, y2: number, n?: number, o?: PenOpts): void;
  wave(x0: number, x1: number, y: number, amp: number, len: number, o?: PenOpts): void;
  arrow(x: number, y: number, ang: number, s?: number): void;
  waves(x: number, y: number, a: number, n?: number, gap?: number, spread?: number): void;
  drop(x: number, y: number, s?: number, o?: PenOpts): void;
  hatch(x: number, y: number, w: number, h: number, n?: number): void;
}
type Motif = (p: Pen, A: string, B: string) => Tape[];

const INK: Record<Tint, string> = { sky: 'var(--petal-blue)', orchid: 'var(--plum)', apricot: 'var(--rust)', sage: 'var(--moss)', lilac: 'var(--plum)', frost: 'var(--petal-blue)', blush: 'var(--rust)', lemon: 'var(--moss)' };
export function hashStr(str: string): number { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
export function rng(seed: number): () => number { let a = seed; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
let plateCount = 0;
const f1 = (n: number) => n.toFixed(1);

export function makePen(R: () => number, inkVar: string): Pen {
  const lines: string[] = [], fills: string[] = [], j = (a: number) => (R() - .5) * a;
  const sub = (pts: number[][], closed?: boolean): Pt[] => { const out: Pt[] = [], n = pts.length, m = closed ? n : n - 1;
    for (let i = 0; i < m; i++) { const a = pts[i], b = pts[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.ceil(L / 14));
      for (let t = 0; t < k; t++) out.push([a[0] + (b[0] - a[0]) * t / k, a[1] + (b[1] - a[1]) * t / k]); }
    if (!closed) out.push([pts[n - 1][0], pts[n - 1][1]]); return out; };
  const smooth = (p: Pt[], closed?: boolean): string => { if (p.length < 3) return `M${f1(p[0][0])} ${f1(p[0][1])} L${f1(p[1][0])} ${f1(p[1][1])}`;
    const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (closed) { let d = `M${f1(mid(p[p.length - 1], p[0])[0])} ${f1(mid(p[p.length - 1], p[0])[1])}`;
      for (let i = 0; i < p.length; i++) { const m = mid(p[i], p[(i + 1) % p.length]); d += ` Q${f1(p[i][0])} ${f1(p[i][1])} ${f1(m[0])} ${f1(m[1])}`; } return d + 'Z'; }
    let d = `M${f1(p[0][0])} ${f1(p[0][1])}`; for (let i = 1; i < p.length - 1; i++) { const m = mid(p[i], p[i + 1]); d += ` Q${f1(p[i][0])} ${f1(p[i][1])} ${f1(m[0])} ${f1(m[1])}`; }
    return d + ` L${f1(p[p.length - 1][0])} ${f1(p[p.length - 1][1])}`; };
  const pen: Pen = {
    lines, fills,
    poly(pts, o = {}) { const amp = o.j ?? 1.5; const p = sub(pts, o.closed).map(([x, y]): Pt => [x + j(amp), y + j(amp)]); const d = smooth(p, o.closed);
      if (o.fill) fills.push(`<path d="${d}" style="fill:${o.fill}"/>`);
      if (!o.noline) lines.push(`<path d="${d}" stroke-width="${o.w || 1.15}"${o.op ? ` opacity="${o.op}"` : ''}/>`);
      if (o.twice) { const q = p.map(([x, y]): Pt => [x + .9 + j(.8), y + .7 + j(.8)]); lines.push(`<path d="${smooth(q, o.closed)}" stroke-width=".55" opacity=".55"/>`); } },
    line(x1, y1, x2, y2, o = {}) { pen.poly([[x1, y1], [x2, y2]], o); },
    ell(cx, cy, rx, ry, o = {}) { const n = o.n || 22, r = (o.rot || 0) * Math.PI / 180, pts: Pt[] = [];
      for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, x = Math.cos(a) * rx, y = Math.sin(a) * ry; pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]); }
      pen.poly(pts, { ...o, closed: true, j: o.j ?? 1.1 }); },
    rect(x, y, w, h, o = {}) { const r = Math.min(o.r || 2, w / 2, h / 2);
      pen.poly([[x + r, y], [x + w - r, y], [x + w, y + r], [x + w, y + h - r], [x + w - r, y + h], [x + r, y + h], [x, y + h - r], [x, y + r]], { ...o, closed: true, j: o.j ?? .9 }); },
    arc(cx, cy, r, a0, a1, o = {}) { const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * r / 10)), pts: Pt[] = [];
      for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * (o.ry ? o.ry / r * r : r)]); } pen.poly(pts, o); },
    dot(x, y, r = 2, c) { lines.push(`<circle cx="${f1(x + j(.6))}" cy="${f1(y + j(.6))}" r="${f1(r)}" style="fill:${c || inkVar}" stroke="none"/>`); },
    dash(x1, y1, x2, y2, n = 8, o = {}) { for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + .55) / n; pen.line(x1 + (x2 - x1) * t0, y1 + (y2 - y1) * t0, x1 + (x2 - x1) * t1, y1 + (y2 - y1) * t1, { w: o.w || .9, j: .5 }); } },
    wave(x0, x1, y, amp, len, o = {}) { const pts: Pt[] = []; for (let x = x0; x <= x1; x += len / 4) pts.push([x, y + Math.sin((x - x0) / len * 2 * Math.PI) * amp]); pen.poly(pts, { j: .6, ...o }); },
    arrow(x, y, ang, s = 7) { pen.line(x, y, x - Math.cos(ang - .5) * s, y - Math.sin(ang - .5) * s, { w: 1, j: .3 }); pen.line(x, y, x - Math.cos(ang + .5) * s, y - Math.sin(ang + .5) * s, { w: 1, j: .3 }); },
    waves(x, y, a, n = 3, gap = 8, spread = .6) { for (let i = 1; i <= n; i++) pen.arc(x, y, i * gap, a - spread, a + spread, { w: .9, j: .5 }); },
    drop(x, y, s = 1, o = {}) { pen.poly([[x, y - 7 * s], [x + 2.4 * s, y - 2.6 * s], [x + 4 * s, y + 1.5 * s], [x + 2.6 * s, y + 4.6 * s], [x, y + 5.4 * s], [x - 2.6 * s, y + 4.6 * s], [x - 4 * s, y + 1.5 * s], [x - 2.4 * s, y - 2.6 * s]], { ...o, closed: true, j: .5 }); },
    hatch(x, y, w, h, n = 5) { for (let i = 1; i <= n; i++) { const t = i / (n + 1); pen.line(x + w * t, y, x + w * t - h * .35, y + h, { w: .6, op: .7, j: .4 }); } },
  };
  return pen;
}

export const MOTIFS: Record<string, Motif> = {
  orb(p, A, B) { p.wave(30, 270, 152, 5, 44, { w: 1.2, twice: true }); p.wave(55, 245, 168, 4, 36, { w: .8 }); p.wave(80, 220, 182, 3, 30, { w: .6 });
    p.ell(150, 140, 40, 20, { fill: A, twice: true }); p.ell(150, 126, 26, 12, { fill: B }); p.line(112, 141, 188, 141, { w: .8 }); p.line(150, 114, 150, 58, { w: 1.5, twice: true }); p.dot(150, 56, 3); p.waves(150, 56, -Math.PI / 2 - .9, 3, 9, .45); p.waves(150, 56, -Math.PI / 2 + .9, 3, 9, .45); p.rect(142, 82, 16, 12, { r: 2, fill: A }); return [[150, 100, 8], [228, 156, -14]]; },
  cane(p, A, B) { p.line(30, 206, 270, 206, { w: .8 }); p.line(112, 46, 190, 204, { w: 1.4, twice: true }); p.line(117, 44, 195, 202, { w: 1 }); p.arc(102, 46, 12, Math.PI, 2 * Math.PI, { w: 1.4 }); p.rect(124, 72, 26, 18, { r: 3, fill: A }); p.ell(137, 81, 4, 4, { fill: B }); p.rect(206, 52, 46, 22, { r: 2, fill: B }); p.hatch(206, 52, 46, 22, 4); p.dash(141, 76, 205, 60, 7); p.arc(96, 46, 20, Math.PI * .9, Math.PI * 1.25, { w: .8 }); p.arc(96, 46, 26, Math.PI * .9, Math.PI * 1.25, { w: .7 }); p.ell(190, 205, 6, 2, { fill: A }); return [[160, 140, 64], [228, 60, -10]]; },
  glove(p, A, B) { p.rect(114, 112, 72, 66, { r: 14, fill: A, twice: true }); [[114, 50], [132, 58], [150, 54], [168, 42]].forEach(([x, h]) => { p.rect(x, 112 - h, 16, h + 10, { r: 8, fill: A }); p.dot(x + 8, 112 - h * .7, 2.2); p.dot(x + 8, 112 - h * .3, 2.2); p.dot(x + 8, 118, 2.2); });
    p.ell(106, 146, 10, 24, { rot: 18, fill: A }); p.dot(104, 136, 2.2); p.rect(122, 178, 56, 18, { r: 4, fill: B }); p.poly([[178, 188], [204, 200], [228, 186]], { w: 1 }); p.rect(226, 170, 36, 26, { r: 3, fill: B }); p.dot(236, 183, 1.6); p.dot(246, 183, 1.6); return [[150, 186, 4], [246, 176, -12]]; },
  coil(p, A, B) { p.ell(108, 115, 30, 50, { fill: B, twice: true }); p.ell(108, 115, 18, 34, { fill: 'var(--paper)' }); p.line(108, 65, 204, 65, { w: 1.2 }); p.line(108, 165, 204, 165, { w: 1.2 }); p.arc(204, 115, 50, -Math.PI / 2, Math.PI / 2, { w: 1.2 });
    for (let x = 126; x <= 196; x += 12) p.arc(x, 115, 50, -Math.PI / 2, Math.PI / 2, { w: .8, op: .8 }); p.rect(190, 150, 34, 20, { r: 3, fill: A }); p.poly([[224, 160], [244, 170], [262, 156], [276, 166]], { w: 1 }); p.dot(200, 160, 1.6); p.dot(210, 160, 1.6); return [[160, 64, 4], [160, 166, -6]]; },
  irrigation(p, A, B) { p.poly([[40, 170], [260, 170], [260, 206], [40, 206]], { closed: true, fill: B, w: .8 }); p.hatch(50, 176, 200, 26, 12); p.line(44, 166, 256, 166, { w: 1.6 });
    p.poly([[130, 166], [128, 138], [132, 104]], { w: 1.4 }); p.poly([[130, 132], [104, 118], [96, 102], [116, 106]], { closed: true, fill: 'var(--wa-sage-1)' }); p.poly([[131, 118], [158, 100], [168, 84], [148, 92]], { closed: true, fill: 'var(--wa-sage-1)' });
    p.drop(96, 182, 1.1, { fill: A }); p.drop(112, 192, .9, { fill: A }); p.rect(196, 112, 10, 76, { r: 2, fill: A }); p.rect(188, 96, 26, 20, { r: 3, fill: A }); p.line(201, 96, 201, 76, { w: 1 }); p.waves(201, 76, -Math.PI / 2, 2, 8, .7); return [[201, 150, 4], [80, 166, -4]]; },
  airchain(p, A, B) { p.line(150, 104, 150, 210, { w: 1.6, twice: true }); p.rect(120, 60, 60, 46, { r: 6, fill: A, twice: true }); for (let y = 70; y <= 94; y += 8) p.line(130, y, 168, y, { w: .8 }); p.dot(172, 66, 2, 'var(--marigold)');
    [[70, 70, 3], [88, 100, 2], [62, 128, 4], [96, 150, 2.5], [210, 64, 2.5], [232, 96, 4], [214, 130, 2], [246, 150, 3], [80, 186, 2], [226, 182, 2.5]].forEach(([x, y, r], i) => p.ell(x, y, r, r, { fill: i % 2 ? B : A, w: .8, n: 10 }));
    p.ell(186, 196, 12, 7, { rot: -20 }); p.ell(204, 190, 12, 7, { rot: -20, fill: B }); return [[150, 150, 80], [150, 62, 4]]; },
  eog(p, A, B) { p.poly([[90, 112], [120, 88], [150, 80], [182, 88], [210, 112], [182, 136], [150, 144], [120, 136]], { closed: true, fill: B, twice: true, j: 1 }); p.ell(150, 112, 20, 20, { fill: A }); p.dot(150, 112, 7); p.dot(144, 106, 2, 'var(--paper)');
    [[74, 90], [226, 90], [150, 52]].forEach(([x, y]) => { p.ell(x, y, 7, 7, { fill: A }); p.dot(x, y, 1.8); }); p.poly([[74, 97], [70, 160], [90, 176]], { w: .8 }); p.poly([[226, 97], [232, 160], [212, 176]], { w: .8 });
    p.poly([[50, 196], [80, 196], [84, 178], [110, 178], [114, 196], [150, 196], [154, 212], [186, 212], [190, 196], [250, 196]], { w: 1.2, j: .6 }); return [[74, 140, 80], [226, 140, 100]]; },
  graspion(p, A, B) { ([[96, 116, A], [178, 92, B], [196, 164, A]] as [number, number, string][]).forEach(([x, y, c]) => { p.ell(x, y, 24, 15, { fill: c, twice: true }); p.line(x - 22, y + 4, x + 22, y + 4, { w: .8 });
      [-14, -5, 5, 14].forEach(d => p.line(x + d, y + 12, x + d - 6, y + 22, { w: 1 })); p.dot(x, y - 10, 2.2, 'var(--marigold)'); p.arc(x - 30, y, 10, Math.PI * .7, Math.PI * 1.3, { w: .7 }); p.arc(x - 30, y, 16, Math.PI * .75, Math.PI * 1.25, { w: .6 }); });
    p.dash(120, 110, 156, 96, 5); p.dash(186, 108, 194, 146, 5); p.dash(112, 128, 172, 162, 6); return [[96, 140, -8], [196, 186, 6]]; },
  covol(p, A, B) { p.rect(78, 66, 74, 100, { r: 7, fill: A, twice: true }); p.rect(150, 82, 74, 100, { r: 7, fill: B, twice: true });
    const st = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 9 : 22; st.push([115 + Math.cos(a) * r, 114 + Math.sin(a) * r]); } p.poly(st, { closed: true, fill: B, j: .6 });
    p.ell(187, 120, 14, 14, { fill: A }); p.rect(176, 146, 22, 16, { r: 2 }); p.arc(152, 196, 30, Math.PI * .15, Math.PI * .85, { w: 1.1 }); p.arrow(126, 208, Math.PI * 1.15); p.arc(152, 56, 30, Math.PI * 1.15, Math.PI * 1.85, { w: 1.1 }); p.arrow(178, 44, Math.PI * .15); return [[114, 70, -6], [190, 180, 8]]; },
  squid(p, A, B) { p.wave(20, 280, 44, 3, 40, { w: 1 }); p.poly([[66, 120], [84, 104], [150, 98], [206, 108], [226, 120], [206, 132], [150, 142], [84, 136]], { closed: true, fill: A, twice: true });
    p.poly([[204, 108], [238, 92], [226, 116]], { closed: true, fill: B }); p.poly([[204, 132], [238, 148], [226, 124]], { closed: true, fill: B }); p.dot(88, 116, 3); p.line(140, 98, 140, 58, { w: 1 }); p.dot(140, 56, 2.2);
    [-8, 0, 8].forEach(d => p.wave(232, 286, 120 + d, 2.5, 18, { w: .8 })); [[60, 80, 3], [48, 96, 2], [70, 64, 2.4], [252, 98, 2], [260, 140, 2.6]].forEach(([x, y, r]) => p.ell(x, y, r, r, { n: 10, w: .7 }));
    p.line(150, 142, 150, 170, { w: 1 }); p.drop(150, 182, 1, { fill: B }); return [[120, 98, -6], [180, 142, 6]]; },
  radar(p, A, B) { p.rect(36, 56, 190, 14, { r: 2, fill: B, twice: true }); p.line(62, 70, 62, 210, { w: 1.6 }); p.line(200, 70, 200, 150, { w: 1.6 }); p.rect(124, 70, 34, 22, { r: 3, fill: A }); p.dot(141, 81, 2.4);
    p.dash(134, 94, 114, 160, 7); p.dash(150, 94, 170, 160, 7); p.wave(60, 270, 162, 4, 40, { w: 1.2, twice: true }); p.wave(70, 260, 178, 3, 34, { w: .8 }); p.wave(90, 240, 192, 2, 28, { w: .6 });
    p.line(244, 100, 244, 206, { w: 1.2 }); for (let y = 106; y <= 202; y += 12) p.line(244, y, y % 24 ? 252 : 256, y, { w: .8 }); p.poly([[234, 162], [240, 162]], { w: 1.4 }); return [[62, 120, 80], [200, 110, 96]]; },
  drongo(p, A, B) { p.poly([[30, 178], [110, 160], [190, 150], [270, 132]], { w: 2, twice: true }); p.poly([[200, 148], [222, 126], [236, 118]], { w: 1.1 });
    p.poly([[224, 126], [236, 108], [248, 122], [236, 130]], { closed: true, fill: 'var(--wa-sage-1)' }); p.poly([[90, 166], [76, 148], [92, 144]], { closed: true, fill: 'var(--wa-sage-1)' });
    p.ell(140, 130, 26, 14, { rot: -18, fill: A, twice: true }); p.ell(164, 112, 11, 10, { fill: A }); p.poly([[174, 110], [186, 112], [174, 115]], { closed: true, fill: B, j: .3 }); p.dot(166, 109, 1.8);
    p.poly([[118, 140], [100, 172], [90, 196], [98, 186]], { w: 1.2 }); p.poly([[122, 142], [116, 178], [118, 202], [124, 190]], { w: 1.2 }); p.poly([[132, 134], [146, 124], [152, 132]], { fill: B, closed: true, j: .4 });
    p.line(140, 142, 136, 156, { w: 1 }); p.line(148, 140, 148, 154, { w: 1 }); p.waves(188, 108, -.35, 3, 9, .5); return [[60, 172, -14], [250, 136, -18]]; },
  waggle(p, A, B) { p.poly([[100, 96], [155, 66], [210, 96]], { closed: true, fill: A, twice: true }); p.rect(108, 96, 94, 42, { r: 2, fill: B }); p.rect(104, 138, 102, 46, { r: 2, fill: A }); p.line(140, 172, 170, 172, { w: 1.6 });
    p.line(114, 184, 110, 206, { w: 1.2 }); p.line(196, 184, 200, 206, { w: 1.2 }); p.rect(212, 118, 24, 22, { r: 3, fill: B }); p.line(224, 118, 224, 100, { w: 1 }); p.waves(224, 100, -Math.PI / 2, 2, 8, .7);
    [[70, 90], [60, 150], [244, 170], [140, 44]].forEach(([x, y]) => { p.ell(x, y, 7, 4.5, { fill: 'var(--wa-lemon-1)', w: 1, n: 12 }); p.line(x - 2, y - 4, x - 2, y + 4, { w: .7 }); p.line(x + 2, y - 4, x + 2, y + 4, { w: .7 }); p.ell(x - 1, y - 7, 4, 3, { w: .7, n: 10 }); p.ell(x + 3, y - 7, 4, 3, { w: .7, n: 10 }); });
    p.dash(78, 92, 102, 112, 5); p.dash(68, 146, 100, 158, 5); return [[155, 96, 4], [155, 184, -4]]; },
  wqm(p, A, B) { p.line(40, 200, 200, 200, { w: .8 }); p.rect(108, 70, 18, 124, { r: 3, fill: B, twice: true }); p.rect(126, 84, 46, 12, { r: 3, fill: B }); p.poly([[117, 70], [100, 46], [86, 42]], { w: 1.4 }); p.dot(86, 42, 3);
    p.drop(168, 112, 1.1, { fill: A }); p.drop(168, 134, 1.4, { fill: A }); p.poly([[142, 156], [196, 156], [190, 198], [148, 198]], { closed: true, fill: A }); p.line(180, 140, 180, 190, { w: 1 }); p.rect(176, 132, 10, 10, { r: 2, fill: B });
    p.rect(214, 96, 42, 72, { r: 7, fill: 'var(--paper)', twice: true }); p.rect(222, 112, 26, 14, { r: 3, fill: A }); p.line(222, 136, 248, 136, { w: .7 }); p.line(222, 144, 242, 144, { w: .7 }); p.waves(235, 92, -Math.PI / 2, 2, 8, .7); return [[117, 120, 90], [235, 166, -8]]; },
  maglev(p, A, B) { p.rect(100, 182, 100, 18, { r: 3, fill: B, twice: true }); p.line(146, 182, 146, 54, { w: 1.2 }); p.line(154, 182, 154, 54, { w: 1.2 }); p.ell(150, 54, 4, 2, {});
    [168, 128, 92].forEach((y, i) => { p.ell(150, y, 44, 11, { fill: i === 1 ? B : A, twice: true }); p.ell(150, y, 14, 4, { fill: 'var(--paper)' }); p.line(106, y, 106, y + 5, { w: .8 }); p.line(194, y, 194, y + 5, { w: .8 }); p.arc(150, y + 5, 44, .1, Math.PI - .1, { w: .8 }); });
    p.line(226, 104, 226, 128, { w: .9 }); p.arrow(226, 104, -Math.PI / 2, 5); p.arrow(226, 128, Math.PI / 2, 5); p.line(226, 140, 226, 166, { w: .9 }); p.arrow(226, 140, -Math.PI / 2, 5); p.arrow(226, 166, Math.PI / 2, 5); return [[150, 192, 2], [150, 60, -6]]; },
  vulcan(p, A, B) { p.rect(116, 116, 68, 60, { r: 8, fill: B, twice: true }); const finger = (x: number, segs: number[], bend: number) => { let y = 116; segs.forEach((h, i) => { const dx = bend * i * 4; p.rect(x + dx, y - h, 14, h, { r: 3, fill: A }); p.ell(x + dx + 7, y, 4, 4, { fill: 'var(--paper)', n: 10 }); y -= h + 2; }); };
    finger(118, [22, 18, 14], 0); finger(136, [16, 10], 1); finger(154, [14, 10], 1); finger(170, [12, 8], 1); p.ell(106, 146, 9, 22, { rot: 28, fill: A }); p.ell(100, 128, 6, 9, { rot: 28, fill: A });
    p.rect(124, 176, 52, 26, { r: 3, fill: A }); [132, 168].forEach(x => p.dot(x, 189, 1.8)); p.poly([[176, 194], [204, 206], [230, 196], [258, 206]], { w: 1 }); p.poly([[130, 202], [120, 214], [96, 210]], { w: 1 }); return [[150, 186, -6], [125, 70, 70]]; },
  aed(p, A, B) { p.rect(96, 70, 104, 88, { r: 14, fill: A, twice: true }); p.arc(148, 70, 18, Math.PI, 2 * Math.PI, { w: 1.4 });
    p.poly([[148, 136], [124, 114], [122, 100], [134, 92], [148, 102], [162, 92], [174, 100], [172, 114]], { closed: true, fill: B, j: .7 }); p.poly([[152, 104], [140, 118], [148, 118], [143, 130], [157, 113], [149, 113]], { closed: true, fill: 'var(--marigold)', w: 1, j: .2 });
    p.poly([[230, 116], [244, 98], [246, 86], [238, 76], [230, 74], [222, 76], [214, 86], [216, 98]], { closed: true, fill: B, twice: true }); p.ell(230, 88, 5, 5, { fill: 'var(--paper)' }); p.dash(60, 200, 132, 176, 6); p.dash(160, 176, 226, 124, 7); return [[148, 160, 4], [230, 70, -12]]; },
  neonatal(p, A, B) { p.poly([[64, 180], [96, 158], [140, 152], [178, 148], [214, 154], [236, 180]], { closed: true, fill: A, twice: true }); p.ell(108, 150, 20, 18, { fill: B }); p.arc(102, 150, 4, .2, Math.PI - .2, { w: 1 }); p.arc(116, 150, 4, .2, Math.PI - .2, { w: 1 });
    p.line(140, 158, 224, 164, { w: .7, op: .7 }); p.rect(128, 34, 44, 24, { r: 4, fill: B }); p.ell(150, 58, 7, 4, { fill: A }); p.dash(144, 62, 112, 128, 7); p.dash(156, 62, 186, 144, 7);
    p.poly([[56, 206], [100, 206], [108, 194], [114, 216], [120, 200], [128, 206], [244, 206]], { w: 1.2, j: .4 }); return [[150, 40, 0], [214, 168, -10]]; },
  sonic(p, A, B) { p.line(100, 204, 136, 60, { w: 1.4, twice: true }); p.line(172, 204, 136, 60, { w: 1.4, twice: true }); for (let y = 90; y < 200; y += 22) { const h = (y - 60) / 144 * 36; p.line(136 - h, y, 136 + h, y + 22, { w: .7 }); p.line(136 + h, y, 136 - h, y + 22, { w: .7 }); }
    p.dot(136, 58, 3.4, 'var(--marigold)'); p.waves(136, 58, -Math.PI / 2 - 1, 3, 10, .45); p.waves(136, 58, -Math.PI / 2 + 1, 3, 10, .45);
    p.rect(206, 118, 46, 78, { r: 7, fill: A, twice: true }); p.rect(212, 128, 34, 46, { r: 2, fill: 'var(--paper)' }); [136, 144, 152, 160].forEach((y, i) => p.line(216, y, i % 2 ? 236 : 242, y, { w: .7 })); p.line(246, 118, 252, 96, { w: 1 }); p.rect(176, 92, 26, 14, { r: 5, fill: B }); return [[136, 170, 8], [229, 196, 4]]; },
  ultraseg(p, A, B) { p.poly([[106, 140], [60, 204], [152, 204]], { closed: true, fill: A }); [176, 190].forEach(y => p.arc(106, 140, y - 140, Math.PI / 2 - .6, Math.PI / 2 + .6, { w: .8 })); p.ell(112, 186, 14, 9, { w: 1, n: 14 });
    p.rect(94, 56, 24, 66, { r: 10, fill: B, twice: true }); p.rect(86, 118, 40, 22, { r: 6, fill: A }); p.poly([[106, 56], [110, 36], [130, 28], [150, 34]], { w: 1 });
    p.rect(190, 78, 52, 88, { r: 8, fill: 'var(--paper)', twice: true }); p.poly([[216, 104], [198, 148], [234, 148]], { closed: true, fill: A }); p.ell(218, 136, 7, 5, { w: .9, n: 12 }); p.dash(206, 92, 228, 92, 4); return [[106, 80, 6], [216, 166, -6]]; },
  bilirubin(p, A, B) { p.drop(82, 118, 6.5, { fill: A, twice: true }); p.ell(70, 112, 6, 9, { fill: 'var(--paper)', noline: true });
    p.rect(168, 72, 24, 96, { r: 3, fill: 'var(--paper)', twice: true }); p.rect(171, 120, 18, 45, { r: 2, fill: A }); p.ell(132, 100, 7, 7, { fill: B }); p.ell(132, 132, 7, 7, { fill: 'var(--wa-lemon-1)' });
    p.line(140, 100, 228, 100, { w: 1 }); p.line(140, 132, 228, 132, { w: 1 }); p.rect(228, 88, 18, 56, { r: 3, fill: B }); p.dot(237, 100, 1.8); p.dot(237, 132, 1.8); p.line(112, 160, 112, 196, { w: .8 }); p.line(112, 196, 246, 196, { w: .8 }); return [[180, 70, 4], [180, 170, -4]]; },
  crack(p, A, B) { for (let y = 40; y <= 200; y += 32) p.line(30, y, 270, y, { w: .5, op: .6 }); p.poly([[60, 36], [74, 70], [66, 96], [92, 128], [84, 152], [110, 184], [104, 208]], { w: 1.8, j: .8, twice: true }); p.poly([[92, 128], [118, 136]], { w: 1 });
    p.rect(150, 82, 74, 60, { r: 9, fill: A, twice: true }); p.ell(187, 112, 19, 19, { fill: B }); [0, 2.1, 4.2].forEach(a => p.arc(187, 112, 13, a, a + 1.2, { w: .9 })); p.dot(187, 112, 2.6);
    [[146, 78], [214, 78], [146, 136], [214, 136]].forEach(([x, y]) => p.rect(x, y, 14, 10, { r: 2, fill: B })); p.ell(158, 92, 5, 5, { fill: 'var(--paper)' }); p.dash(152, 96, 96, 132, 6); return [[187, 76, 10], [187, 146, -6]]; },
  spectro(p, A, B) { p.rect(70, 86, 100, 64, { r: 4, fill: B, twice: true }); p.hatch(70, 86, 100, 64, 7); p.rect(46, 104, 26, 28, { r: 5, fill: A }); p.ell(46, 118, 7, 7, { fill: 'var(--paper)' }); p.line(170, 112, 170, 124, { w: 2 });
    p.ell(236, 118, 8, 8, { fill: 'var(--wa-lemon-1)' }); p.line(228, 118, 172, 118, { w: 1 }); p.waves(244, 118, 0, 2, 8, .6);
    p.ell(150, 186, 30, 12, { fill: A, twice: true }); p.ell(150, 186, 6, 2.6, { fill: 'var(--paper)' }); p.arc(150, 186, 20, Math.PI * 1.1, Math.PI * 1.9, { w: .7, ry: 8 }); p.poly([[128, 170], [108, 150]], { w: .8 }); p.poly([[150, 172], [150, 150]], { w: .8 }); p.poly([[172, 170], [192, 150]], { w: .8 }); return [[120, 84, -4], [120, 152, 4]]; },
  osa(p, A, B) { p.rect(46, 136, 160, 32, { r: 6, fill: B, twice: true }); p.rect(46, 96, 14, 80, { r: 3, fill: A }); p.line(56, 176, 56, 196, { w: 1.2 }); p.line(198, 168, 198, 196, { w: 1.2 }); p.ell(92, 132, 26, 10, { fill: 'var(--paper)' });
    p.ell(98, 118, 15, 14, { fill: A }); p.arc(94, 118, 3.5, .2, Math.PI - .2, { w: .9 }); p.poly([[112, 134], [140, 124], [176, 126], [204, 136]], { w: 1.1 }); p.rect(220, 132, 44, 40, { r: 3, fill: A }); p.line(226, 172, 226, 198, { w: 1 }); p.line(258, 172, 258, 198, { w: 1 });
    p.rect(228, 122, 26, 10, { r: 2, fill: 'var(--paper)' }); [1, 2, 3].forEach(i => p.arc(112, 108, 10 + i * 9, -.7, .1, { w: .8 })); return [[126, 140, 4], [242, 136, -10]]; },
  demand(p, A, B) { p.rect(60, 82, 82, 116, { r: 2, fill: B, twice: true }); for (let y = 94; y < 180; y += 22) for (let x = 70; x < 130; x += 22) p.rect(x, y, 12, 12, { r: 1 }); p.line(40, 198, 270, 198, { w: .8 });
    p.rect(182, 116, 48, 82, { r: 7, fill: A, twice: true }); p.rect(196, 108, 20, 8, { r: 2, fill: A }); p.poly([[210, 132], [196, 158], [210, 158], [200, 184]], { w: 1.6, j: .3 }); p.poly([[182, 170], [162, 170], [162, 150], [142, 150]], { w: 1 });
    p.poly([[60, 50], [100, 50], [112, 26], [122, 50], [250, 50]], { w: 1.1, j: .4 }); p.dash(112, 42, 250, 42, 9); return [[101, 84, 4], [206, 196, 2]]; },
  aems(p, A, B) { const pts = []; for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * Math.PI, r = i % 2 ? 34 : 42; pts.push([110 + Math.cos(a) * r, 128 + Math.sin(a) * r]); } p.poly(pts, { closed: true, fill: B, twice: true, j: .7 }); p.ell(110, 128, 13, 13, { fill: 'var(--paper)' }); p.dot(110, 128, 3);
    p.poly([[152, 128], [180, 128], [202, 150], [266, 150]], { w: 1.4 }); p.arc(190, 139, 13, -2.4, 1.9, { w: 1.6 }); p.rect(200, 162, 56, 38, { r: 4, fill: A }); p.rect(208, 170, 26, 12, { r: 2, fill: 'var(--paper)' }); p.dot(246, 176, 2, 'var(--marigold)');
    [0, 1, 2].forEach(i => p.wave(168, 266, 72 + i * 4, 9, 34, { w: .8, op: 1 - i * .2 })); return [[110, 82, 0], [228, 200, -6]]; },
  oral(p, A, B) { p.rect(108, 46, 86, 150, { r: 14, fill: B, twice: true }); p.rect(116, 66, 70, 110, { r: 3, fill: 'var(--paper)' }); p.dot(151, 56, 2.4);
    p.poly([[124, 122], [140, 110], [151, 114], [162, 110], [178, 122], [162, 140], [151, 143], [140, 140]], { closed: true, fill: A, j: .7 }); p.line(130, 123, 172, 123, { w: .9 }); [139, 147, 155, 163].forEach(x => p.line(x, 118, x, 124, { w: .7 }));
    [[122, 76, 1, 1], [180, 76, -1, 1], [122, 166, 1, -1], [180, 166, -1, -1]].forEach(([x, y, sx, sy]) => p.poly([[x, y + 10 * sy], [x, y], [x + 10 * sx, y]], { w: 1.2, j: .3 })); p.line(194, 120, 212, 120, { w: 1.6 }); return [[151, 44, 6], [151, 198, -6]]; },
  dfu(p, A, B) { p.poly([[132, 206], [112, 192], [104, 160], [110, 120], [116, 92], [130, 74], [150, 70], [170, 74], [178, 96], [174, 130], [166, 168], [158, 196]], { closed: true, fill: B, twice: true, j: 1.2 });
    [[124, 60, 9], [142, 54, 7], [157, 54, 6], [170, 58, 5.5], [180, 66, 5]].forEach(([x, y, r]) => p.ell(x, y, r, r * 1.2, { fill: B, n: 12 })); p.ell(140, 100, 16, 12, { fill: A, w: .8 }); p.ell(142, 182, 10, 8, { fill: A, w: .8 }); p.ell(140, 100, 7, 5, { fill: 'var(--marigold)', noline: true });
    p.rect(210, 80, 50, 34, { r: 5, fill: A, twice: true }); p.ell(226, 97, 7, 7, { fill: 'var(--paper)' }); p.ell(246, 97, 6, 6, { fill: B }); p.dash(210, 100, 176, 104, 6); return [[150, 140, 86], [235, 78, -8]]; },
  prenatal(p, A, B) { p.poly([[70, 40], [76, 80], [104, 112], [142, 136], [162, 170], [150, 204]], { w: 1.5, twice: true }); p.poly([[70, 40], [76, 80], [104, 112], [142, 136], [162, 170], [150, 204], [124, 204], [132, 172], [114, 142], [80, 116], [52, 84], [46, 40]], { closed: true, fill: A, noline: true, j: 1 }); p.arc(120, 160, 14, -2.2, .4, { w: .8, op: .7 }); p.poly([[46, 40], [52, 84], [80, 116]], { w: .8, op: .6 });
    p.rect(176, 108, 22, 52, { r: 9, fill: B, twice: true }); p.rect(166, 154, 34, 18, { r: 6, fill: A }); p.poly([[187, 108], [194, 86], [214, 80]], { w: 1 }); p.arc(150, 150, 66, -1.25, -.25, { w: 1 }); p.arrow(205, 112, .9);
    p.rect(216, 128, 50, 38, { r: 4, fill: 'var(--paper)', twice: true }); p.poly([[241, 136], [228, 160], [254, 160]], { closed: true, fill: B }); p.line(232, 172, 250, 172, { w: 1.2 }); return [[70, 120, 90], [241, 128, -6]]; }
};

// Each paper gets its own pair of colors. The cycle keeps look-alike hues four steps apart, so neighbours in the
// grid never share a hue; the second color's offset shifts every 8 papers, so no two papers share the same pair.
// The first paper is the featured sheet and gets lemon/frost, a pair no other paper uses.
const HUES: Tint[] = ['sky', 'apricot', 'orchid', 'sage', 'frost', 'blush', 'lilac', 'lemon'];
function pal(s: Paper): { p: Tint; q: Tint } { const i = Math.max(0, PAPERS.indexOf(s)); if (i === 0) return { p: 'lemon', q: 'frost' };
  const k = i - 1; return { p: HUES[k % 8], q: HUES[(k + 1 + Math.floor(k / 8)) % 8] }; }

export function plate(s: Paper, W: number, H: number, salt = ''): string {
  const R = rng(hashStr(s.id + salt)), j = (v: number) => (R() - .5) * v, uid = `p${++plateCount}`;
  const c = pal(s), ink = INK[c.p], A = `var(--wa-${c.p}-1)`, B = `var(--wa-${c.q}-1)`;
  const sc = Math.min(W / 300, H / 230) * .96, tx = (W - 300 * sc) / 2, ty = (H - 230 * sc) / 2;
  const pen = makePen(R, ink), draw = MOTIFS[s.id];
  const tapes = draw ? draw(pen, A, B) : [];
  const washes: [number, number, number, string][] = [[150 + j(40), 110 + j(24), 74, A], [150 + j(90), 150 + j(30), 56, B], [150 + j(110), 70 + j(20), 40, `var(--wa-${c.p}-2)`]];
  const tape = ([x, y, a]: Tape) => `<rect x="${f1(x - 18)}" y="${f1(y - 5.5)}" width="36" height="11" transform="rotate(${f1(a + j(8))} ${f1(x)} ${f1(y)})" style="fill:var(--tape);stroke:var(--tape-edge)" stroke-width=".5"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Illustration for paper No. ${s.num}">
    <defs><filter id="${uid}" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="3" seed="${hashStr(s.id) % 97}"/><feDisplacementMap in="SourceGraphic" scale="34"/><feGaussianBlur stdDeviation="5"/></filter></defs>
    <g transform="translate(${f1(tx)} ${f1(ty)}) scale(${sc.toFixed(3)})">
      <g filter="url(#${uid})" style="mix-blend-mode:var(--wash-blend)" opacity="var(--wash-opacity)">${washes.map(w => `<circle cx="${f1(w[0])}" cy="${f1(w[1])}" r="${w[2]}" style="fill:${w[3]}"/>`).join('')}</g>
      <g transform="translate(2.6 -2)" opacity=".8">${pen.fills.join('')}</g>
      <g fill="none" stroke-linecap="round" stroke-linejoin="round" style="stroke:${ink}">${pen.lines.join('')}</g>
      ${tapes.map(tape).join('')}
    </g>
  </svg>`;
}

export function logoSVG(): string {
  // Two pens, like the illustrations: blue ink for the paper, rust ink for the gear it turns into.
  const R = rng(hashStr('afterpaper-mark-4')), page = makePen(R, 'var(--petal-blue)'), gear = makePen(R, 'var(--rust)');
  page.poly([[20, 11], [62, 11], [78, 27], [78, 58], [52, 89], [20, 89]], { closed: true, fill: 'var(--paper)', noline: true, j: .6 });
  page.poly([[78, 58], [78, 27], [62, 11], [20, 11], [20, 89], [52, 89]], { w: 3.3, j: 1.3, twice: true });
  page.poly([[62, 11], [62, 27], [78, 27]], { closed: true, fill: 'var(--wa-sky-1)', w: 2.6, j: .7 });
  page.line(30, 40, 62, 40, { w: 2.6, j: .9 }); page.line(30, 52, 58, 52, { w: 2.6, j: .9 }); page.line(30, 64, 44, 64, { w: 2.6, j: .9 });
  const g: Pt[] = []; for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * Math.PI, r = i % 2 ? 14 : 20; g.push([72 + Math.cos(a) * r, 76 + Math.sin(a) * r]); }
  gear.poly(g, { closed: true, fill: 'var(--wa-apricot-1)', w: 3, j: .6, twice: true }); gear.ell(72, 76, 6, 6, { fill: 'var(--paper)', w: 2.6, j: .4, n: 12 }); gear.dot(72, 76, 1.8, 'var(--marigold)');
  const grp = (p: Pen, ink: string) => `<g transform="translate(2.6 -2)" opacity=".85">${p.fills.join('')}</g><g fill="none" stroke-linecap="round" stroke-linejoin="round" style="stroke:${ink}">${p.lines.join('')}</g>`;
  return `<svg viewBox="0 0 100 100"><defs><filter id="lgw" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="5"/><feDisplacementMap in="SourceGraphic" scale="16"/><feGaussianBlur stdDeviation="3.4"/></filter></defs>
    <g filter="url(#lgw)" style="mix-blend-mode:var(--wash-blend)" opacity="var(--wash-opacity)"><circle cx="44" cy="46" r="30" style="fill:var(--wa-orchid-2)"/><circle cx="70" cy="74" r="19" style="fill:var(--wa-apricot-2)"/></g>
    ${grp(page, 'var(--petal-blue)')}${grp(gear, 'var(--rust)')}</svg>`;
}

export function bigBloom(): string {
  return `<svg viewBox="0 0 620 520"><defs><filter id="bb" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="3" seed="11"/><feDisplacementMap in="SourceGraphic" scale="70"/><feGaussianBlur stdDeviation="14"/></filter></defs>
    <g filter="url(#bb)" style="mix-blend-mode:var(--wash-blend)" opacity="var(--wash-opacity)"><circle cx="400" cy="170" r="170" style="fill:var(--wa-orchid-2)"/><circle cx="270" cy="120" r="110" style="fill:var(--wa-sky-1)" opacity=".55"/><circle cx="470" cy="330" r="120" style="fill:var(--wa-apricot-1)" opacity=".55"/></g></svg>`;
}
