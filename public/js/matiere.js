// La matière : pâte à modeler. Un MeshStandardMaterial de three.js dont on remplace les morceaux utiles :
// empreintes de doigts en relief, lumière qui diffuse sous la surface, lumière indirecte lue dans un volume 3D précalculé.
import * as THREE from 'three';

const demi = v => THREE.DataUtils.toHalfFloat(v);
function volumeVide() { // ambiance constante tant qu'aucun volume n'est chargé
  const f = (l0, y) => { const t = new THREE.Data3DTexture(new Uint16Array([demi(l0), 0, demi(y), 0]), 1, 1, 1); t.format = THREE.RGBAFormat; t.type = THREE.HalfFloatType; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };
  return [f(.10, .03), f(.12, .035), f(.15, .045)]; }

const v0 = volumeVide();
// valeurs partagées par toutes les matières
export const commun = {
  uDet: { value: null }, uTemps: { value: 0 }, uPose: { value: 0 },
  uG0: { value: v0[0] }, uG1: { value: v0[1] }, uG2: { value: v0[2] }, uGmin: { value: new THREE.Vector3(-1e3, -1e3, -1e3) }, uGinv: { value: new THREE.Vector3(5e-4, 5e-4, 5e-4) }, uGk: { value: 1 },
  uFog: { value: new THREE.Vector4(.012, .017, .02, .02) }, uFogY: { value: new THREE.Vector4(0, .15, 14, 0) },
  uBougie: { value: new THREE.Vector4(0, 0, 0, 0) }, uBougieC: { value: new THREE.Color(1, .5, .18) },
  uOmbres: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, -100, 0, 0)) },
  uLum: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, -100, 0, 0)) }, // chapitre 3 : les bougies du décor, qui s'allument et s'éteignent [x, y, z, force]
  uLeger: { value: 0 }, // 1 sur téléphone : ombres filtrées avec deux lectures au lieu de cinq
};

