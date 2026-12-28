import { solides } from './solides.js';
// Le plan de la scène : décor fixe, collisions, lumières, objets physiques, zones. Partagé entre l'atelier de fabrication (node) et le jeu.
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const FIXE = [];   // [modèle, x,y,z, rx,ry,rz, sx,sy,sz, teinte]
export const COL = [];    // boîtes de collision {c:[..], h:[..], r:[deg], son}
export const LUM = [];    // lumières
export const OCC = [];    // panneaux noirs pour le calcul de lumière [x0,y0,z0,x1,y1,z1]
export const RAT = [];    // ratés vivants {k, p, ry, s, dos}
const put = (m, x, y, z, rx = 0, ry = 0, rz = 0, s = 1, t = 1) => { const q = Array.isArray(s) ? s : [s, s, s]; FIXE.push([m, x, y, z, rx, ry, rz, ...q, t]); };
const bloc = (x0, y0, z0, x1, y1, z1, son = 'bois', r) => COL.push({ c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], h: [Math.abs(x1 - x0) / 2, Math.abs(y1 - y0) / 2, Math.abs(z1 - z0) / 2], r, son });
const R = rng(77), rr = (a, b) => a + (b - a) * R(), pick = a => a[Math.floor(R() * a.length)];
export const X = { corde: 18.75, commode: 35.2, porte: 38.7, tableA: [45, 53], tonneau: 56, briques: 59.1, jarre: 62.4, cale: 71.4, tableB: [73, 82], tirant: 85.4, trappe: 90, fosse1: [101.9, 103.9], pont: [118.5, 125.5], trou: 156, salle: 166, fen: 173.4, gouffre: [178.7, 181.5] };
export const FENETRE = { y: 5.5, s: [1.25, .86, 1] }; // celle de la chambre froide, qu'elle enfonce
export const TOUR = { x: 66, z: -10, y: 3.1 };
const planches = (x0, x1, y, zs, sz = 1.12, t = 1) => { const n = Math.max(1, Math.round((x1 - x0) / 4)), l = (x1 - x0) / n; for (const z of zs) for (let i = 0; i < n; i++) put('planche' + Math.floor(R() * 3), x0 + l * (i + .5), y - .165, z + rr(-.02, .02), R() < .5 ? 0 : 180, 0, rr(-.4, .4), [l / 4, 1, sz], t * rr(.86, 1.1)); };
const pan = (m, x, y, z, ry = 0, s = 1, t = 1) => { const f = R() < .5; put(m, x, y, z, 0, ry, f && !m.startsWith('briques') ? 180 : 0, s, t * rr(.9, 1.08)); };

// ================= A. L'étagère
{ const Y = 10;
  for (const [y, a, b] of [[Y, -.8, 11], [Y, 15.4, 17.4], [Y + 4.6, -.8, 17.4], [Y - 4.6, -.8, 11.4], [Y - 9, -.8, 11.4]]) planches(a, b, y, [-1.52, -.42, .70]);
  bloc(-1.2, Y - .34, -2.2, 11, Y, 1.28); bloc(15.4, Y - .34, -2.2, 17.4, Y, 1.28); bloc(-1.2, Y + 4.26, -2.2, 17.4, Y + 4.6, 1.28); bloc(-1.2, Y - 4.94, -2.2, 11.4, Y - 4.6, 1.28); bloc(-1.2, .6, -2.2, 11.4, 1, 1.28);
  for (const x of [-.95, 17.25]) for (const z of [-1.9, 1.05]) for (let k = 0; k < 5; k++) put('montant', x, 1.9 + k * 4, z, 0, 0, 90, 1, .8);
  for (const x of [6.6, 11.6]) for (let k = 0; k < 5; k++) put('montant', x, 1.9 + k * 4, -1.95, 0, 0, 90, 1, .75);
  for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) pan(k == 1 ? 'platre' + (i % 2) : 'platre' + ((i + 1) % 2), -1 + i * 6, 3 + k * 6, -2.35, 0, 1, .8); bloc(-3, -1, -3, 17.6, 20, -2.1, 'pierre'); bloc(-2, 8, -3, -1.0, 16, 3);
  // saut : pain de terre ; passage bas : planche posée sur deux pains, caisses au-dessus
  put('pain', 4.9, Y, -.35, 0, 14, 0, [.62, .95, 1.55]); bloc(4.47, Y, -1.12, 5.33, Y + .72, .52, 'terre'); put('boule', 4.75, Y + .30, 1.0, 0, 40, 0, .62); put('boule', 5.2, Y + .28, -1.55, 0, 0, 0, .66);
  put('planche1', 8.4, Y + .94, .55, 0, 0, 0, [.62, 1, 1.1]); put('planche0', 8.4, Y + .94, -.5, 0, 0, 0, [.62, 1, 1.1]); put('planche2', 8.4, Y + .94, -1.5, 0, 0, 0, [.62, 1, 1.1]); put('pain', 7.55, Y, -1.75, 0, 0, 0, [.42, .92, .5]); put('pain', 9.25, Y, -1.75, 0, 0, 0, [.42, .92, .5]); put('brique', 7.35, Y + .2, 1.08, 0, 90, 0, [.5, 1, .9]); put('brique', 7.35, Y + .58, 1.08, 0, 86, 0, [.5, 1, .9]); put('brique', 9.45, Y + .2, 1.08, 0, 90, 0, [.5, 1, .9]); put('brique', 9.45, Y + .58, 1.08, 0, 94, 0, [.5, 1, .9]);
  bloc(7.16, Y + .78, -2, 9.64, Y + 1.12, 1.15); for (const x of [7.35, 9.45]) bloc(x - .23, Y, .86, x + .23, Y + .80, 1.30, 'terre'); put('caisse', 7.95, Y + 1.88, -.4, 0, 4, 0, 1.5); put('caisse', 9.0, Y + 1.72, -.55, 0, -8, 0, 1.2); put('caisse', 8.35, Y + 3.35, -.5, 0, 12, 0, 1.4); put('sac1', 8.7, Y + 2.3, .3, 0, 30, 0, .55); bloc(7.3, Y + 1.1, -1.9, 9.6, Y + 4.3, .9);
  put('montant', 12.75, Y - 2.2, -1.6, 0, 0, 90, [1.05, 1, 1], .8); put('montant', 12.75, Y - 2.2, .75, 0, 0, 90, [1.05, 1, 1], .8); put('montant', 12.75, Y - .22, -.4, 0, 90, 0, [.7, .8, 1.1], .8);
  // garnitures : ratés du fond, petits pots au premier plan
  const K = ['r1', 'r3', 'r2', 'r5', 'r4', 'r6']; let i = 0; for (const x of [.35, 1.55, 3.35, 6.1, 7.05, 8.35, 9.9, 10.75, 15.95, 16.9]) { const s = rr(.92, 1.16) * (x === 8.35 ? .62 : 1); RAT.push({ k: K[i++ % 6], p: [x, Y, -1.32 + rr(-.12, .12)], ry: rr(-22, 22), s, dos: [2, 6].includes(i) }); }
  put('vg', -.3, Y, .85, 0, 0, 0, .7); put('va', 10.4, Y, .98, 0, 40, 0, .5); put('eponge', 3.95, Y, 1.0, 0, 20, 0, .8); put('chandelle', 3.75, Y, -1.55, 0, 0, 0, .001);
  for (const [yy, dz] of [[Y + 4.6, 0], [Y - 4.6, 0], [1, 0]]) { let x = -.1; while (x < (yy > Y ? 16.9 : 10.9)) { const m = pick(['va', 'vb', 'vc', 'vd', 've', 'vf', 'vg', 'rat', 'rat', 'rat']); if (m === 'rat') { const k = pick(K), s = rr(.95, 1.3), h = { r1: .62, r2: .80, r3: .98, r4: .52, r5: .86, r6: .84 }[k], ry = rr(-30, 30), z = rr(-1.4, -.2); put(k + 'c', x, yy, z, 0, ry, 0, s); put(k + 't', x, yy + h * s, z, rr(-10, 14), ry + rr(-25, 25), rr(-9, 9), s); x += 1.15; } else { put(m, x, yy, rr(-1.3, -.1), 0, rr(-40, 40), 0, rr(.8, 1.1)); x += 1.35; } } } }

