// Les poupées : sages tant qu'il y a de la lumière sur elles. Dans le noir, elles se lèvent et viennent, par saccades ; la lumière les fige où elles sont, tournées vers lui. Sans rendu.
import * as N from './niveau3.js'; const { X } = N, cl = (x, a, b) => Math.max(a, Math.min(b, x)), RAD = Math.PI / 180, arc = a => Math.atan2(Math.sin(a), Math.cos(a));
// chacune reste dans sa pièce : [x0, x1, z0, z1]
const PIECES = [[-5.9, X.porte1 - .55, -3.95, 2.35], [X.porte1 + .55, X.porte2 - .55, -6.6, 2.35], [X.porte2 + .55, X.porte3 - .55, -3.7, 2.35], [X.porte3 + .55, X.trou[0] - .5, -3.9, 2.35], [X.trou[1] + .5, X.porte4 - .55, -3.6, 2.35]];
export const sol3 = (x, z) => { let h = 0; for (const [a, b, c, d, y] of N.HAUTS) if (x > a && x < b && z > c && z < d && y > h) h = y; return h; };
export class Poupees {
  constructor(j) { this.j = j; this.graine = 11; this.L = N.POUPEES.map((p, i) => { const d = { ...p, i, x0: p.x, y0: p.y, z0: p.z, ry0: (p.ry || 0) * RAD, r: this.al() }; d.piece = PIECES.find(q => p.x > q[0] - .7 && p.x < q[1] + .7) || PIECES[0]; d.fige = p.pose === 'fixe' || p.pose === 'fixeA' || !!p.partie; return d; }); this.pres = []; this.range(); }
  al() { this.graine = (this.graine * 16807) % 2147483647; return this.graine / 2147483647; }
  range() { for (const d of this.L) this.chezElle(d); this.eveillees = 0; this.plusPres = 9; }
  chezElle(d) { d.x = d.x0; d.y = d.y0; d.z = d.z0; d.yaw = d.ry0; d.etat = 'sage'; d.t = 0; d.noir = 0; d.leve = d.pose === 'debout' || d.pose === 'boite' || d.fige ? 1 : 0; d.bras = 0; d.pas = 0; d.vit = 0; d.react = .15 + .35 * d.r; d.elan = 0; d.lum = 1; d.bouge = false; }
  // une poupée de plus, posée là par le récit
  place(d, x, z, yaw) { d.x = x; d.z = z; d.y = sol3(x, z); d.yaw = yaw; d.leve = 1; d.etat = 'sage'; d.vit = 0; }
  // éclairée ? la flamme de Mèche, les bougies, la veilleuse, les petites lampes
  eclaire(x, y, z) { for (const [a, b, c, r] of this.j.clartes) { const dx = x - a, dy = (y + .5 - b) * .45, dz = z - c; if (dx * dx + dy * dy + dz * dz < r * r) return true; } return false; }
  pas(dt) { const j = this.j, h = j.h, p = h.pos, noirLui = j.noirLui, abri = j.sousAbri, L = this.pres; L.length = 0; let ev = 0, mi = 99; for (const d of this.L) { if (Math.abs(d.x - p[0]) > 26) { if (d.etat !== 'sage' && !d.fige) this.chezElle(d); d.loin = true; continue; } d.loin = false; L.push(d); }
    for (const d of L) { if (d.fige) continue; d.t += dt; const lum = this.eclaire(d.x, d.y, d.z), dx = p[0] - d.x, dz = p[2] - d.z, D = Math.hypot(dx, dz); d.D = D;
      if (lum || j.treve) { if (d.etat === 'vient' || d.etat === 'rentre') { d.etat = 'sage'; d.t = 0; d.vit = 0; if (D < 7 && d.bouge) { j.evtP('fige', d, cl(1.3 - D / 6, .2, 1)); } } d.noir = 0; d.lum = 1; }
      else { d.lum = 0; d.noir += dt; if (d.noir > d.react + (j.lent || 0)) { const voit = Math.abs(dx) < (j.porteeP || 14) && p[0] > d.piece[0] - .4 && p[0] < d.piece[1] + .4; if (voit) { if (d.etat !== 'vient') { d.etat = 'vient'; d.t = 0; d.elan = .2; if (D < 9) j.evtP('eveil', d, cl(1.2 - D / 8, .15, 1)); } } else if (d.etat === 'vient' || (d.etat === 'sage' && (Math.abs(d.x - d.x0) > .1 || Math.abs(d.z - d.z0) > .1))) { d.etat = 'rentre'; d.t = 0; } } }
      if (d.etat === 'vient') { ev++; d.bouge = true; this.va(d, dt, abri && D < 3 ? this.bord(d, abri, p) : p, 1.65 + .6 * d.r, true); if (D < mi) mi = D; const by = Math.abs(p[1] - d.y); if (noirLui > .25 + (j.lent || 0) * .9 && !j.mort && !j.fini && j.etat === 'jeu' && D < (abri ? 1.02 : .62) && by < 1.0) j.prisPar(d); }
      else if (d.etat === 'rentre') { this.va(d, dt, [d.x0, d.y0, d.z0], 1.25, false); if (Math.hypot(d.x - d.x0, d.z - d.z0) < .12) { this.chezElle(d); } }
      const av = d.etat === 'vient' ? cl(1.5 - D / 2.6, .15, 1) : d.etat === 'sage' ? d.bras : 0; d.bras += (av - d.bras) * Math.min(1, dt * 7); }
    // elles ne se traversent pas, et cèdent quand il se faufile
    for (let a = 0; a < L.length; a++) { const A = L[a]; if (A.fige || A.leve < .5) continue; if (A.etat === 'vient') for (let b = 0; b < L.length; b++) { const B = L[b]; if (B === A || B.fige) continue; const x = A.x - B.x, z = A.z - B.z, q = x * x + z * z; if (q < .27 && Math.abs(A.y - B.y) < .6) { const e = Math.sqrt(q) || .01, m = (.52 - e) * .5; A.x += (x / e || .5) * m; A.z += (z / e || .5) * m; this.borne(A); } }
      const x = A.x - p[0], z = A.z - p[2], q = x * x + z * z; if (q < .235 && Math.abs(A.y - p[1]) < .8 && !j.mort && h.mode !== 'script') { const e = Math.sqrt(q) || .01, m = .485 - e, s = Math.abs(z) > .06 ? Math.sign(z) : (A.r < .5 ? 1 : -1); A.x += (x / e) * m * .55; A.z += (z / e) * m * .45 + s * m * .75; this.borne(A); j.frole(A); } }
    this.eveillees = ev; this.plusPres = mi; }
  borne(d) { const q = d.piece; d.x = cl(d.x, q[0], q[1]); d.z = cl(d.z, q[2], q[3]); }
  // il est caché dessous : elles s'accroupissent au bord et tendent les bras
  bord(d, a, p) { const [x0, x1, z0, z1] = a, dans = d.x > x0 - .3 && d.x < x1 + .3 && d.z > z0 - .3 && d.z < z1 + .3; if (!dans) { return [cl(p[0], x0 - .32, x1 + .32) + (Math.abs(d.x - x0) < Math.abs(d.x - x1) && d.z < z1 + .3 ? (x0 - .32 - cl(p[0], x0 - .32, x1 + .32)) : d.z < z1 + .3 ? (x1 + .32 - cl(p[0], x0 - .32, x1 + .32)) : 0), p[1], d.z < z1 + .3 ? p[2] : z1 + .34]; } return [d.x < p[0] ? x0 - .34 : x1 + .34, p[1], d.z]; }
  va(d, dt, c, v, vers) { // se lever d'abord
    if (d.leve < 1) { d.leve = Math.min(1, d.leve + dt * 1.9); return; } d.elan -= dt; if (d.elan < 0) { d.pause = !d.pause && this.al() < .55; d.elan = d.pause ? .04 + this.al() * .12 : .14 + this.al() * .36; if (!d.pause) d.vk = .75 + this.al() * .5; } const dx = c[0] - d.x, dz = c[2] - d.z, D = Math.hypot(dx, dz); const w = Math.atan2(dx, dz); d.yaw += cl(arc(w - d.yaw), -dt * 9, dt * 9); if (d.pause || D < (vers ? .42 : .05)) { d.vit = 0; return; }
    let vv = v * (d.vk || 1) * (this.j.doux ?? 1), nx = d.x + dx / D * vv * dt, nz = d.z + dz / D * vv * dt; const y1 = sol3(nx, nz), sous = this.j.sousAbri, bloque = sous && nx > sous[0] && nx < sous[1] && nz > sous[2] && nz < sous[3]; if (bloque) { d.vit = 0; return; }
    if (y1 > d.y + .06) { d.y = Math.min(y1, d.y + 2.5 * dt); d.grimpe = 1; if (d.y < y1 - .02) { nx = d.x + (nx - d.x) * .12; nz = d.z + (nz - d.z) * .12; } } else { d.grimpe = 0; if (y1 < d.y) d.y = Math.max(y1, d.y - 4.6 * dt); }
    const l = Math.hypot(nx - d.x, nz - d.z); d.x = nx; d.z = nz; this.borne(d); d.vit = l / dt; d.pas += l; if (d.pas > (d.pp || 0) + .30) { d.pp = d.pas; if (d.D < 11) this.j.evtP('pasP', d, cl(1.15 - d.D / 9, .08, 1)); } }
}
