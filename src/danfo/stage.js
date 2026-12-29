import * as T from 'three';
import PL from './place.json'; import MT from './mats.json'; const asset = () => window.__danfo.asset;
export { T };
const ungz = async (u) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
export const wid = (y) => 1 + .028 * (1 - ((y - 1.35) / 1) ** 2) - .05 * Math.min(1, Math.max(0, (y - 1.45) / .95)) ** 1.6;
/* which part answers for which thing */
export const HOT = { tv: 'work', screen: 'work', speaker: 'sound', cone1: 'sound', cone2: 'sound', bag: 'shop', sign: 'create', arm: 'create', pad: 'play', plate: 'time', lamps: 'night', fl_b: 'flame', fl_h: 'flame', fl_e: 'flame', de_b: 'ded', de_h: 'ded', de_e: 'ded', de_w: 'ded', de_w2: 'ded', my_b: 'mylo', my_h: 'mylo', my_e: 'mylo', bz_b: 'brainz', bz_h: 'brainz', bz_e: 'brainz', bz_a: 'brainz', mo_b: 'monora', mo_h: 'monora', mo_e: 'monora', mo_w: 'monora', ki_b: 'kian', ki_h: 'kian', ki_e: 'kian', ki_a: 'kian' };
export async function decode() {
  const u = await ungz(new Uint8Array(await asset().buf('/danfo/model.bin'))), dv = new DataView(u.buffer, u.byteOffset), hl = dv.getUint32(0, true), head = JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + hl))); let o = 4 + hl; const out = {};
  const rv = (n) => { const a = new Int32Array(n); let s = 0; for (let i = 0; i < n; i++) { let v = 0, k = 0, b; do { b = u[o++]; v |= (b & 127) << k; k += 7; } while (b & 128); a[i] = (v >>> 1) ^ -(v & 1); } return a; };
  for (const [part, mat, nv, nt, lo, sc, L] of head) {
    const P = new Float32Array(nv * 3); for (let k = 0; k < 3; k++) { const d = rv(nv); let s = 0; for (let i = 0; i < nv; i++) { s += d[i]; P[i * 3 + k] = lo[k] + s / 16383 * sc; } }
    const N = new Float32Array(nv * 3); let a = 0; const ox = new Int8Array(nv), oy = new Int8Array(nv); for (let i = 0; i < nv; i++) { a = (a + u[o++]) & 255; ox[i] = a; } a = 0; for (let i = 0; i < nv; i++) { a = (a + u[o++]) & 255; oy[i] = a; }
    for (let i = 0; i < nv; i++) { let x = ox[i] / 127, y = oy[i] / 127, z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const t = x; x = (1 - Math.abs(y)) * (x >= 0 ? 1 : -1); y = (1 - Math.abs(t)) * (y >= 0 ? 1 : -1); } const l = Math.hypot(x, y, z) || 1; N[i * 3] = x / l; N[i * 3 + 1] = y / l; N[i * 3 + 2] = z / l; }
    const C = new Uint8Array(nv * 3); for (let k = 0; k < 3; k++) { a = 0; for (let i = 0; i < nv; i++) { a = (a + u[o++]) & 255; C[i * 3 + k] = a; } }
    const d = rv(nt * 3), I = nv < 65536 ? new Uint16Array(nt * 3) : new Uint32Array(nt * 3); let hw = -1; for (let i = 0; i < d.length; i++) { const x = hw + 1 - d[i]; I[i] = x; if (x > hw) hw = x; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('aBake', new T.BufferAttribute(C, 3, true)); g.setIndex(new T.BufferAttribute(I, 1)); (out[part] ||= []).push([mat, g]);
  }
  return out;
}
/* a photo studio for reflections: big soft boxes, white room */
export function studio(renderer, night = false) {
  const s = new T.Scene(), box = (c, i, x, y, z, w, h, look = [0, 0, 0]) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(...look); s.add(m); };
  const room = new T.Mesh(new T.SphereGeometry(20, 32, 24), new T.ShaderMaterial({ side: T.BackSide, uniforms: { n: { value: night ? 1 : 0 } }, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform float n;void main(){float y=p.y;vec3 d=mix(vec3(.80,.79,.78),vec3(.94,.95,.97),smoothstep(-.25,.7,y));d=mix(d,vec3(.70,.69,.68),smoothstep(-.05,-.7,y));vec3 k=mix(vec3(.020,.022,.030),vec3(.05,.06,.10),smoothstep(-.3,.8,y));gl_FragColor=vec4(mix(d,k,n),1.);}' })); s.add(room);
  if (!night) { box('#ffffff', 5.2, 6, 9, 7, 9, 5); box('#fff4e2', 3.4, -9, 5, 6, 4, 9); box('#ffffff', 2.6, 11, 3, -2, 3, 10); box('#dfe9ff', 2.2, -4, 7, -10, 12, 4); box('#ffffff', 1.6, 2, 2.4, 13, 14, .8); }
  else { box('#86a0ff', 2.6, -7, 9, 4, 6, 4); box('#ffb765', 1.7, 10, 4, 6, 2, 6); box('#6a7dff', 1.2, 3, 7, -10, 10, 2); }
  const pm = new T.PMREMGenerator(renderer), rt = pm.fromScene(s, .02); pm.dispose(); return rt.texture;
}
const PLAID = `vec3 q=vObj;vec3 an=abs(normalize(vObjN));vec2 uv=an.z>an.x?(an.y>an.z?q.xz:q.xy):(an.y>an.x?q.xz:q.zy);
  vec2 w=uv*vec2(7.2,7.2);vec2 g=abs(fract(w)-.5);float aa=fwidth(w.x)+.02;float ax=smoothstep(.27+aa,.27-aa,g.x),ay=smoothstep(.27+aa,.27-aa,g.y);vec3 red=vec3(.72,.030,.052),blu=vec3(.018,.085,.52),wh=vec3(.86,.85,.83);
  vec3 cx=mod(floor(w.x),2.)<.5?red:blu,cy=mod(floor(w.y),2.)<.5?blu:red;vec3 c=mix(wh,cx,ax*.86);c=mix(c,mix(cy,c*cy*1.6,ax*.6),ay*.80);float wv=sin(uv.x*430.)*sin(uv.y*430.);float fd=clamp(1.-fwidth(uv.x)*190.,0.,1.);diffuseColor.rgb=c*(1.+.10*wv*fd);`;
export function material(mat, grey, env) {
  const [c, r, m, cc] = MT[mat]; const M = new T.MeshPhysicalMaterial({ color: c, roughness: r, metalness: m, clearcoat: cc, clearcoatRoughness: .12, envMapIntensity: 1 });
  if (mat === 'glass') { M.transparent = true; M.opacity = .16; M.roughness = .02; M.depthWrite = false; M.envMapIntensity = 1.5; M.side = T.DoubleSide; }
  if (mat === 'flame' || mat === 'fluff') { M.sheen = .25; M.sheenColor = new T.Color('#ffe9de'); M.sheenRoughness = .5; }
  if (mat === 'felt' || mat === 'bluedk' || mat === 'blue') { M.sheen = .35; M.sheenRoughness = .6; M.sheenColor = new T.Color(mat === 'felt' ? '#5a5668' : '#9fbcff'); }
  M.userData.grey = grey; M.customProgramCacheKey = () => mat === 'plaid' ? 'plaid' : mat === 'yellow' ? 'paint' : 'std';
  M.onBeforeCompile = (s) => {
    s.uniforms.uGrey = grey; s.uniforms.uNight = env.night; s.uniforms.uInk = env.ink; s.uniforms.uWire = env.wire; s.uniforms.uSweep = env.sweep; s.uniforms.uPaper = env.paper;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aBake;varying vec3 vBake;varying vec3 vObj;varying vec3 vObjN;varying vec2 vWp;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wq=modelMatrix*vec4(transformed,1.);vWp=vec2(wq.x-wq.z*.7,wq.y);').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBake=aBake;vObj=position;vObjN=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vBake;varying vec3 vObj;varying vec3 vObjN;uniform float uGrey;uniform float uNight;uniform float uInk;uniform float uWire;uniform float uSweep;uniform vec3 uPaper;varying vec2 vWp;')
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
if(uWire>0.){float e=uSweep+sin(vWp.x*2.4+uSweep*5.)*.08+sin(vWp.x*5.3-uSweep*4.)*.035;float bw=smoothstep(e,e+.012,vWp.y);gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.),.75*(1.-smoothstep(0.,.05,e-vWp.y))*step(vWp.y,e));gl_FragColor.rgb=mix(gl_FragColor.rgb,uPaper,bw);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n{${mat === 'plaid' ? PLAID : ''}}\nfloat lm=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(mix(.40,.80,sqrt(lm)))*mix(1.,.16,uNight),uGrey);`)
      .replace('#include <aomap_fragment>', `vec3 bk=vBake*1.25;float bl=dot(bk,vec3(.333));bk=mix(bk,vec3(bl),uGrey);reflectedLight.indirectDiffuse*=bk;float so=smoothstep(.05,.95,bl);reflectedLight.indirectSpecular*=so;\n#ifdef USE_CLEARCOAT\nclearcoatSpecularIndirect*=so;\n#endif`);
  };
  return M;
}
export async function makeBus(env) {
  const parts = await decode(), nodes = {}, greys = {}, meshes = []; const G = (h) => (greys[h] ||= { value: 0 }); const cache = {};
  for (const k in PL) nodes[k] = new T.Group();
  for (const [k, o] of Object.entries(PL)) { const n = nodes[k]; n.name = k; if (o.t) n.position.set(...o.t); if (o.r) n.rotation.set(...o.r.map((v) => v * Math.PI / 180)); const s = o.s || 1; n.scale.set(o.mx ? -s : s, s, s); n.userData.rest = { p: n.position.clone(), r: n.rotation.clone(), s: n.scale.clone() }; if (o.p) nodes[o.p].add(n);
    for (const [mat, g] of parts[o.m || k] || []) { const h = HOT[k] || 'bus', key = h + mat, m = new T.Mesh(g, (cache[key] ||= material(mat, G(h), env))); m.userData.hot = h; m.userData.mat = mat; m.castShadow = mat !== 'glass'; m.receiveShadow = mat !== 'glass'; if (mat === 'glass') m.renderOrder = 5; n.add(m); meshes.push(m); } }
  return { nodes, greys, meshes, mats: cache, parts };
}
/* flat extras: glass, lettering, stickers, plate, tv picture */
const rrS = (w, h, r) => { const s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; };
export const canvas = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); fn(x, w, h, c); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData = { c, x }; return t; };
export function bakeAttr(g, v = .86) { const n = g.attributes.position.count, a = new Uint8Array(n * 3).fill(v / 1.25 * 255); g.setAttribute('aBake', new T.BufferAttribute(a, 3, true)); return g; }
export function decal(tex, w, h, grey, env, o = {}) { const g = bakeAttr(o.geo || new T.PlaneGeometry(w, h, o.seg || 1, o.seg || 1), o.ao || .9), m = material(o.mat || 'white', grey, env); m.color.set('#ffffff'); m.map = tex; m.transparent = true; m.alphaTest = .02; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -4; m.roughness = o.rough ?? .38; m.clearcoat = o.cc ?? .5; m.customProgramCacheKey = () => 'decal'; const q = new T.Mesh(g, m); q.receiveShadow = true; q.renderOrder = 2; return q; }
/* wrap a plane onto the curved side of the bus */
export function sidePatch(cx, cy, w, h, side = 1) { const g = new T.PlaneGeometry(w, h, 6, 6), p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const x = p.getX(i) * side + cx, y = p.getY(i) + cy; p.setXYZ(i, x, y, (wid(y) + .003) * side); const d = (wid(y + .01) - wid(y - .01)) / .02; const l = Math.hypot(1, d); n.setXYZ(i, 0, -d / l, side / l); } return g; }
export function extras(b, env) {
  const { nodes, greys } = b, G = (h) => (greys[h] ||= { value: 0 }), bus = nodes.bus, gm = material('glass', G('bus'), env); gm.side = T.DoubleSide; const glass = (g, set) => { const q = new T.Mesh(bakeAttr(g, 1), gm); set(q); q.renderOrder = 5; q.userData.hot = 'bus'; bus.add(q); b.meshes.push(q); return q; };
  const wa = Math.atan2(1.5 - 1.02, 2.36 - 1.46); glass(new T.ShapeGeometry(rrS(1.62, .74, .16), 10), (q) => { q.position.set(1.245, 1.91, 0); q.rotation.order = 'ZYX'; q.rotation.set(0, Math.PI / 2, 0); const h = new T.Group(); });
  const ws = bus.children[bus.children.length - 1]; ws.matrixAutoUpdate = false; ws.matrix.makeRotationZ(wa).multiply(new T.Matrix4().makeRotationY(Math.PI / 2)); ws.matrix.setPosition(1.235, 1.905, 0);
  const tri = new T.Shape(); [[.80, 1.50], [1.31, 1.50], [1.0, 2.10], [.80, 2.10]].forEach(([x, y], i) => i ? tri.lineTo(x, y) : tri.moveTo(x, y)); for (const s of [1, -1]) glass(new T.ShapeGeometry(tri), (q) => { q.position.z = .955 * s; });
  glass(new T.ShapeGeometry(rrS(1.26, .56, .12), 8), (q) => { q.position.set(-1.575, 1.86, 0); q.rotation.y = -Math.PI / 2; });
  return { glassMat: gm };
}
export function screenUV(mesh) { const p = mesh.geometry.attributes.position, u = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { u[i * 2] = (p.getX(i) + .535) / .85; u[i * 2 + 1] = (p.getY(i) - .19) / .66; } mesh.geometry.setAttribute('uv', new T.BufferAttribute(u, 2)); }
export function floorMesh(env) {
  const tx = new T.Texture(); Promise.resolve(asset()('/danfo/floor.png')).then((u) => { const i = new Image(); i.onload = () => { tx.image = i; tx.needsUpdate = true; }; i.src = u; }); const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, lights: true, uniforms: T.UniformsUtils.merge([T.UniformsLib.lights, { tx: { value: null }, uC: { value: new T.Color('#2b2320') }, uA: { value: 1 }, uK: { value: 1 }, uX: { value: 0 }, uZ: { value: new T.Vector4(0, 1, 0, 0) }, uRoad: { value: 0 }, uRA: { value: 0 }, uRC: { value: new T.Color('#c9c9d2') } }]),
    vertexShader: `varying vec3 w;\n#include <common>\n#include <shadowmap_pars_vertex>\nvoid main(){\n#include <beginnormal_vertex>\n#include <defaultnormal_vertex>\n#include <begin_vertex>\n#include <project_vertex>\n#include <worldpos_vertex>\n#include <shadowmap_vertex>\nw=worldPosition.xyz;}`,
    fragmentShader: `varying vec3 w;uniform sampler2D tx;uniform vec3 uC;uniform float uA,uK,uX,uRoad,uRA;uniform vec4 uZ;uniform vec3 uRC;\n#include <common>\n#include <packing>\n#include <lights_pars_begin>\n#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>\nvoid main(){vec2 o=vec2(w.x-uX,w.z-uZ.x);o=vec2(o.x*uZ.y+o.y*uZ.z,-o.x*uZ.z+o.y*uZ.y);vec2 uv=vec2(o.x/7.2+.5,.5-o.y/6.0);float ao=(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.)?texture2D(tx,uv).r:0.;float e=smoothstep(0.,.12,uv.x)*smoothstep(1.,.88,uv.x)*smoothstep(0.,.12,uv.y)*smoothstep(1.,.88,uv.y);float sh=1.-getShadowMask();float d=length(uZ.w>.5?o:w.xz)/6.5;float a=1.-(1.-ao*.62*e*uK)*(1.-sh*.20*smoothstep(1.,.3,d));a*=uA;float rx=fract((w.x+uRoad)/2.6);float aa=fwidth(w.x)*.6;float dash=smoothstep(.0,.0+aa,rx)*smoothstep(.52,.52-aa,rx);float ln=smoothstep(.075+fwidth(w.z),.075,abs(w.z-2.15))+smoothstep(.075+fwidth(w.z),.075,abs(w.z+2.15));float fade=smoothstep(7.5,2.2,length(w.xz*vec2(.9,1.)));float rd=clamp(ln,0.,1.)*dash*fade*uRA;vec3 col=mix(uRC,uC,a/(a+rd*(1.-a)+1e-4));gl_FragColor=vec4(col,a+rd*(1.-a));\n#include <colorspace_fragment>\n}` });
  m.uniforms.tx.value = tx; const f = new T.Mesh(new T.PlaneGeometry(30, 30).rotateX(-Math.PI / 2), m); f.receiveShadow = true; f.renderOrder = -1; return f;
}