// ================= B. La réserve
{ for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) put('dalles' + ((i + j) % 2), 14.6 + i * 6 - 1, 0, .3 - j * 6, 0, R() < .5 ? 0 : 180, 0); bloc(-3, -2, -8, 38.4, 0, 4, 'pierre');
  for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) { if (i === 1 && k === 2) continue; pan('platre' + ((i + k) % 2), 20 + i * 6, 3 + k * 6, -5.2, 0, 1, .85); } for (let i = 0; i < 4; i++) put('briques' + (i % 2), 20 + i * 6, 1.0, -5.02, 0, 0, 0, [1, .55, .7], .8); bloc(17, 0, -6, 39, 18, -4.9, 'pierre'); put('fenetre', 26, 14.2, -5.2, 0, 0, 0, [1.2, .72, 1], 1);
  // barrage à gauche du sol
  put('sac0', 16.5, 0, .7, 0, 20, 0, 1.5); put('sac1', 16.2, 0, 1.9, 0, 100, 0, 1.2); put('caisse', 16.4, .8, -1.0, 0, 10, 0, 1.6); put('caisse', 16.5, 2.3, -.9, 0, -14, 0, 1.4); put('sac1', 16.3, 1.5, .8, 0, 60, 6, 1.1); bloc(15.5, 0, -3, 17.15, 9.2, 4, 'terre'); /* jamais sous le vide entre les deux étagères : on y tiendrait debout */
  put('r4c', 18.0, 0, -1.7, 0, 30, 0, 1.2); put('r4t', 18.0, .62, -1.7, 0, 30, 0, 1.2);
  // tuyaux qui gouttent
  for (let i = 0; i < 5; i++) put('tuyau', 19.2 + i * 4, 8.7, -1.0 + Math.sin(i) * .05, 0, 0, 0, 1); put('tuyau', 17.5, 10.7, -1.0, 0, 0, 90, 1); for (const x of [21.6, 24.0]) put('tuyau', x, 8.7, .1, 0, 90, 0, [.55, .8, .8]);
  // pains et sacs à escalader
  put('sac1', 26.0, 0, -.6, 0, 82, 0, 1.25); put('sac1', 26.15, 0, .75, 0, 96, 0, 1.2); put('pain', 26.1, 0, -2.2, 0, 90, 0, 1.2); bloc(25.35, 0, -3.1, 26.85, .82, 1.55, 'terre'); put('sac0', 25.9, .0, -3.6, 0, 10, 0, 1.4); put('sac1', 25.95, 0, 2.15, 0, 78, 0, 1.15); bloc(25.4, 0, 1.5, 26.75, .82, 3.4, 'terre'); put('sac0', 24.2, 0, -3.9, 0, 50, 0, 1.6);
  // séchoir : tringles (les membres sont des objets physiques)
  for (const z of [-1.9, .2]) { put('montant', 29.6, 6.9, z, 0, 0, 0, [1.55, .55, .55]); } for (const x of [26.9, 32.3]) for (const z of [-1.9, .2]) { put('montant', x, 8.6, z, 0, 0, 90, [.9, .4, .4]); }
  put('tabouret', 31.8, 0, -3.6, 0, 30, 0, 1); put('seau', 29.6, 0, -3.2, 0, 0, 0, 1.1); put('seau', 24.9, 0, 1.9, 0, 40, 0, .9); put('colombin', 28.6, 0, -2.8, 0, 0, 0, 1.2); put('r6c', 30.7, 0, -3.1, 0, 20, 0, 1.25); put('r6t', 30.7, 1.05, -3.1, 0, 20, 0, 1.25); bloc(30.4, 0, -3.4, 31.0, 1.50, -2.8, 'terre');
  // commode
  put('commode', X.commode, 0, -1.75); { const z0 = -3.0, z1 = -.5; bloc(32.75, 0, z0, 37.65, 4.62, z1); } put('tiroir', X.commode + 1.15, .83, -1.75); put('tiroir', X.commode + 1.15, 2.22, -1.55); put('tiroir', X.commode + 1.15, 3.62, -1.75);
  put('vb', 33.4, 4.62, -2.3, 0, 20, 0, 1.1); put('r2c', 34.7, 4.62, -2.5, 0, 0, 0, 1.2); put('r2t', 34.7, 5.58, -2.5, 6, 12, 0, 1.2); put('pot_outils', 36.6, 4.62, -2.5, 0, 0, 0, 1.2); put('platre1', 40.2, -9, 0, 0, 0, 0, .01);
  // mur de la porte (x = 38.7) : on le voit par la tranche
  for (const [y, h] of [[13.9, 2], [17.9, 2]]) for (const z of [-3.4, 2.6]) put('briques0', 38.35, y, z, 0, -90, 0, [1, 1, 1], .8); for (let k = 0; k < 4; k++) { put('briques1', 38.35, 2 + k * 4, -5.4, 0, -90, 0, [1, 1, 1], .8); put('briques0', 39.05, 2 + k * 4, -5.4, 0, 90, 0, [1, 1, 1], .8); }
  put('montant', 38.7, 2, 2.35, 0, 0, 90, [1.05, 1.8, 1.4]); put('montant', 38.7, 6, 2.35, 0, 0, 90, [1.05, 1.8, 1.4]); put('montant', 38.7, 10, 2.35, 0, 0, 90, [1.05, 1.8, 1.4]); put('poutre', 38.7, 12.35, -.4, 0, 90, 0, [.75, 1, 1]); for (let k = 0; k < 3; k++) put('montant', 38.7, 2 + k * 4, -2.62, 0, 0, 90, [1.05, 1.8, 1.1]);
  bloc(38.4, 0, -8, 39, 18, -2.45, 'pierre'); bloc(38.4, 0, 2.05, 39, 18, 4, 'pierre'); bloc(38.4, 11.95, -3, 39, 18, 3, 'pierre'); }