export const reglage = { lums: false }; // vrai : les matières créées ensuite sont éclairées par uLum
const VERT_DECL = /* glsl */`
attribute vec4 aCol; attribute vec4 aMat;
varying vec3 vPO; varying vec3 vNO; varying vec4 vCol; varying vec4 vMat; varying vec3 vWP; varying mat3 vNM;
uniform vec3 uDetOff; uniform float uPose; uniform float uBoil;
#ifdef TEINTE_INST
attribute vec4 aTeinte;
#endif
`;
const FRAG_DECL = /* glsl */`
precision highp sampler3D;
varying vec3 vPO; varying vec3 vNO; varying vec4 vCol; varying vec4 vMat; varying vec3 vWP; varying mat3 vNM;
uniform sampler2D uDet; uniform vec3 uDetOff; uniform float uDetS; uniform float uDetK; uniform float uBoil; uniform float uPose; uniform float uEmis; uniform vec3 uFill; uniform float uMouille; uniform vec3 uTeinte; uniform float uBrut; uniform float uVoile; uniform vec2 uSoi;
uniform sampler3D uG0; uniform sampler3D uG1; uniform sampler3D uG2; uniform vec3 uGmin; uniform vec3 uGinv; uniform float uGk;
uniform vec4 uFog; uniform vec4 uFogY; uniform vec4 uBougie; uniform vec3 uBougieC; uniform vec4 uOmbres[6]; uniform float uLeger;
#ifdef LUMS
uniform vec4 uLum[8];
#endif
float clSSS, clGloss, clAO, clCav; vec3 clAmb, clRefl, clL0;
// lumière indirecte : une seule lecture du volume, puis autant de directions qu'on veut
vec4 clV0, clV1, clV2; void volumeLu( vec3 wp ) { vec3 u = ( wp - uGmin ) * uGinv; clV0 = texture( uG0, u ); clV1 = texture( uG1, u ); clV2 = texture( uG2, u ); clL0 = max( vec3( clV0.x, clV1.x, clV2.x ), vec3( 0.0 ) ) * uGk; }
vec3 volumeE( vec3 n ) { vec4 q = vec4( 1.0, n ); return max( vec3( dot( clV0, q ), dot( clV1, q ), dot( clV2, q ) ), vec3( 0.0 ) ) * uGk; }
vec3 detail( vec3 p, vec3 n, out float cav ) {
  vec3 w = abs( n ); w = w * w; w = w * w; w /= ( w.x + w.y + w.z );
  vec3 a = texture2D( uDet, p.zy ).xyz, b = texture2D( uDet, p.xz + 0.37 ).xyz, c = texture2D( uDet, p.xy + 0.71 ).xyz;
  cav = dot( w, vec3( a.z, b.z, c.z ) ); a.xy = a.xy * 2.0 - 1.0; b.xy = b.xy * 2.0 - 1.0; c.xy = c.xy * 2.0 - 1.0;
  return w.x * vec3( 0.0, a.y, a.x ) + w.y * vec3( b.x, 0.0, b.y ) + w.z * vec3( c.x, c.y, 0.0 ); }
`;
// éclairage direct : lambert enveloppant + reflet cireux + second reflet pour ce qui est mouillé
const FRAG_LIGHT = /* glsl */`
#undef RE_Direct
#undef RE_IndirectDiffuse
#undef RE_IndirectSpecular
float lobe( float nh, float nv, float nl, float r ) { float a = r * r, a2 = a * a, d = nh * nh * ( a2 - 1.0 ) + 1.0; float k = ( r + 1.0 ); k = k * k * 0.125; return a2 / ( PI * d * d ) * 0.25 / ( ( nv * ( 1.0 - k ) + k ) * ( nl * ( 1.0 - k ) + k ) ); }
void RE_Direct_Clay( const in IncidentLight dl, const in vec3 gp, const in vec3 n, const in vec3 v, const in vec3 cc, const in PhysicalMaterial m, inout ReflectedLight o ) {
  if ( dl.color.r + dl.color.g + dl.color.b < 1e-5 ) return;
  float nl0 = dot( n, dl.direction ), nl = saturate( nl0 ), w = 0.06 + 0.42 * clSSS; float e = saturate( ( nl0 + w ) / ( 1.0 + w ) );
  vec3 dif = mix( vec3( nl ), pow( vec3( e ), vec3( 1.15, 1.75, 2.3 ) ), 0.25 + 0.75 * clSSS );
  vec3 h = normalize( dl.direction + v ); float nh = saturate( dot( n, h ) ), nv = saturate( dot( n, v ) ) + 1e-3, vh = saturate( dot( v, h ) ); float f = 0.04 + 0.96 * pow( 1.0 - vh, 5.0 );
  float ao = mix( 1.0, clAO, 0.45 );
  dif += vec3( uVoile * saturate( - nl0 * 1.4 ) );
  o.directDiffuse += dl.color * dif * m.diffuseContribution * RECIPROCAL_PI * ao;
  float s = lobe( nh, nv, nl, m.roughness ) * f; if ( clGloss > 0.01 ) s += lobe( nh, nv, nl, 0.16 ) * f * clGloss * 1.6;
  o.directSpecular += dl.color * nl * s * ao; }
void RE_IndirectDiffuse_Clay( const in vec3 irr, const in vec3 gp, const in vec3 n, const in vec3 v, const in vec3 cc, const in PhysicalMaterial m, inout ReflectedLight o ) { vec3 a = vec3( clAO ); a = mix( a * a, a, 0.35 + 0.65 * m.diffuseContribution ); o.indirectDiffuse += ( irr + clAmb ) * m.diffuseContribution * RECIPROCAL_PI * a; }
void RE_IndirectSpecular_Clay( const in vec3 rad, const in vec3 cr, const in vec3 gp, const in vec3 n, const in vec3 v, const in vec3 cc, const in PhysicalMaterial m, inout ReflectedLight o ) { float f = 0.03 + ( 0.5 - 0.4 * m.roughness ) * pow( 1.0 - saturate( dot( n, v ) ), 4.0 ); o.indirectSpecular += clRefl * RECIPROCAL_PI * f * clAO * ( 1.0 + 2.0 * clGloss ); }
#define RE_Direct RE_Direct_Clay
#define RE_IndirectDiffuse RE_IndirectDiffuse_Clay
#define RE_IndirectSpecular RE_IndirectSpecular_Clay
`;
// le filtre d'ombre de three.js, avec un chemin court pour les téléphones
const OMBRES = THREE.ShaderChunk.shadowmap_pars_fragment.replace('shadow = (\n', 'if ( uLeger > 0.5 ) shadow = 0.5 * ( texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 2, phi ) * radius, shadowCoord.z ) ) + texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 2, phi ) * radius, shadowCoord.z ) ) ); else shadow = (\n');
export function pate(o = {}) {
  const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, side: o.double ? THREE.DoubleSide : THREE.FrontSide }); m.shadowSide = o.double ? THREE.DoubleSide : THREE.FrontSide;
  const u = m.userData.u = { uDetOff: { value: new THREE.Vector3(...(o.decal || [0, 0, 0])) }, uDetS: { value: o.echelle ?? .62 }, uDetK: { value: o.relief ?? .85 }, uBoil: { value: o.boil ?? 0 }, uEmis: { value: o.emis ?? 1 }, uFill: { value: new THREE.Color(...(o.fill || [0, 0, 0])) }, uMouille: { value: o.mouille ?? 0 }, uTeinte: { value: new THREE.Color(1, 1, 1) }, uBrut: { value: o.brut ?? 0 }, uSoi: { value: new THREE.Vector2(...(o.soi || [-1, -1])) }, uVoile: { value: o.voile ?? 0 } };
  if (o.boil) m.defines.BOIL = 1; if (o.instance) m.defines.TEINTE_INST = 1; const lums = reglage.lums; if (lums) m.defines.LUMS = 1; m.customProgramCacheKey = () => 'pate' + (o.boil ? 'b' : '') + (o.instance ? 'i' : '') + (o.double ? 'd' : '') + (lums ? 'L' : '');
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, commun, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VERT_DECL)
      .replace('#include <begin_vertex>', /* glsl */`#include <begin_vertex>
      vPO = position; vNO = normal; vCol = aCol; vMat = aMat;
      #ifdef TEINTE_INST
        vCol.rgb *= aTeinte.rgb; vPO += aTeinte.w * vec3( 7.13, 3.71, 5.37 );
      #endif
      #ifdef BOIL
        float bq = sin( position.x * 23.0 + uPose * 2.1 ) * sin( position.y * 19.0 + uPose * 3.7 ) * sin( position.z * 21.0 - uPose * 1.3 ); transformed += normal * bq * uBoil;
      #endif`)
      // un os étiré ou écrasé : les normales suivent la cofactrice, sinon chaque bosse d'un bras étiré se met à zébrer
      .replace('#include <skinnormal_vertex>', /* glsl */`#include <skinnormal_vertex>
      #ifdef USE_SKINNING
        mat3 osM = mat3( skinMatrix ), osN = mat3( cross( osM[1], osM[2] ), cross( osM[2], osM[0] ), cross( osM[0], osM[1] ) ); objectNormal = osN * normal;
      #endif`)
      .replace('#include <project_vertex>', /* glsl */`#include <project_vertex>
      { vec4 wp4 = vec4( transformed, 1.0 ); mat3 nm = normalMatrix;
      #ifdef USE_INSTANCING
        wp4 = instanceMatrix * wp4; nm = nm * mat3( instanceMatrix );
      #endif
      #ifdef USE_SKINNING
        nm = nm * osN;
      #endif
      vNM = nm; vWP = ( modelMatrix * wp4 ).xyz; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG_DECL).replace('#include <shadowmap_pars_fragment>', OMBRES)
      .replace('#include <lights_physical_pars_fragment>', '#include <lights_physical_pars_fragment>\n' + FRAG_LIGHT)
      .replace('#include <color_fragment>', /* glsl */`
      vec3 nO = normalize( vNO ); float cav; vec3 dt = detail( vPO * uDetS + uDetOff, nO, cav );
      #ifdef BOIL
        { float c2; vec3 d2 = detail( vPO * uDetS + uDetOff + vec3( 0.31, 0.17, 0.43 ) * mod( uPose, 5.0 ), nO, c2 ); float k = smoothstep( 0.35, 0.75, 0.5 + 0.5 * sin( vPO.x * 9.0 + uPose * 1.7 ) * sin( vPO.y * 8.0 - uPose * 2.3 ) ) * 0.75; dt = mix( dt, d2, k ); cav = mix( cav, c2, k ); }
      #endif
      vec3 cl = vCol.rgb * uTeinte; cl = cl * ( cl * ( cl * 0.305306011 + 0.682171111 ) + 0.012522878 ); cl = mix( cl, vec3( .30, .235, .185 ) * ( .55 + 1.3 * dot( cl, vec3( .34 ) ) ), uBrut ); clCav = cav; diffuseColor.rgb = cl * ( 0.80 + 0.40 * cav ) * mix( 1., clamp( .10 + uEmis * .9, 0., 1. ), vMat.z ); /* une lampe éteinte est un verre sombre */ clSSS = vMat.y; clGloss = max( vMat.w, uMouille ); clAO = vCol.a;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp( mix( vMat.x, 0.34, uMouille * 0.7 ) + ( 0.5 - cav ) * 0.22, 0.12, 1.0 );')
      .replace('#include <normal_fragment_maps>', 'normal = normalize( vNM * normalize( nO + dt * uDetK * ( 1.0 - 0.75 * clGloss ) ) ) * faceDirection;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = cl * vMat.z * uEmis;')
      .replace('#include <lights_fragment_maps>', /* glsl */`
      vec3 wN = normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz ); vec3 wV = normalize( cameraPosition - vWP ); volumeLu( vWP + wN * 0.35 ); clAmb = volumeE( wN ) + uFill * ( 0.55 + 0.45 * wN.y ); clRefl = volumeE( reflect( - wV, wN ) ) + uFill * 0.5;
      { vec3 bd = uBougie.xyz - vWP; float d2 = dot( bd, bd ); clAmb += uBougieC * uBougie.w * ( 0.6 + 0.4 * dot( wN, bd ) * inversesqrt( d2 + 0.01 ) ) / ( 1.2 + d2 ); }
      #ifdef LUMS
      for ( int i = 0; i < 8; i ++ ) { float lw = uLum[ i ].w; if ( lw <= 0.0 ) continue; vec3 q = uLum[ i ].xyz - vWP; float d2 = dot( q, q ), lf = saturate( 1.0 - d2 / ( 36.0 + 3.0 * max( lw - 16.0, 0.0 ) ) ); if ( lf <= 0.0 ) continue; q *= inversesqrt( d2 + 1e-3 ); float nl = dot( wN, q ), le = mix( saturate( nl ), saturate( ( nl + 0.5 ) / 1.5 ), 0.3 + 0.7 * clSSS ); vec3 lc = uBougieC * lw * lf * lf / ( 0.40 + d2 ); clAmb += lc * ( 0.09 + 0.91 * le ); clRefl += lc * pow( saturate( dot( reflect( - wV, wN ), q ) ), 18.0 ) * 6.0; }
      #endif
      for ( int i = 0; i < 6; i ++ ) { if ( float( i ) >= uSoi.x && float( i ) <= uSoi.y ) continue; vec3 q = uOmbres[ i ].xyz - vWP; float r = uOmbres[ i ].w; float d2 = dot( q, q ) + 1e-4; float k = r * r / d2; clAO *= 1.0 - saturate( 0.95 * k * saturate( dot( wN, q ) * inversesqrt( d2 ) * 0.7 + 0.3 ) ); }`)
      .replace('#include <opaque_fragment>', /* glsl */`#include <opaque_fragment>
      { float dist = length( vViewPosition ); float fk = 1.0 - exp( - max( dist - uFogY.z, 0.0 ) * uFog.w * ( 1.0 + 2.0 * exp( - max( vWP.y - uFogY.x, 0.0 ) * uFogY.y ) ) ); vec3 fc = uFog.rgb + clL0 * 0.16; gl_FragColor.rgb = clamp( mix( gl_FragColor.rgb, fc, fk ), vec3( 0.0 ), vec3( 24.0 ) ); if ( gl_FragColor.r != gl_FragColor.r ) gl_FragColor.rgb = vec3( 0.0 ); }`);
    m.userData.sh = s; };
  return m; }
// matière pour ce que la lumière de la bougie ne doit pas projeter (le héros lui-même)
export const sansOmbre = new THREE.ShaderMaterial({ vertexShader: 'void main(){gl_Position=vec4(2.,2.,2.,1.);}', fragmentShader: 'void main(){discard;}' });
export function chargeDetail(url, aniso = 4) { return new Promise((ok, ko) => new THREE.TextureLoader().load(url, t => { t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; commun.uDet.value = t; ok(t); }, undefined, ko)); }
