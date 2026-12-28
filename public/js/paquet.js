// Lecture des modèles : JSON (index) + binaire base64, gzip puis codec meshopt.
import * as THREE from 'three';
import { gunzipSync } from '../lib/fflate.js';
import { MeshoptDecoder } from '../lib/meshopt_decoder.js';
export function b64(s) { if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s); const b = atob(s), n = b.length, u = new Uint8Array(n); for (let i = 0; i < n; i++) u[i] = b.charCodeAt(i); return u; }
export const degz = s => gunzipSync(b64(s));
export async function ouvre(j) {
  await MeshoptDecoder.ready; const all = degz(j.bin), out = {};
  for (const [n, d] of Object.entries(j.dir)) { const S = d.bones ? 28 : 20, vb = new Uint8Array(d.nv * S), ib = new Uint8Array(d.ni * 4); MeshoptDecoder.decodeVertexBuffer(vb, d.nv, S, all.subarray(d.v[0], d.v[0] + d.v[1])); MeshoptDecoder.decodeIndexBuffer(ib, d.ni, 4, all.subarray(d.i[0], d.i[0] + d.i[1]));
    const nv = d.nv, dv = new DataView(vb.buffer), pos = new Float32Array(nv * 3), nrm = new Int8Array(nv * 4), col = new Uint8Array(nv * 4), mat = new Uint8Array(nv * 4), k = d.ext / 65535; const bi = d.bones && new Uint8Array(nv * 4), bw = d.bones && new Uint8Array(nv * 4);
    for (let i = 0; i < nv; i++) { const o = i * S; for (let c = 0; c < 3; c++) { pos[i * 3 + c] = dv.getUint16(o + c * 2, true) * k + d.lo[c]; nrm[i * 4 + c] = dv.getInt8(o + 8 + c); } for (let c = 0; c < 4; c++) { col[i * 4 + c] = vb[o + 12 + c]; mat[i * 4 + c] = vb[o + 16 + c]; if (bi) { bi[i * 4 + c] = vb[o + 20 + c]; bw[i * 4 + c] = vb[o + 24 + c]; } } }
    const idx32 = new Uint32Array(ib.buffer), lb = new Uint8Array(d.nl * 4); MeshoptDecoder.decodeIndexBuffer(lb, d.nl, 4, all.subarray(d.l[0], d.l[0] + d.l[1])); const l32 = new Uint32Array(lb.buffer); out[n] = { nv, pos, nrm, col, mat, bi, bw, idx: nv < 65536 ? new Uint16Array(idx32) : idx32, lod: nv < 65536 ? new Uint16Array(l32) : l32, lo: d.lo, hi: d.hi, bones: d.bones, meta: d.meta || {} }; }
  return out; }
export function geometrie(m) { if (m.geo) return m.geo; const g = m.geo = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(m.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(m.nrm, 4, true)); g.setAttribute('aCol', new THREE.BufferAttribute(m.col, 4, true)); g.setAttribute('aMat', new THREE.BufferAttribute(m.mat, 4, true)); if (m.bi) { g.setAttribute('skinIndex', new THREE.BufferAttribute(m.bi, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(m.bw, 4, true)); } g.setIndex(new THREE.BufferAttribute(m.idx, 1)); g.boundingBox = new THREE.Box3(new THREE.Vector3(...m.lo), new THREE.Vector3(...m.hi)); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere()); return g; }
// même géométrie, indices grossiers : sert aux ombres
export function geoOmbre(m) { if (m.geoO) return m.geoO; const a = geometrie(m), g = m.geoO = new THREE.BufferGeometry(); for (const k of ['position', 'skinIndex', 'skinWeight']) if (a.attributes[k]) g.setAttribute(k, a.attributes[k]); g.setIndex(new THREE.BufferAttribute(m.lod, 1)); g.boundingBox = a.boundingBox; g.boundingSphere = a.boundingSphere; return g; }