// ================= C. L'atelier
{ for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) put('dalles' + ((i + j) % 2), 41.6 + i * 6, 0, .3 - j * 6, 0, R() < .5 ? 0 : 180, 0, 1, .95); bloc(38.4, -2, -17, X.trappe + .4, 0, 5, 'pierre');
  for (let i = 0; i < 9; i++) for (let k = 0; k < 4; k++) { if ((i === 1 || i === 3) && k > 0 && k < 3) { if (k === 1) put('fenetre', 42 + i * 6, 11.4, -15.45, 0, 0, 0, [1.55, 1.5, 1.4], 1); for (const s of [-1, 1]) put('platre0', 42 + i * 6 + s * 2.85, 3 + k * 6, -15.6, 0, 0, 0, [.09, 1, 1], .8); continue; } pan('platre' + ((i + k) % 2), 42 + i * 6, 3 + k * 6, -15.6, 0, 1, .8); } for (let i = 0; i < 9; i++) put('briques' + (i % 2), 42 + i * 6, 1.2, -15.35, 0, 0, 0, [1, .65, .8], .8); bloc(38, 0, -18, 92, 24, -15.3, 'pierre');
  for (let i = 0; i < 4; i++) put('poutre', 45 + i * 13, 19.2, -6, 0, 90, 0, [2.4, 1.2, 1.2], .7); for (let i = 0; i < 7; i++) put('poutre', 43 + i * 8, 18.1, -9, 0, 0, 0, [1, .9, .9], .7);
  // coin d'entrée
  put('sac0', 43.2, 0, -3.9, 0, 0, 0, 1.7); put('sac1', 41.6, 0, -4.4, 0, 20, 0, 1.6); put('sac0', 44.6, 0, 3.1, 0, 60, 0, 1.0, .7); 
  const table = (a, b, y = 3.5) => { const m = (a + b) / 2, l = b - a; for (const z of [-2.95, -1.95, -.95, .05, .95]) planches(a, b, y + .36, [z], 1.03, 1.05); put('poutre', m, y - .12, -3.0, 0, 0, 0, [(l - .4) / 8, .5, .5]); put('poutre', m, y - .12, .98, 0, 0, 0, [(l - .4) / 8, .5, .5]); for (const x of [a + .45, b - .45]) for (const z of [-3.0, 1.0]) { put('pied', x, 1.72, z, 0, 0, 0, [1.1, .96, 1.1]); bloc(x - .28, 0, z - .28, x + .28, y, z + .28); } bloc(a, y - .02, -3.5, b, y + .36, 1.5); };
  table(...X.tableA); table(...X.tableB); const [a0, a1] = X.tableA, [b0, b1] = X.tableB;
  // dessus des tables
  for (const [m, x, z, ry, s] of [['pain', a0 + 1.4, -1.6, 20, 1.3], ['boule', a0 + 2.9, -.8, 0, 1.1], ['pot_outils', a0 + 3.6, -2.4, 0, 1.4], ['va', a0 + 4.6, -1.9, 20, 1.2], ['r3c', a0 + 5.6, -1.4, 0, 1.4], ['colombin', a0 + 6.3, .3, 40, 1.3], ['eponge', a0 + .8, .5, 10, 1.2], ['seau', a0 + 7.1, -2.2, 0, 1.2], ['vg', b0 + 1, -2, 0, 1.3], ['pain', b0 + 2.6, -1.4, -10, 1.5], ['ve', b0 + 4.4, -2.1, -30, 1.2], ['pot_outils', b0 + 5.6, -1.7, 90, 1.4], ['vc', b0 + 7.4, -2.2, 0, 1.2], ['r1c', b0 + 6.6, .2, 10, 1.2]]) put(m, x, 3.86, z, 0, ry, 0, s); put('r3t', a0 + 5.6, 3.86 + 1.37, -1.4, 0, 0, 8, 1.4); put('r1t', b0 + 6.6, 3.86 + .74, .2, 10, 20, 0, 1.2); put('rouleau', a0 + 2.6, 4.06, .8, 0, 24, 0, 1.2); put('rouleau', b0 + 3.8, 4.06, .6, 0, -12, 0, 1.2);
  // sous la table A : bazar au fond
  put('sac0', a0 + 1.8, 0, -2.6, 0, 0, 0, 1.2); put('caisse', a0 + 4.4, .7, -2.7, 0, 12, 0, 1.4); put('seau', a0 + 6.2, 0, -2.4, 0, 0, 0, 1.2); bloc(a0 + 3.66, 0, -3.42, a0 + 5.14, 1.42, -1.98); 
  // caisses en bout de table : elles font de l'ombre là où l'on attend
  put('caisse', a1 + .85, .82, -1.35, 0, 8, 0, 1.64); put('caisse', a1 + .75, 2.38, -1.4, 0, -10, 0, 1.45); bloc(a1 + .02, 0, -2.2, a1 + 1.68, 1.66, -.52); bloc(a1 + .02, 1.6, -2.12, a1 + 1.50, 3.1, -.66); put('caisse', b0 - .35, .78, -1.7, 0, -6, 0, 1.55); put('sac1', b0 - .3, 1.55, -1.7, 0, 70, 0, .95); put('sac0', b0 - .25, 2.2, -1.75, 0, 0, 0, .7); bloc(b0 - 1.15, 0, -2.5, b0 + .42, 1.57, -.9); bloc(b0 - .92, 1.5, -2.2, b0 + .30, 2.28, -1.2, 'terre'); bloc(b0 - .55, 2.2, -2.05, b0 + .05, 3.4, -1.45, 'terre');
  // abris : tonneau, pile de briques
  put('tonneau', X.tonneau + .1, 0, -1.75, 0, 0, 0, [1.24, 1.10, 1.24]); COL.push({ c: [X.tonneau + .1, 1.33, -1.75], h: [1.16, 1.33, 1.16], f: { t: 'cyl', d: [1.16, 1.33] }, son: 'bois' }); { const x = X.briques; for (let j = 0; j < 6; j++) for (let i = 0; i < 2; i++) for (let k = 0; k < 2; k++) put('brique', x - .5 + i * 1.0 + rr(-.05, .05), .2 + j * .4, -1.95 + k * .54 + rr(-.04, .04), 0, (j % 2 ? 0 : 0) + rr(-6, 6), 0, 1); bloc(x - 1, 0, -2.25, x + 1, 2.4, -1.1, 'pierre'); put('eponge', x + .3, 2.4, -1.7, 0, 30, 0, 1.1); }
  // cale qui arrête la jarre
  put('brique', X.cale + .3, .2, -.3, 0, 90, 0, [1.4, 1, 1.2]); put('brique', X.cale + .3, .2, -1.4, 0, 84, 0, [1.2, 1, 1.2]); bloc(X.cale, 0, -2, X.cale + .6, .42, .5, 'pierre');
  // sous la table B
  put('caisse', b0 + 6.2, .75, -.6, 0, 6, 0, 1.5); put('caisse', b0 + 6.35, .75, -2.3, 0, -6, 0, 1.5); bloc(b0 + 5.45, 0, -3.08, b0 + 6.95, 1.5, .18); put('seau', b0 + 1.4, 0, -2.5, 0, 0, 0, 1.1); put('sac1', b0 + 3.6, 0, -2.7, 0, 0, 0, 1.2); bloc(b0 + 2.45, 0, -3.4, b0 + 5.3, .92, -2.05, 'terre');
  // le tour (la girelle, le volant et elle sont animés)
  put('tour', TOUR.x, 0, TOUR.z, 0, 0, 0, 1.1); put('seau', TOUR.x + 3.6, 0, TOUR.z + 2, 0, 20, 0, 1.5); put('tabouret', TOUR.x - 4.4, 0, TOUR.z + 1.4, 0, 0, 0, 1.25); put('sac0', TOUR.x + 5.2, 0, TOUR.z + .4, 0, 0, 0, 1.8);
  // panier de ratés à repétrir
  put('tonneau', TOUR.x - 6.4, 0, TOUR.z + 1.6, 0, 0, 0, [1.3, .8, 1.3]); for (const [k, dx, dz, ry, rz] of [['r1', -.4, .1, 20, 20], ['r5', .4, .2, -30, -24], ['r2', 0, -.4, 0, 6]]) { const h = { r1: .62, r2: .80, r5: .86 }[k]; put(k + 'c', TOUR.x - 6.4 + dx, 1.45, TOUR.z + 1.6 + dz, 0, ry, rz, 1.15); put(k + 't', TOUR.x - 6.4 + dx - Math.sin(rz / 57.3) * h, 1.45 + h * 1.1, TOUR.z + 1.6 + dz, 0, ry, rz, 1.15); }
  // le four et sa lueur, rayonnages du fond
  put('four', 81, 0, -12.8, 0, -8, 0, 1.25); for (const y of [5.2, 8.6, 12]) { planches(66.5, 76, y, [-14.6], 1.5, .9); let x = 67; while (x < 75.5) { const m = pick(['va', 'vb', 'vc', 'vd', 've', 'vf', 'vg', 'va', 'vc']); put(m, x, y, -14.5, 0, rr(-25, 25), 0, rr(1, 1.35)); x += rr(1.3, 1.8); } } for (const [m, x] of [['mirette', 60.6], ['couteau', 61.5], ['ebauchoir', 62.3], ['mirette', 63.1], ['couteau', 64.0]]) put(m, x, 8.6 + rr(-.1, .1), -15.2, 0, 0, 180 + rr(-6, 6), 1.8); put('planche0', 62.3, 10.1, -15.2, 90, 0, 0, [1.2, 1, .5]);
  for (const y of [6.8, 10.6]) { planches(40.6, 45, y, [-14.6], 1.5, .9); let x = 41; while (x < 44.8) { put(pick(['va', 'vb', 've', 'vc']), x, y, -14.5, 0, rr(-25, 25), 0, 1.15); x += 1.5; } }
  // mur de la trappe
  for (let k = 0; k < 5; k++) for (const z of [-5.0, -11]) put('briques' + (k % 2), X.trappe - .35, 2 + k * 4, z, 0, -90, 0, 1, .8); for (let k = 1; k < 5; k++) put('briques' + (k % 2), X.trappe - .35, 1.15 + k * 4, .8, 0, -90, 0, 1, .8); for (let k = 0; k < 3; k++) put('briques0', X.trappe + .35, 2 + k * 4, -4.9, 0, 90, 0, 1, .8); put('poutre', X.trappe, 3.3, .2, 0, 90, 0, [.62, .85, .9]); for (const z of [-2.0, 2.05]) for (let k = 0; k < 2; k++) put('montant', X.trappe, 1.65 + k * 3.3, z, 0, 0, 90, [.85, 1.6, 1.0]);
  bloc(X.trappe - .3, 0, -16, X.trappe + .3, 20, -1.75, 'pierre'); bloc(X.trappe - .3, 0, 1.8, X.trappe + .3, 20, 5, 'pierre'); bloc(X.trappe - .3, 2.95, -2, X.trappe + .3, 20, 2, 'pierre'); }

// ================= D. La galerie des vases à voix
export const BAS = []; // passages bas de la poursuite
export const VAS = []; // vases qui tombent pendant la poursuite {m, p, ry, s}
{ const x0 = X.trappe + .4, x1 = X.trou, sol = (a, b) => { const n = Math.max(1, Math.round((b - a) / 6)), l = (b - a) / n; for (let i = 0; i < n; i++) put('plancher', a + l * (i + .5), 0, 0, 0, R() < .5 ? 0 : 180, 0, [l / 6, 1, 1.1]); bloc(a, -.6, -4, b, 0, 4.2); };
  sol(x0, X.fosse1[0]); sol(X.fosse1[1], X.pont[0]); sol(X.pont[1], x1 + .6);
  for (const [a, b] of [X.fosse1, X.pont]) { put('dalles0', (a + b) / 2, -4.6, 0, 0, 0, 0, [(b - a) / 6 + .3, 1, 1.2], .7); for (const [x, ry] of [[a, 90], [b, -90]]) put('briques1', x + (ry > 0 ? -.05 : .05), -2.2, 0, 0, ry, 0, [1.2, 1.1, 1], .7); put('briques0', (a + b) / 2, -2.2, -3.4, 0, 0, 0, [(b - a) / 6 + .1, 1.1, 1], .7); }
  for (let x = x0 + 3, i = 0; x < x1; x += 6, i++) for (let k = 0; k < 2; k++) pan(k ? 'platre' + (i % 2) : 'platre' + ((i + 1) % 2), x, 3 + k * 6, -3.75, 0, 1, .8); bloc(x0, -5, -6, x1 + 1, 14, -3.05, 'pierre'); for (let x = x0 + 4, i = 0; x < x1; x += 8, i++) { put('poutre', x, 11.4, -3.2, 0, 0, 0, [1, .8, .8], .7); put('montant', x - 4, 9.6, -3.1, 0, 0, 90, [.9, .8, .8], .8); }
  const libre = x => !(x > X.fosse1[0] - .6 && x < X.fosse1[1] + .6) && !(x > X.pont[0] - .4 && x < X.pont[1] + .4);
  for (let x = x0 + 1.2; x < x1 - 6; x += 7.6) { const l = 6.4; for (const y of [2.9, 5.6, 8.3]) { planches(x, x + l, y, [-2.75], 1.25, .95); let q = x + .55; while (q < x + l - .4) { const m = pick(['va', 'vb', 'vc', 've', 'va', 'vb', 'vd', 'vf', 've']), s = rr(.95, 1.2), ry = rr(-22, 22); if (y < 6 && R() < .30 && VAS.length < 22) VAS.push({ m, p: [q, y, -2.55], ry, s }); else put(m, q, y, -2.72, 0, ry, 0, s); q += rr(1.15, 1.6); } } for (const e of [x + .1, x + l - .1]) for (let k = 0; k < 3; k++) put('montant', e, 1.9 + k * 3.2, -3.0, 0, 0, 90, [.8, .7, .7], .85); }
  // obstacles de la poursuite
  // les passages bas : des caisses sur une planche. Elle les pulvérise en passant : ce sont donc des objets, pas du décor [modèle, x, y, z, angle, échelle, demi-boîte]
  const bas = (x, l = 1.3) => { const L = [], e = l / 4 * 1.1; for (const [m, z] of [['planche1', -1.75], ['planche0', -.6], ['planche2', .55], ['planche1', 1.7]]) L.push([m, x, .98, z, 0, [e, 1.2, 1.2], [2 * e, .22, .58]]); for (const [dx, y, z, ry, k] of [[-.1, 1.92, -.6, 8, 1.5], [.1, 1.86, .9, -10, 1.35], [0, 1.9, -2.0, 4, 1.4]]) L.push(['caisse', x + dx, y, z, ry, k, [.52 * k, .50 * k, .52 * k]]); L.push(['sac1', x, 2.6, -.3, 80, .9, [1.1, .36, .55]]); for (const z of [-2.2, 2.2]) for (const d of [-.42, .42]) L.push(['brique', x + d * l, .2, z, 90, [1, 1, .6], [.44, .2, .15]], ['brique', x + d * l, .6, z, 87, [1, 1, .6], [.44, .2, .15]]); BAS.push({ x, l, L }); };
  bas(95.4, 1.5); bas(131.5, 1.7);
  put('caisse', 99.2, .5, .2, 0, 6, 0, 1.0); put('caisse', 99.2, .5, 1.4, 0, -8, 0, 1.0); put('caisse', 99.15, .5, -1.0, 0, 3, 0, 1.0); put('sac0', 99.2, 0, -2.3, 0, 0, 0, 1.0); put('caisse', 99.25, .5, 2.42, 0, 11, 0, 1.0); bloc(98.65, 0, -1.62, 99.75, 1.0, 2.9);
  for (const [x, y, n] of [[112.4, .8, 1], [113.9, 1.6, 2], [115.4, 2.4, 3]]) { for (let k = 0; k < n; k++) for (const z of [-2.1, -.7, .7, 2.0]) put('caisse', x, .4 + k * .8, z, 0, rr(-4, 4) + (R() < .5 ? 90 : 0), 0, [1.46, .8, 1.36]); bloc(x - .74, 0, -3.4, x + .76, y, 2.7); } for (const z of [-2.1, -.7, .7, 2.0]) for (let k = 0; k < 3; k++) put('caisse', 117.2, .4 + k * .8, z, 0, 0, 0, [2.5, .8, 1.36]); bloc(116.14, 0, -3.4, X.pont[0], 2.4, 2.7); bloc(114.7, 2.3, -3.6, 127.7, 8.5, -1.80, 'bois'); /* l'étagère, quand on court à sa hauteur */
  for (const z of [-2.1, -.7, .7, 2.0]) for (let k = 0; k < 3; k++) put('caisse', 126.6, .4 + k * .8, z, 0, 90, 0, [1.36, .8, 2.2]); bloc(X.pont[1], 0, -3.4, 127.7, 2.4, 2.7);
  put('sac1', 140.2, 0, -.4, 0, 90, 0, 1.15); put('sac1', 140.3, 0, 1.0, 0, 84, 0, 1.1); put('sac0', 140.2, 0, -2.2, 0, 0, 0, 1.2); put('sac1', 140.25, 0, 2.25, 0, 96, 0, 1.0); put('sac1', 140.35, 0, -1.15, 0, 88, 0, 1.0); bloc(139.55, 0, -1.7, 140.95, .82, 3.2, 'terre'); put('caisse', 146.2, .55, .3, 0, 6, 0, 1.1); put('caisse', 146.2, .55, 1.6, 0, -8, 0, 1.1); put('caisse', 146.2, .55, -1.1, 0, 3, 0, 1.1); put('caisse', 146.2, .55, -2.4, 0, 0, 0, 1.1); put('caisse', 146.25, .50, 2.72, 0, 9, 0, 1.0); bloc(145.65, 0, -3.4, 146.75, 1.1, 3.2);
  // mur du fond percé d'un conduit
  put('bouche', x1 + .5, 5, 0, 0, 0, 0, 1, .9); put('bouche', x1 + .5, 14.98, 0, 0, 0, 0, 1, .7); bloc(x1 + .06, 1.34, -4, x1 + 1, 14, 4, 'pierre'); bloc(x1 + .06, 0, -4, x1 + 1, 2, -.66, 'pierre'); bloc(x1 + .06, 0, .66, x1 + 1, 2, 4, 'pierre'); }

// ================= E. Le conduit, puis la chambre froide : c'est là qu'elle jette ceux qu'elle a vidés
{ const a = X.trou + .7, b = X.salle, [g0, g1] = X.gouffre, l = (g0 - b) / 2; for (let x = a + 2; x < b + 1; x += 3.9) put('conduit', x, .74, 0, 0, 0, 0, [1, 1, 1], .95); bloc(a - .8, -.6, -1.2, b, 0.02, 1.2, 'metal'); bloc(a, 1.40, -1.2, b, 2.6, 1.2, 'metal'); bloc(a, 0, -1.6, b, 1.5, -.62, 'metal'); bloc(a, 0, .72, b, 1.5, 1.4, 'metal');
  bloc(b, 0, -.92, b + 2.5, .95, -.68, 'metal'); bloc(b, .95, -.72, b + 2.5, 1.36, -.52, 'metal'); bloc(b, 1.44, -.52, b + 2.5, 1.60, .28, 'metal'); bloc(b - .8, 1.6, -5, b + .02, 14, 4, 'pierre'); // le bout du conduit dépasse dans la pièce ; au-dessus, le mur
  for (let i = 0; i < 2; i++) put('dalles' + i, b + l * (i + .5), 0, .3, 0, 0, 0, [l / 6, 1, 1]); bloc(b, -1, -4, g0, 0, 4, 'pierre'); for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) pan('platre' + ((i + k) % 2), b + 3 + i * 5.9, 3 + k * 6, -3.2, 0, 1, .85); bloc(b, 0, -5, g1 + 2, 14, -3, 'pierre'); for (let k = 0; k < 3; k++) put('briques' + (k % 2), b - .1, 3.6 + k * 4, 0, 0, 90, 0, 1, .8); put('briques0', b - .1, 2, -4.2, 0, 90, 0, 1, .8); for (let k = 0; k < 3; k++) put('briques0', g1 + .1, 2 + k * 4, 0, 0, -90, 0, 1.1, .8); bloc(g1, -9, -5, g1 + 2, 14, 4, 'pierre');
  // le trou : un rebord de bois usé, un puits de briques, la goulotte qui s'enfonce
  put('poutre', g0 - .16, -.10, 0, 0, 90, 0, [.66, .52, .8], .85); bloc(g0 - .36, -.4, -2.9, g0 + .04, .14, 2.7, 'bois'); for (const [y, t] of [[-2.2, .6], [-6.3, .35]]) { put('briques1', g0 - .02, y, 0, 0, 90, 0, [1.1, 1.05, 1], t); put('briques1', g1 + .08, y, 0, 0, -90, 0, [1.1, 1.05, 1], t); put('briques0', (g0 + g1) / 2, y, -2.95, 0, 0, 0, [(g1 - g0) / 6 + .05, 1.05, 1], t); } put('goulotte', 181.56, -2.98, -.15, 0, 0, -54, 1.25, .95);
  // les vidés : quelques-uns ont rampé, les autres attendent au bord
  for (const [k, x, y, z, ry, rz, s] of [[0, 171.5, 0, -2.45, 14, 0, 1.06], [3, 169.9, 0, 1.55, -98, 0, 1], [1, 173.6, 0, -2.2, 60, 0, 1.02], [2, 175.0, 0, 2.05, 130, 0, 1], [1, 175.6, 0, -1.9, -30, 0, 1.05], [2, 176.4, 0, -2.25, 200, 0, 1], [3, 176.5, 0, -1.35, 70, 0, .98], [0, 177.2, 0, -2.4, -24, 0, 1.08], [1, 177.3, .02, -1.6, 150, 0, 1], [2, 177.0, .30, -2.05, 40, 8, 1.02], [3, 177.8, .02, -2.2, -150, 0, 1], [1, 177.7, .30, -1.85, 250, -6, .96], [2, 178.05, .06, -1.15, -82, -7, 1.04], [3, 177.5, 0, 1.95, 110, 0, 1], [0, 178.0, 0, 2.35, 206, 0, 1]]) put('vide' + k, x, y, z, 0, ry, rz, s);
  put('raclette', 174.55, 0, -2.72, 8, 6, -9, 1); put('seau', 170.2, 0, -2.3, 0, 30, 0, .95); }

// ce que la potière trouve sous ses mains dans la galerie : [x0, x1, hauteur] ; appui(x) : où poser une main près de x, jamais au-dessus d'un trou
export const RELIEF = [[98.65, 99.75, 1.0], [111.66, 113.16, .8], [113.16, 114.66, 1.6], [114.66, 127.7, 2.4], [139.55, 140.95, .82], [145.65, 146.75, 1.1]];
export const dessus = x => { let h = 0; for (const [a, b, y] of RELIEF) if (x > a && x < b) h = Math.max(h, y); return h; };
export function appui(x) { const [a, b] = X.fosse1; if (x > a - 1.15 && x < b + .45) x = x < (a + b) / 2 - .35 ? a - 1.15 : b + .45; return [x, Math.max(dessus(x - .15), dessus(x + .35), dessus(x + .85))]; }

// la coupe du terrain, au premier plan : sous le plancher, des visages
for (let x = 20, i = 0; x < X.trou; x += 6.0, i++) { if (x > X.fosse1[0] - 3 && x < X.fosse1[1] + 3) continue; if (x > X.pont[0] - 3 && x < X.pont[1] + 3) continue; put('strate', x, x > X.trappe ? -.30 : -.26, 3.28, 0, i % 2 ? 0 : 0, 0, [1, 1, 1], .9); }
{ const [a, b] = X.fosse1, [c, d] = X.pont; for (const [m, l] of [[a - 2.2, 4.4], [b + 2.2, 4.4], [c - 2.2, 4.4], [d + 2.2, 4.4]]) put('strate', m, -.30, 3.27, 0, 0, 0, [l / 6, 1, 1], .85); }
{ const [g0, g1] = X.gouffre; for (let i = 0; i < 2; i++) put('strate', X.salle + (g0 - X.salle) * (i + .5) / 2, -.26, 3.28, 0, 0, 0, [(g0 - X.salle) / 12, 1, 1], .9); put('strate', g1 + 3, -.26, 3.28, 0, 0, 0, 1, .9); }
// murs invisibles côté caméra : on ne tombe pas hors du décor
export const LIM = [[-2, -1, 1.18, 15.5, 20, 1.5], [15.5, 9.2, 1.18, 17.5, 20, 1.5], [17.1, -1, 2.75, 39.2, 20, 3.2], [38, -1, 2.75, 90.6, 20, 3.2], [90, -4, 2.62, 157, 20, 3.2], [X.salle - 1, -9, 2.45, 184, 20, 3]];

// ================= Lumières  (k : 'cle' = temps réel selon la zone ; bake 1 = rebonds seulement, 2 = direct + rebonds)
const L = (id, o) => LUM.push({ id, type: 'spot', ang: 40, pen: .7, dist: 40, bake: 1, ...o });
L('lune_A', { p: [1.5, 20.5, 8.5], t: [6.8, 9.6, -.6], col: [.62, .80, 1], i: 330, ang: 27, zone: 'A' });
L('lune_B', { p: [27.4, 17.0, -4.0], t: [21.8, 0, .6], col: [.60, .80, 1], i: 300, ang: 13, zone: 'B' });
L('lampe_C', { p: [TOUR.x + 1.5, 13.6, TOUR.z + 7.2], t: [TOUR.x - .2, 2.2, TOUR.z + 1.6], col: [1, .80, .48], i: 640, ang: 50, pen: .9, dist: 46, zone: 'C' });
L('tapis_C', { type: 'point', p: [TOUR.x + 8, 9, 3.5], col: [.36, .50, .66], i: 34, dist: 26, bake: 2 }); L('tapis_C2', { type: 'point', p: [49, 8, 4], col: [.36, .50, .66], i: 22, dist: 22, bake: 2 });
L('four_C', { type: 'point', p: [80.4, 2.8, -10.2], col: [1, .34, .09], i: 120, dist: 22, bake: 2 }); L('four_C2', { p: [80.6, 2.6, -11.2], t: [77, .4, 2], col: [1, .36, .10], i: 130, ang: 46, dist: 26, bake: 2 });
L('fen_C1', { p: [48, 13, -15], t: [51, 0, -4], col: [.42, .62, .95], i: 330, ang: 34, dist: 34, bake: 2 }); L('fen_C2', { p: [60, 13, -15], t: [62, 0, -4], col: [.42, .62, .95], i: 250, ang: 34, dist: 34, bake: 2 });
L('porte_BC', { p: [43, 7.5, .5], t: [36, 0, 0], col: [1, .74, .42], i: 50, ang: 40, dist: 20, bake: 0 }); L('fond_B', { type: 'point', p: [35, 9.5, 2.6], col: [.32, .46, .62], i: 20, dist: 18, bake: 2 }); L('fond_B2', { type: 'point', p: [21, 7, 3.4], col: [.30, .44, .60], i: 13, dist: 16, bake: 2 }); L('fond_A', { type: 'point', p: [14, 12.6, 3.6], col: [.34, .50, .70], i: 16, dist: 14, bake: 2 }); L('fond_A2', { type: 'point', p: [3, 12.4, 4], col: [.34, .50, .70], i: 13, dist: 12, bake: 2 });
export const LAMPES = []; for (let x = 96; x < 154; x += 11.6) { LAMPES.push([x, 9.0, -.2]); L('gal' + LAMPES.length, { p: [x, 8.6, -.2], t: [x, 0, -.3], col: LAMPES.length % 2 ? [1, .70, .36] : [.78, .84, .72], i: 125, ang: 56, pen: .9, dist: 20, bake: 2 }); }
L('gal_bleu1', { type: 'point', p: [107, 6, 3.8], col: [.28, .42, .60], i: 14, dist: 18, bake: 2 }); L('gal_bleu2', { type: 'point', p: [122, 7.4, 3.8], col: [.28, .42, .60], i: 16, dist: 18, bake: 2 }); L('gal_bleu3', { type: 'point', p: [143, 6, 3.8], col: [.28, .42, .60], i: 14, dist: 18, bake: 2 });
L('lune_E', { p: [X.fen + .3, 9.7, -2.45], t: [X.fen - .9, 0, .9], col: [.62, .80, 1], i: 270, ang: 34, zone: 'E' }); L('fond_E', { type: 'point', p: [170.4, 4, 3.4], col: [.34, .48, .68], i: 12, dist: 12, bake: 2 }); L('fond_E2', { type: 'point', p: [177.6, 4.2, 3.4], col: [.32, .44, .62], i: 10, dist: 12, bake: 2 }); L('gouffre', { type: 'point', p: [180.1, -1.5, .5], col: [1, .48, .18], i: 7, dist: 9, bake: 2 });
// fermetures opaques (plafonds, murs hors champ)
OCC.push([-4, 18.2, -6, 39, 18.3, 5], [38, 20.6, -17, 91, 20.7, 6], [90, 12.4, -5, 158, 12.5, 5], [156, 12, -5, 184, 12.1, 5], [-4, -1, -8, 178.6, -.9, 6]);
export const VOL = { min: [-3, -1.2, -16], max: [183.5, 18.6, 5.2], pas: .95 };
export const ZONES = [['A', -9, 17.9], ['B', 17.9, 39.2], ['C', 39.2, 90.2], ['D', 90.2, 156.6], ['E', 156.6, 200]];
// tout ce qui est posé sur le passage a un corps : étagère, réserve, atelier, galerie, chambre froide. Les ratés de l'étagère aussi.
for (const r of RAT) { const [a, h] = { r1: [.26, 1.02], r2: [.24, 1.18], r3: [.24, 1.42], r4: [.30, .82], r5: [.28, 1.26], r6: [.22, 1.24] }[r.k], R = a * r.s, H = h * r.s / 2; COL.push({ c: [r.p[0], r.p[1] + H, r.p[2]], h: [R, H, R], f: { t: 'cyl', d: [R, H] }, son: 'terre', auto: r.k }); }
solides(FIXE, COL, (x, y, z) => z < 3.4 && (x < 17.6 ? z > -2.1 && y > 9.9 && y < 10.45 : x < X.porte ? z > -4.4 && y < 5 : x < X.trappe ? z > -4.8 && y < 4.4 : x < X.trou ? z > -2.6 && y < 1 : x > X.salle && z > -3 && y < 1));
