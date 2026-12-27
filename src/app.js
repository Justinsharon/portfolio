import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';
import { INTRO, HINTS, PLACES, GARAGES, CERTS, SKILLS, PODIUM, OFFTRACK, LINKS, ROOMC, CERTSETS } from './words.js';

const $ = i => document.getElementById(i), V3 = THREE.Vector3, C = (r, g, b) => new THREE.Color().setRGB(r, g, b);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const ease = (x, a = 0, b = 1) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const VER = '?v=' + BUILD, TEST = location.hash === '#test', TOUCH = matchMedia('(pointer:coarse)').matches;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const CV = 'Justin_S_Sharon_CV.pdf', CVA = `<a href="${CV}" download="${CV}" data-cv>Download my CV</a>`;
/* ---------- reading version: plain page, works without 3D ---------- */
$('read').innerHTML = `<div class="w"><header><button id="bBack">Back to the car</button></header>
<img class="me" src="headshot.jpg" alt="Justin S Sharon" width="220" height="203"><h1>${INTRO[0][2]}</h1><p class="lead">${INTRO[0][3]}</p>
${GARAGES.map(g => `<article style="--c:${g.c}"><div class="a"><p class="q">${esc(g.r)}</p><h2>${esc(g.n)}</h2><p class="big">${esc(g.big)} <span>${esc(g.sub)}</span></p><video controls muted playsinline preload="none" data-p="p_${g.m}.jpg${VER}" src="${g.m}.mp4${VER}"></video></div><div class="b">${g.p.map(q => `<h3>${esc(q[0])}</h3><p>${esc(q[1])}</p>`).join('')}<p class="q">Skills: ${esc(g.s)}.</p>${g.l.length ? `<div class="btns">${g.l.map(q => `<a href="${q[1]}" target="_blank" rel="noopener">${esc(q[0])}</a>`).join('')}</div>` : ''}</div></article>`).join('')}
<article style="--c:${ROOMC.skills}"><div class="a"><h2>Skills</h2></div><div class="b">${SKILLS.map(s => `<h3>${s[0]}</h3><p>${s[1].join(', ')}.</p>`).join('')}</div></article>
<article style="--c:${ROOMC.certs}"><div class="a"><h2>${CERTS.length} certificates</h2></div><div class="b">${CERTSETS.map(q => `<h3>${q[0]}</h3><p>${q[1].map(i => `${CERTS[i][0]} (${CERTS[i][1]})`).join('<br>')}</p>`).join('')}</div></article>
<article style="--c:${ROOMC.podium}"><div class="a"><h2>Recognition</h2></div><div class="b">${PODIUM.map(p => `<h3>${p[0]}</h3><p>${p[1]}</p>`).join('')}</div></article>
<article style="--c:${ROOMC.end}"><div class="a"><h2>${PLACES.end[0]}</h2></div><div class="b"><h3>Looking for</h3><p>${PLACES.end[1]}</p><h3>Outside work</h3><p>${OFFTRACK}</p><div class="btns">${CVA}<a href="mailto:${LINKS.mail}">${LINKS.mail}</a><a href="tel:${LINKS.phone.replace(/\s/g, '')}">${LINKS.phone}</a><a href="${LINKS.linkedin}" target="_blank" rel="noopener">LinkedIn</a><a href="${LINKS.github}" target="_blank" rel="noopener">GitHub</a></div></div></article></div>`;
const read = on => { if (on) document.querySelectorAll('#read [data-p]').forEach(v => { v.poster = v.dataset.p; v.removeAttribute('data-p'); }); $('read').classList.toggle('on', on); held = false; };
const TEL = 'tel:' + LINKS.phone.replace(/\s/g, '');
$('talk').innerHTML = `<h2>${PLACES.end[0]}</h2><p>${PLACES.end[1]}</p>${[['Email', LINKS.mail, 'mailto:' + LINKS.mail], ['Phone', LINKS.phone, TEL]].map(q => `<div class="ln"><span>${q[0]}</span><a href="${q[2]}">${q[1]}</a><button data-v="${q[1]}" aria-label="Copy ${q[0].toLowerCase()}">Copy</button></div>`).join('')}<div class="btns">${CVA}<a href="${LINKS.linkedin}" target="_blank" rel="noopener">LinkedIn</a><a href="${LINKS.github}" target="_blank" rel="noopener">GitHub</a></div><button id="bRead">Read the portfolio as a page</button>`;
// CV: saved through the viewer when the page runs inside Claude, a normal file download anywhere else
let saver = null, cvData = null; try { window.claude?.use?.('downloads').then(d => saver = d, () => {}); } catch (_) {}
const getCV = () => cvData ||= fetch(CV).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => new Blob([b], { type: 'application/pdf' })).catch(e => { cvData = null; throw e; });
addEventListener('click', async e => {
  const a = e.target.closest?.('[data-cv]'); if (!a || !saver) return; e.preventDefault(); const t = a.textContent; let m = t;
  try { a.textContent = 'Preparing'; await saver.save({ filename: CV, data: await getCV() }); m = 'CV saved'; } catch (_) { m = t; } a.textContent = m; setTimeout(() => a.textContent = 'Download my CV', 2200);
});
const talkOn = on => { $('talk').classList.toggle('on', on); $('bTalk').setAttribute('aria-expanded', on); if (on) { if (saver) getCV().catch(() => {}); $('go').classList.remove('on'); $('bGo').setAttribute('aria-expanded', false); } };
$('bTalk').onclick = () => talkOn(!$('talk').classList.contains('on')); addEventListener('keydown', e => { if (e.key === 'Escape') { talkOn(false); $('go').classList.remove('on'); } });
$('talk').onclick = async e => { const b = e.target.closest('[data-v]'); if (!b) return; let ok = true; try { await navigator.clipboard.writeText(b.dataset.v); } catch (_) { const g = document.createRange(), q = getSelection(); g.selectNodeContents(b.previousElementSibling); q.removeAllRanges(); q.addRange(g); try { ok = document.execCommand('copy'); } catch (_) { ok = false; } } b.textContent = ok ? 'Copied' : 'Selected'; setTimeout(() => b.textContent = 'Copy', 1800); };
$('bRead').onclick = () => { talkOn(false); read(true); }; $('bBack').onclick = () => read(false);

/* ---------- fog: height-based, tinted towards the sun ---------- */
const SUN = new V3(-.62, .60, .50).normalize(), EVE = new V3(-.80, .17, .50).normalize();
THREE.ShaderChunk.opaque_fragment += '\ngl_FragColor.rgb=min(gl_FragColor.rgb,vec3(4.));';
Object.assign(THREE.ShaderChunk, {
  fog_pars_vertex: '#ifdef USE_FOG\nvarying vec3 vFW;\n#endif',
  fog_vertex: '#ifdef USE_FOG\nvFW=(inverse(viewMatrix)*mvPosition).xyz;\n#endif',
  fog_pars_fragment: `#ifdef USE_FOG
uniform vec3 fogColor; uniform float fogDensity; varying vec3 vFW;
float fH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float fN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(fH(i),fH(i+vec2(1,0)),f.x),mix(fH(i+vec2(0,1)),fH(i+1.),f.x),f.y);}
vec4 fogOf(vec3 w){vec3 r=w-cameraPosition;float d=length(r),k=.05,ry=abs(r.y)<.01?.01:r.y;
float h=exp(-clamp(cameraPosition.y-FOGY,-8.,400.)*k)*(1.-exp(-clamp(ry*k,-20.,20.)))/(ry*k);
float n=.72+.56*fN(w.xz*.022);float a=1.-exp(-fogDensity*d*max(h,0.)*n);
float s=pow(max(dot(r/max(d,.001),vec3(${SUN.x.toFixed(3)},${SUN.y.toFixed(3)},${SUN.z.toFixed(3)})),0.),9.);
return vec4(mix(fogColor,vec3(.80,.82,.82),s*.35),clamp(a,0.,.92));}
#endif`.replace('FOGY', '0.'),
  fog_fragment: '#ifdef USE_FOG\nvec4 fg=fogOf(vFW);gl_FragColor.rgb=mix(gl_FragColor.rgb,fg.rgb,fg.a);\n#endif',
});

/* ---------- renderer ---------- */
const canvas = $('c');
let R;
try { R = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' }); }
catch (e) { $('load').classList.add('gone'); read(true); $('bBack').remove(); throw e; }
R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
R.debug.checkShaderErrors = TEST; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.info.autoReset = false;
const U = { t: { value: 0 }, refl: { value: null }, reflM: { value: new THREE.Matrix4() }, visor: { value: 0 }, wet: { value: 1 } };

/* ---------- assets: the opening scene first, then the track while the opening is on screen ---------- */
const bar = p => $('bar').style.setProperty('--p', Math.round(p * 100) + '%');
let got = 0, ready = false, want = null, pct = 0;
async function bytes(url, on) { // two more tries if the connection drops
  for (let k = 0; ; k++) { let n = 0; try {
    const r = await fetch(url + VER); if (!r.ok) throw Error(url + ' ' + r.status); const rd = r.body.getReader(), parts = [];
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; on(value.length); }
    return new Blob(parts);
  } catch (e) { on(-n); if (k > 1) throw e; await new Promise(r => setTimeout(r, 800 * (k + 1))); } }
}
async function unpack(url, on) { // packed 3D data: differences between neighbours, split into byte planes, gzipped
  const B = await new Response((await bytes(url, on)).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), h = new DataView(B).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(B, 4, h))), G = J._.seg, u = new Uint8Array(B); let o = 4 + h; const out = new ArrayBuffer(J._.len); delete J._;
  for (let q = 0; q < G.length; q += 4) {
    const op = G[q], at = G[q + 1], n = G[q + 2], s = G[q + 3];
    if (op === 0) { new Uint8Array(out, at, n).set(u.subarray(o, o + n)); o += n; }
    else if (op === 1) { const d = new Uint16Array(out, at, n * s), hi = o + n * s; for (let c = 0, k = 0; c < s; c++) for (let i = 0, l = 0; i < n; i++, k++) { const z = u[o + k] | u[hi + k] << 8; l = (l + ((z >>> 1) ^ -(z & 1))) & 65535; d[i * s + c] = l; } o += n * s * 2; }
    else if (op === 2) { const d = new Uint8Array(out, at, n * s); for (let c = 0, k = o; c < s; c++) for (let i = 0, l = 0; i < n; i++, k++) d[i * s + c] = l = (l + u[k]) & 255; o += n * s; }
    else { const d = s === 2 ? new Uint16Array(out, at, n) : new Uint32Array(out, at, n), b = o + n, c = b + n; for (let i = 0, t = 0; i < n; i++) { const z = u[o + i] | u[b + i] << 8 | u[c + i] << 16, v = t - ((z >>> 1) ^ -(z & 1)); d[i] = v; if (v >= t) t = v + 1; } o += n * 3; }
  }
  return [J, out];
}
const TL = new THREE.TextureLoader(), IL = new THREE.ImageLoader(), wait = [];
const tex = (n, srgb, ext = 'jpg') => { let ok; wait.push(new Promise(r => ok = r)); const t = new THREE.Texture(), go = k => IL.load(n + '.' + ext + VER + (k ? (VER ? '&' : '?') + 'r=' + k : ''), im => { t.image = im; t.needsUpdate = true; ok(); }, undefined, () => { if (k < 5) return setTimeout(go, 500 * (k + 1), k + 1); const c = document.createElement('canvas'); c.width = c.height = 2; const x = c.getContext('2d'); x.fillStyle = /N$/.test(n) ? '#8080ff' : '#a9acb2'; x.fillRect(0, 0, 2, 2); t.image = c; t.needsUpdate = true; ok(); }); go(0); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
const own = ([J, B], id) => { for (const k in J) if (Array.isArray(J[k])) for (const e of J[k]) if (e && e.nv) { e.b = B; e.k = id + e.p; } return J; };
const SZ = OPEN_BYTES, step1 = n => { got += n; bar(Math.min(.86, got / SZ * .86)); };
const pOpen = unpack('open.bin', step1), pDriver = unpack('driver.bin', step1); pDriver.catch(() => {});
const tFl = tex('flakeN'), tF = tex('fabricN'), tK = tex('carbon', 1), tKN = tex('carbonN'), tC = tex('conc'), tCN = tex('concN'), tDr = tex('dropN');
let W, BUF;
try { [W] = await Promise.all([pOpen.then(r => own(r, 'a')), ...wait, Promise.all([document.fonts.load('600 40px Onest'), document.fonts.load('400 40px Onest')]).catch(() => 0)]); }
catch (e) { $('lt').textContent = 'The connection dropped. Refresh to try again.'; throw e; }
const n1 = wait.length, tGF = tex('g_floor', 1, 'webp'), tGS = tex('g_shell', 1, 'webp'), tGK = tex('g_kit', 1, 'webp'), tA = tex('asphalt', 0, 'webp'), tAN = tex('asphaltN'), tG = tex('grass', 1, 'webp'), tC2 = tex('conc2', 1, 'webp'), tC2N = tex('conc2N'), tLf = tex('leaf', 1, 'webp');
const WSZ = WORLD_BYTES; let got2 = 0; const pDrv = pDriver.then(r => r, e => { $('lt').textContent = 'The connection dropped. Refresh to try again.'; throw e; });
const pArm = pDrv.then(() => bytes('arm.bin', () => {})).then(b => new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); pArm.catch(() => {}); const pWorld = pDrv.then(() => unpack('world.bin', n => { got2 += n; pct = Math.min(60, got2 / WSZ * 60 | 0); })); pWorld.catch(() => {}); const pGar = pDrv.then(() => unpack('garage.bin', () => {})); pGar.catch(() => {});
const f32 = (o, n) => new Float32Array(BUF, o, n);
function geo(e) { const BUF = e.b;
  const g = new THREE.BufferGeometry(), n = e.nv; let p;
  if (e.f) p = new Float32Array(BUF, e.p, n * 3);
  else { const q = new Uint16Array(BUF, e.p, n * 4); p = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) p[i * 3 + k] = e.lo[k] + q[i * 4 + k] / 65535 * e.s[k]; }
  const q = new Int8Array(BUF, e.n, n * 4), N = new Float32Array(n * 3), uv = new Float32Array(n * 2), K = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const ao = .22 + .78 * (q[i * 4 + 3] / 127) ** 1.25; K[i * 3] = K[i * 3 + 1] = K[i * 3 + 2] = ao; const x = N[i * 3] = q[i * 4] / 127, y = N[i * 3 + 1] = q[i * 4 + 1] / 127, z = N[i * 3 + 2] = q[i * 4 + 2] / 127, ax = Math.abs(x), ay = Math.abs(y), az = Math.abs(z), X = p[i * 3], Y = p[i * 3 + 1], Z = p[i * 3 + 2];
    if (ay >= ax && ay >= az) { uv[i * 2] = X; uv[i * 2 + 1] = Z; } else if (ax > az) { uv[i * 2] = Z; uv[i * 2 + 1] = Y; } else { uv[i * 2] = X; uv[i * 2 + 1] = Y; }
  }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(K, 3));
  g.setIndex(new THREE.BufferAttribute(e.w === 2 ? new Uint16Array(BUF, e.i, e.ni) : new Uint32Array(BUF, e.i, e.ni), 1)); return g;
}

/* ---------- materials: PBR, with painted livery done in the shader so edges stay sharp ---------- */
const MASK = {
  tubm: `s=ab(p.x,2.38);k=wh;c=mix(c,k,s);s=(1.-ab(p.z-p.x*.02,.262))*(1.-ab(p.x,2.2));c=mix(c,wh,s);s=(1.-ab(p.z-p.x*.02,.245))*(1.-ab(p.x,2.2));c=mix(c,bk,s);mr=mix(mr,.42,s);`,
  ecm: `float q=p.x*.9+p.z;s=(1.-ab(q,-1.0));c=mix(c,wh,s);s=1.-ab(q,-1.05);c=mix(c,bk,s);mr=mix(mr,.42,s);s=1.-ab(p.z,.25);c=mix(c,bk,s);mr=mix(mr,.42,s);`,
  spm: `float q=p.x*.9+p.z,w=p.z+p.x*.05;s=1.-ab(w,.285);c=mix(c,wh,s);s=1.-ab(w,.262);c=mix(c,bk,s);mr=mix(mr,.42,s);s=1.-ab(q,-1.);c=mix(c,wh,s);s=1.-ab(q,-1.05);c=mix(c,bk,s);mr=mix(mr,.42,s);`,
  helmetm: `c=wh;s=(1.-ab(abs(p.y),.036))*ab(p.z,0.);c=mix(c,rd,s);s=1.-ab(p.z+p.x*.35,-.045);c=mix(c,rd,s);s=1.-ab(p.z,-.112);c=mix(c,bk,s);s=ab(p.x,-.022)*ab(p.z,-.046)*(1.-ab(p.z,.072));c=mix(c,bk,s);
    s=ab(p.x,-.012)*ab(p.z,-.038)*(1.-ab(p.z,.064));float lid=mix(.064,-.040,uVisor);float shut=ab(p.z,lid);c=mix(c,mix(vec3(.004),vec3(.012,.014,.022),shut),s);mr=mix(mr,mix(.95,.04,shut),s);mm=mix(mm,.75*shut,s);`,
  racesuit: `s=ab(p.z,1.36)*ab(abs(p.x),.1);c=mix(c,wh*.8,s);s=ab(p.z,1.335)*(1.-ab(p.z,1.36));c=mix(c,bk,s);s=(1.-ab(abs(p.x),.16))*ab(p.z,.985)*(1.-ab(p.z,1.03));c=mix(c,bk,s);s=(1.-ab(abs(p.x),.006))*ab(p.z,1.)*(1.-ab(p.y,0.));c=mix(c,wh,s);`,
  team0: `s=1.-ab(p.z,.93);c=mix(c,vec3(.022,.024,.03),s);s=ab(p.z,.93)*(1.-ab(p.z,.945));c=mix(c,wh,s);s=ab(p.z,1.30)*(1.-ab(p.z,1.325))*(1.-ab(abs(p.x),.17));c=mix(c,wh,s);`,
};
function masked(m, key) {
  m.onBeforeCompile = s => {
    s.uniforms.uVisor = U.visor;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLp=vec3(position.x,-position.z,position.y);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLp;uniform float uVisor;float mR,mM;float ab(float v,float e){float w=fwidth(v)*.75+1e-6;return smoothstep(e-w,e+w,v);}')
      .replace('#include <color_fragment>', `#include <color_fragment>\n{vec3 p=vLp,c=diffuseColor.rgb,wh=vec3(.80,.79,.77),bk=vec3(.012,.013,.016),rd=vec3(.40,.006,.010),k;float s,mr=roughness,mm=metalness;${MASK[key]}diffuseColor.rgb=c;mR=mr;mM=mm;}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mR;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mM;');
  }; m.customProgramCacheKey = () => key; return m;
}
const rep = (t, r) => { const c = t.clone(); c.repeat.set(r, r); c.needsUpdate = true; return c; };
const flk = rep(tFl, 9), fab = rep(tF, 5), car1 = rep(tK, 26), car2 = rep(tKN, 26), con = rep(tCN, .4);
const px1 = (...c) => { const t = new THREE.DataTexture(new Uint8Array([...c, 255]), 1, 1); t.needsUpdate = true; return t; }, WHT = px1(255, 255, 255), FLT = px1(128, 128, 255);
const same = o => ({ ...o, map: o.map || WHT, normalMap: o.normalMap || FLT }), std = o => new THREE.MeshStandardMaterial(same(o || {})), phy = o => { const { sheen, sheenRoughness, sheenColor, ...q } = same(o || {}); q.clearcoat = Math.max(q.clearcoat || 0, .0002); return new THREE.MeshPhysicalMaterial(q); };
const tidy = root => root.traverse(o => { for (const m of [].concat(o.material || [])) if (m.isMeshStandardMaterial && m.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile) { if (m.map === WHT) m.map = null; if (m.normalMap === FLT) m.normalMap = null; } });
const N2 = s => new THREE.Vector2(s, s);
const RED = C(.40, .006, .010);
const chain = (m, f, key) => { const o = m.onBeforeCompile, k = m.customProgramCacheKey ? m.customProgramCacheKey() : ''; m.onBeforeCompile = (s, R) => { o && o.call(m, s, R); f(s); }; m.customProgramCacheKey = () => k + key; return m; };
// roughness that varies across a surface: handling marks, dust and polish instead of one even shine
const worn = (m, k = .5, q = .8) => chain(m, s => { s.uniforms.uGr = { value: tC }; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uGr;').replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n{vec3 w=texture2D(uGr,vNormalMapUv*${q.toFixed(3)}).rgb;roughnessFactor=clamp(roughnessFactor+(w.r-w.g+.06)*${k.toFixed(3)},.04,1.);}`); }, 'worn' + k + q);
// light that passes through skin, leaves and wax, strongest when the sun is behind them
const through = (m, t, k, g = .3) => chain(m, s => { s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
#if NUM_DIR_LIGHTS>0
{vec3 L=directionalLights[0].direction,Vv=normalize(vViewPosition);float b=pow(saturate(dot(Vv,-normalize(L+normal*.35))),2.5)+.22*saturate(-dot(normal,L));reflectedLight.directDiffuse+=directionalLights[0].color*diffuseColor.rgb*vec3(${t})*b*${k.toFixed(2)};}
#endif
#if NUM_SPOT_LIGHTS>0
{vec3 L=normalize(spotLights[0].position+vViewPosition);float nl=dot(normal,L),e=smoothstep(-.4,.08,nl)*(1.-smoothstep(.08,.55,nl));reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(${t})*e*${g.toFixed(2)};}
#endif`); }, 'thru' + t + k + g);
const cast5 = { map: rep(tC2, .2), normalMap: rep(tC2N, .2) }, cast3 = { map: rep(tC2, .4), normalMap: rep(tC2N, .4) }, beads = rep(tDr, 3.4), BEAD = N2(0), wet = m => { m.clearcoatNormalMap = beads; m.clearcoatNormalScale = BEAD; return m; };
const paint = (c, x = {}) => phy({ color: c, roughness: .34, metalness: .28, clearcoat: 1, clearcoatRoughness: .05, normalMap: flk, normalScale: N2(.05), ...x });
const cloth = (c, x = {}) => phy({ color: c, roughness: .82, normalMap: fab, normalScale: N2(.55), sheen: .5, sheenRoughness: .5, sheenColor: c.clone().multiplyScalar(.6), ...x });
const emi = (r, g, b, k) => std({ color: 0x050505, emissive: C(r, g, b), emissiveIntensity: k, roughness: .4 });
const COL = GARAGES.map(g => new THREE.Color(g.c));
const MT = {
  red: () => wet(paint(RED)), white: () => paint(C(.80, .79, .77), { metalness: 0 }), carbon: () => phy({ color: C(.15, .15, .165), map: car1, normalMap: car2, normalScale: N2(.35), roughness: .42, metalness: .2, clearcoat: .7, clearcoatRoughness: .1 }),
  black: () => std({ color: C(.014, .014, .017), roughness: .5 }), tyre: () => std({ color: C(.02, .02, .021), roughness: .86, normalMap: con, normalScale: N2(.25) }), rim: () => std({ color: C(.09, .09, .1), roughness: .28, metalness: 1 }), steel: () => std({ color: C(.6, .61, .63), roughness: .28, metalness: 1 }), alu: () => std({ color: C(.62, .63, .65), roughness: .36, metalness: .9 }),
  ring: () => std({ color: C(.8, .05, .03), roughness: .6 }), tcam: () => std({ color: C(.9, .6, .02), roughness: .4 }), rain: () => emi(1, .03, .02, 5),
  tubm: () => wet(masked(paint(RED), 'tubm')), ecm: () => wet(masked(paint(RED), 'ecm')), spm: () => wet(masked(paint(RED), 'spm')), helmetm: () => masked(paint(C(.8, .79, .77), { metalness: 0 }), 'helmetm'),
  racesuit: () => masked(cloth(C(.56, .020, .020)), 'racesuit'), suit: () => cloth(C(.33, .006, .010)), sleeve: () => cloth(C(.33, .006, .010)), suitb: () => cloth(C(.02, .021, .026)), team0: () => masked(cloth(C(1, 1, 1)), 'team0'), capacc: () => cloth(C(1, 1, 1)),
  bootm: () => std({ color: C(.02, .02, .022), roughness: .5 }), eyew: () => std({ color: C(.5, .48, .46), roughness: .15 }), hair2: () => std({ color: C(.012, .010, .009), roughness: .6, normalMap: fab }), skin: () => through(phy({ color: C(.27, .15, .092), roughness: .52, sheen: .3, sheenColor: C(.4, .12, .06) }), '1.,.32,.16', .9),
  conc: () => std({ color: C(.70, .69, .67), roughness: .82, ...cast5, normalScale: N2(1) }), apron: () => std({ color: C(.36, .36, .35), roughness: .42, ...cast5, normalScale: N2(.7) }), wall: () => std({ color: C(.40, .41, .42), roughness: .72, normalMap: con, normalScale: N2(.15) }), cream: () => std({ color: C(.45, .43, .39), roughness: .6 }), ceil: () => std({ color: C(.4, .4, .41), roughness: .7 }), stp: () => std({ color: C(.52, .51, .49), roughness: .9, ...cast3, normalScale: N2(.8) }),
  glass: () => phy({ color: C(.03, .045, .06), roughness: .06, metalness: .4, clearcoat: 1, envMapIntensity: 1.6 }), gfloor: () => phy({ color: C(.20, .205, .215), roughness: .16, clearcoat: .8, clearcoatRoughness: .08, normalMap: con, normalScale: N2(.05) }),
  led: () => emi(1, .86, .72, .62), slight: () => emi(1, .03, .02, 6), mon0: () => emi(.03, .12, .4, .6), mon1: () => emi(.02, .25, .12, .6), bar: () => emi(1, 1, 1, .7), scr0: () => emi(.1, .4, 1, 1.2),
  paintw: () => std({ color: C(.62, .62, .60), roughness: .5 }), painty: () => std({ color: C(.75, .42, .02), roughness: .5 }), panel: () => std({ color: C(.045, .048, .055), roughness: .35, metalness: .3 }), dash: () => emi(.05, .35, .9, 2), wire: () => std({ color: C(.3, .31, .32), roughness: .5, metalness: .7 }),
  yellow: () => std({ color: C(.85, .5, .02), roughness: .45 }), blue: () => std({ color: C(.02, .09, .35), roughness: .5 }), green: () => std({ color: C(.02, .28, .09), roughness: .6 }), tcol: () => std({ color: C(.012, .013, .017), roughness: .4, metalness: .2 }), vent: () => std({ color: C(.03, .032, .04), roughness: .5 }), sign: () => paint(C(.014, .11, .40)), ban: () => paint(RED),
  wred: () => paint(C(.5, .012, .014)), wwh: () => std({ color: C(.8, .81, .82), roughness: .4, emissive: C(1, .72, .42), emissiveIntensity: .22 }), gpod: () => paint(C(.5, .012, .014)),
  bark: () => std({ color: C(.06, .045, .03), roughness: .95 }), lcore: () => std({ color: C(.012, .024, .008), roughness: 1 }), leaf0: () => std({ color: C(.05, .085, .022), roughness: .8, side: 2 }), leaf2: () => std({ color: C(.035, .066, .024), roughness: .8, side: 2 }),
  clear: () => phy({ color: C(.75, .85, .9), roughness: .04, transparent: true, opacity: .20, side: 2, clearcoat: 1, envMapIntensity: 2.4, depthWrite: false }), water: () => phy({ color: C(.10, .42, .62), roughness: .03, transparent: true, opacity: .72, emissive: C(.04, .30, .5), emissiveIntensity: .5, clearcoat: 1, envMapIntensity: 2 }), wax: () => phy({ color: C(.82, .74, .60), roughness: .5, emissive: C(1, .45, .12), emissiveIntensity: .35, sheen: .6 }), leafp: () => std({ color: C(.05, .19, .05), roughness: .5, side: 2 }),
  name3d: () => paint(C(.95, .94, .92), { metalness: 0, roughness: .3, emissive: C(1, .93, .9), emissiveIntensity: .30 }), rl0: () => emi(.05, 1, .1, 4), rl1: () => emi(1, .05, .02, 4), rl2: () => emi(.1, .2, 1, 4),
};
const mc = {};
function mat(n) {
  if (n.startsWith('skin')) n = 'skin'; if (mc[n]) return mc[n]; let m;
  const gm = n.match(/^([ge])_([0-9a-f]{6})_([\d.]+)(?:_([\d.]+))?$/);
  if (gm) { const c = new THREE.Color('#' + gm[2]); m = gm[1] === 'e' ? std({ color: 0x080808, emissive: c, emissiveIntensity: +gm[3] * .8, roughness: .4 }) : phy({ color: c, roughness: +gm[3], metalness: +gm[4] || 0, clearcoat: +gm[3] < .4 && !+gm[4] ? .6 : 0, clearcoatRoughness: .12, normalMap: con, normalScale: N2(.22) }); if (gm[1] === 'g') worn(m, +gm[3] < .2 ? .22 : .55); m.name = n; m.vertexColors = true; return mc[n] = m; }
  const q = n.match(/^(fas|cab|lin)(\d+)$/);
  if (q) { const c = COL[+q[2]]; m = q[1] === 'lin' ? std({ color: c.clone().multiplyScalar(.5), roughness: .4 }) : paint(c.clone(), { metalness: .1 }); } else m = (MT[n] || (() => { console.warn('no material', n); return std({ color: 0x808080 }); }))();
  m.name = n; m.vertexColors = true; return mc[n] = m;
}
const RL = 1; // layer drawn in the planar reflection
function pack(name, { refl = false, cast = false, recv = true, map } = {}) {
  const g = new THREE.Group(); for (const e of W[name]) { const o = new THREE.Mesh(geo(e), map ? map(e.m) : mat(e.m)); o.castShadow = cast; o.receiveShadow = recv; if (refl) o.layers.enable(RL); g.add(o); } return g;
}
const GC = {};
function inst(name, mats, { refl = false, cast = false, colors, tint = [] } = {}) {
  const g = new THREE.Group(); for (const e of W[name]) { const o = new THREE.InstancedMesh(GC[e.k] ||= geo(e), mat(e.m), mats.length); mats.forEach((m, i) => { o.setMatrixAt(i, m); if (colors && tint.includes(e.m)) o.setColorAt(i, colors[i]); }); o.castShadow = cast; o.receiveShadow = true; if (refl) o.layers.enable(RL); g.add(o); } return g;
}
const heavy = [], sets = [];
const M4 = (x, y, z, ry = 0, s = 1) => new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), ry), new V3(s, s, s));
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * rnd();

/* ---------- image based lighting from a photographed sky ---------- */
const world = new THREE.Scene(), studio = new THREE.Scene(), ST0 = {};
const SUNG = { value: 1 }, FOG = C(.50, .60, .69); world.fog = new THREE.FogExp2(FOG, .00055);
const sun = new THREE.DirectionalLight(C(1, .90, .75), 4.9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -46, right: 46, top: 46, bottom: -46, near: 1, far: 240 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .04; sun.layers.enable(RL); world.add(sun, sun.target);
{ const pm = new THREE.PMREMGenerator(R);
  // studio light: soft boxes in a dark room
  const env = new THREE.Scene(), bx = (w, h, x, y, z, k, c = [1, 1, 1]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: C(c[0] * k, c[1] * k, c[2] * k), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
  env.add(new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.MeshBasicMaterial({ color: C(.16, .012, .014), side: 1 }))); bx(9, 1.6, 0, 9, 1, 11); bx(1.4, 8, 9, 3, -3, 12); bx(1.4, 8, -9, 3, -3, 10, [1, .85, .8]); bx(6, 2, 0, 3, 11, 1.6);
  ST0.man = pm.fromScene(env, .02).texture; { const e2 = new THREE.Scene(), b2 = (w, h, x, y, z, k, c = [1, 1, 1]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: C(c[0] * k, c[1] * k, c[2] * k), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e2.add(m); }; e2.add(new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.MeshBasicMaterial({ color: C(.05, .10, .20), side: 1 }))); b2(20, .9, 0, 9, 3.2, 26); b2(20, .9, 0, 9, -3.2, 20); b2(18, .7, 0, 3.0, 11, 9); b2(18, 1.6, 0, 3.6, -11, 7, [.8, .9, 1]); b2(1.1, 7, 12, 4, 4, 16); b2(1.1, 7, -12, 4, 3, 10, [1, .85, .7]); ST0.car = pm.fromScene(e2, .008).texture; }
  studio.environment = ST0.man; studio.environmentIntensity = 1;
}
/* ---------- wet road: roughness map decides where the planar reflection shows ---------- */
function wetMat(o = {}) {
  const m = std({ color: 0xffffff, roughness: 1, normalMap: tAN, normalScale: N2(.9), ...o.m });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uA: { value: tA }, uRe: U.refl, uRM: U.reflM, uWet: o.wet || U.wet, uTi: U.t });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying vec4 vR;uniform mat4 uRM;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;vR=uRM*vec4(vW,1.);vNormalMapUv=vW.xz*.42;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying vec4 vR;uniform sampler2D uA,uRe;uniform float uWet,uTi;float gW,gR;')
      .replace('#include <color_fragment>', `vec3 a1=texture2D(uA,vW.xz*.42).rgb,a2=texture2D(uA,vW.xz*.043+.31).rgb,a3=texture2D(uA,vW.zx*.0171).rgb;
        float tr=a1.r*.75+a2.r*.25;diffuseColor.rgb=vec3(.135,.137,.145)*pow(tr*1.55,1.7);
        gW=clamp(smoothstep(.40,.62,a2.b*.62+a3.b*.38)*uWet,0.,1.);diffuseColor.rgb*=mix(.92,.42,gW);${o.color || ''}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(clamp(a1.g*.95+.05,.3,1.)*mix(1.,.62,uWet*.6),.09,gW);gR=roughnessFactor;')
      .replace('#include <normal_fragment_maps>', 'vec3 n0=normal;\n#include <normal_fragment_maps>\nnormal=normalize(mix(normal,n0,gW*.94));')
      .replace('#include <opaque_fragment>', `{vec3 vd=normalize(cameraPosition-vW);float nv=max(vd.y,0.),fr=.03+.97*pow(1.-nv,5.);vec2 b=vR.xy/vR.w;float ds=clamp(12./max(length(cameraPosition-vW),2.),.12,1.);
        vec2 wob=(a1.rg-.5)*.012*ds;float r=mix(.030,.0035,gW)*ds+.0012;vec3 rc=vec3(0.);float ws=0.;for(int i=0;i<10;i++){float f=float(i)+fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.5);vec2 q=vec2(cos(f*2.4),sin(f*2.4)*2.6)*sqrt(f/10.)*r;rc+=min(texture2D(uRe,b+wob+q).rgb,vec3(14.));ws++;}rc/=ws;
        float k=clamp(fr*mix(.34*uWet,1.25,gW)+gW*.10,0.,1.);outgoingLight=mix(outgoingLight,rc,k);}\n#include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => 'wet' + (o.color || ''); return m;
}
// emissive screens: the texture is both the picture and the light
function screen(w, h, draw, k = 1.5) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return std({ color: 0x050507, roughness: .25, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: k }); }
const DF = "Onest,sans-serif", TF = "Onest,sans-serif";
function wrap(x, s, w) { const o = ['']; for (const a of s.split(' ')) { const l = o[o.length - 1]; if (x.measureText(l + ' ' + a).width > w && l) o.push(a); else o[o.length - 1] = (l + ' ' + a).trim(); } return o; }
const gLights = [];
const flat = (w, h, draw, k = .84) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(k, k, k), fog: false }); };
const caseM = std({ color: C(.012, .013, .016), roughness: .45, metalness: .3 });
/* ---------- the garages: one giant object each, a small crew building it ---------- */
const roomEnv = (() => { const e = new THREE.Scene(), bx = (w, h, x, y, z, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: C(k, k, k), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); }; e.add(new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.MeshBasicMaterial({ color: C(.42, .42, .44), side: 1 }))); bx(9, 5, 0, 9, 2, 5); bx(3, 9, -9, 4, 4, 7); bx(1.2, 8, 9, 3, 1, 6); bx(12, 5, -2, 5, 12, 2.6); return new THREE.PMREMGenerator(R).fromScene(e, .015).texture; })();
const BLOB = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), G = x.createRadialGradient(64, 64, 0, 64, 64, 64); [[0, 1], [.35, .8], [.6, .42], [.8, .13], [1, 0]].forEach(([k, a]) => G.addColorStop(k, `rgba(255,255,255,${a})`)); x.fillStyle = G; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
const RMC = {}; function matR(n, tint) { const key = n + (tint ? tint.getHexString() : ''); if (RMC[key]) return RMC[key]; const keep = mc[n]; delete mc[n]; const m = mat(n); if (keep) mc[n] = keep; else delete mc[n]; m.envMap = roomEnv; m.envMapIntensity = n === 'clear' ? 1.5 : .85; if (tint) m.color.copy(tint); return RMC[key] = m; }
function shade6(c) { const suit = c.clone().multiplyScalar(.62), h = {}; suit.getHSL(h); return suit.setHSL(h.h, Math.min(1, h.s * 1.15), h.l); }
function worker(k, tint, sc = .42) { const w = new THREE.Group(); for (const e of W['w_' + k]) { const o = new THREE.Mesh(GC[e.k] ||= geo(e), e.m === 'team0' || e.m === 'capacc' ? matR(e.m, tint) : matR(e.m)); o.castShadow = o.receiveShadow = true; w.add(o); } w.scale.setScalar(sc); w.userData.k = k; return w; }
function model(n) { const g = new THREE.Group(); for (const e of W[n]) { const o = new THREE.Mesh(GC[e.k] ||= geo(e), matR(e.m)); o.castShadow = o.receiveShadow = !/^e_|clear/.test(e.m); g.add(o); } return g; }
const crewMove = (w, t) => { const u = w.userData; if (u.k.startsWith('k_')) { const n = u.k; w.rotation.y = u.a + Math.sin(t * .7 + u.f) * (n === 'k_tab2' || n === 'k_desk' ? .05 : .018) + (n === 'k_gun' && Math.sin(t * .9) > .1 ? Math.sin(t * 46) * .004 : 0); w.rotation.x = Math.sin(t * 1.15 + u.f) * (n === 'k_lean' ? .022 : .008); return; } if (u.k === 'pol') { w.rotation.y = u.a + Math.sin(t * 5 + u.f) * .05; w.position.y = u.y + Math.sin(t * 2.3 + u.f) * .012; } else if (u.k === 'top') w.rotation.y = u.a + Math.sin(t * 1.3 + u.f) * .35; else if (u.k === 'reach') w.rotation.y = u.a + Math.sin(t * 1.1 + u.f) * .10; else w.rotation.y = u.a + Math.sin(t * .6 + u.f) * .12; };
const CUT = { certs: .4 }, clock = () => st === 'certs' ? certT : st === 'podium' ? finT : st === 'end' ? endT : -1, inside = () => PAV[st] && clock() >= CUT[st] ? st : '';
let wasIn = ''; const roomNow = () => st === 'parked' || st === 'parking' || st === 'leaving' ? ROOMS[G] : st === 'end' ? CONTACT : PAV[st] || null;
const cw = new V3(); function mediaTick() { // the crew keep working
  const r = roomNow(); if (!r) return; const t = U.t.value, q = r.sc || 1; if (r.tick) r.tick(t);
  r.crew.forEach(w => { crewMove(w, t); if (w.userData.k === 'pol' && !dry && Math.random() < .25) { cw.set(0, 1.26, .95); w.localToWorld(cw); dust.emit(cw.x, cw.y, cw.z, rr(-.35, .35), rr(-.05, .5), rr(-.35, .35), rr(.5, 1.1), rr(.008, .02) * q); } });
}
/* ---------- the car ---------- */
/* ---------- the car's newer parts: wings, mirrors, wheels and dash ---------- */
function canvasTex(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function foilG(path, chord, th, cam, pitch) { const n = 12, pr = [], P = [], X = [], tk = u => 5 * th * (.2969 * Math.sqrt(u) - .126 * u - .3516 * u * u + .2843 * u ** 3 - .1036 * u ** 4); for (let i = 0; i <= n; i++) { const u = (1 - Math.cos(Math.PI * i / n)) / 2; pr.push([u, -cam * 4 * u * (1 - u) + tk(u)]); } for (let i = n - 1; i > 0; i--) { const u = (1 - Math.cos(Math.PI * i / n)) / 2; pr.push([u, -cam * 4 * u * (1 - u) - tk(u)]); } const k = pr.length;
  path.forEach(([x, z, y], s) => { const c = Array.isArray(chord) ? chord[s] : chord, a = Array.isArray(pitch) ? pitch[s] : pitch; for (const [u, w] of pr) P.push(x - c * (u * Math.cos(a) - w * Math.sin(a)), y + c * (u * Math.sin(a) + w * Math.cos(a)), z); }); for (let s = 0; s < path.length - 1; s++) for (let i = 0; i < k; i++) { const j = (i + 1) % k, a = s * k; X.push(a + i, a + k + j, a + j, a + i, a + k + i, a + k + j); } for (const s of [0, path.length - 1]) for (let i = 1; i < k - 1; i++) X.push(s * k, s * k + i, s * k + i + 1);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(P.flatMap((v, i) => i % 3 === 1 ? [] : [v * 3]), 2)); g.setIndex(X); g.computeVertexNormals(); return g; }
const plateG = (pts, th) => { const q = new THREE.SplineCurve(pts.map(p => new THREE.Vector2(...p)).concat([new THREE.Vector2(...pts[0])])), sh = new THREE.Shape(q.getPoints(pts.length * 5)); return new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: true, bevelThickness: .003, bevelSize: .003, bevelSegments: 2 }).translate(0, 0, -th / 2); };
let KIT = null; const kit = () => KIT ||= (() => { const two = m => { m.side = 2; return m; }, red = two(paint(RED)), blk = two(phy({ color: C(.016, .016, .019), roughness: .34, clearcoat: .8, clearcoatRoughness: .12 })), wh = paint(C(.80, .79, .77), { metalness: 0 }), glass = std({ map: canvasTex(128, 48, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6fa3d8'); g.addColorStop(.42, '#b9d3e6'); g.addColorStop(.46, '#4d5a38'); g.addColorStop(.58, '#6d7340'); g.addColorStop(.62, '#6a645d'); g.addColorStop(1, '#4b4743'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.75)'; x.beginPath(); x.moveTo(70, 28); x.lineTo(118, 48); x.lineTo(112, 48); x.fill(); }), roughness: .12 }), L = [], add = (g, m) => L.push([g, m]);
  const ys = [0, .14, .3, .5, .7, .84, .93], sy = (f, s) => ys.map((y, i) => f(y * s, y, i));
  for (const s of [1, -1]) { add(foilG(sy((z, y) => [2.87 - .20 * y, z, .10 + .035 * ease(y, .05, .3) * (1 - y)], s), [.27, .27, .26, .25, .24, .22, .20], .07, .07, .05), blk); add(foilG(ys.slice(1).map(y => [2.64 - .18 * y, y * s, .142 + .035 * (1 - y)]), [.17, .18, .18, .17, .15, .13], .06, .09, [.24, .28, .29, .26, .20, .16]), red); add(foilG(ys.slice(1).map(y => [2.485 - .165 * y, y * s, .19 + .042 * (1 - y)]), [.14, .15, .15, .14, .12, .10], .06, .09, [.40, .46, .47, .42, .33, .26]), red); add(foilG(ys.slice(1).map(y => [2.36 - .15 * y, y * s, .245 + .05 * (1 - y)]), [.10, .115, .115, .105, .09, .08], .06, .09, [.52, .60, .62, .56, .44, .34]), wh);
    add(plateG([[2.74, .055], [2.70, .15], [2.50, .24], [2.24, .305], [2.10, .30], [2.10, .16], [2.14, .055], [2.45, .045]], .010).translate(0, 0, s * .945), blk); add(new THREE.BoxGeometry(.56, .010, .10).translate(2.40, .052, s * .90), blk); add(plateG([[2.62, .10], [2.52, .19], [2.30, .262], [2.26, .235], [2.46, .13]], .004).translate(0, 0, s * .953), red);
    add(plateG([[-2.12, .94], [-2.45, .985], [-2.70, .985], [-2.745, .92], [-2.735, .70], [-2.62, .56], [-2.52, .40], [-2.40, .30], [-2.26, .31], [-2.20, .50], [-2.13, .72]], .012).translate(0, 0, s * .52), blk); add(plateG([[-2.17, .925], [-2.45, .965], [-2.68, .962], [-2.71, .90], [-2.70, .74], [-2.44, .72], [-2.18, .77]], .004).translate(0, 0, s * .530), red); add(plateG([[-2.16, .36], [-2.24, .34], [-2.36, .62], [-2.40, .86], [-2.30, .86], [-2.24, .62]], .012).translate(0, 0, s * .075), blk);
    // mirrors: a wide, flat housing on two thin arms, with glass that catches the sky and the road
    const mx = .66, my = .80, mz = s * .60; add(new RoundedBoxGeometry(.085, .088, .235, 4, .03).translate(mx + .012, my, mz), red); add(new THREE.PlaneGeometry(.205, .066).rotateY(-Math.PI / 2).translate(mx - .0335, my, mz), glass); const tube = (a, b, r) => new THREE.TubeGeometry(new THREE.LineCurve3(new V3(...a), new V3(...b)), 1, r, 8); add(tube([.68, .775, s * .55], [.72, .655, s * .29], .008), blk); add(tube([.66, .765, s * .62], [.34, .665, s * .545], .007), blk); }
  const Y = [-.515, -.36, -.18, 0, .18, .36, .515]; add(foilG(Y.map(y => [-2.17, y, .855 - .035 * (1 - Math.abs(y) / .515) ]), .36, .075, .10, .12), blk); add(foilG(Y.map(y => [-2.47, y, .915]), .25, .06, .10, .56), red); add(foilG(Y.map(y => [-2.30, y * .98, .43]), .20, .07, .12, .34), blk);
  { const sh = new THREE.Shape(), e = [[1.05, .2], [.75, .46], [.45, .7], [-.6, .76], [-1.2, .73], [-1.32, .5], [-2.05, .42]]; e.forEach(([a, b], i) => i ? sh.lineTo(a, b) : sh.moveTo(a, b)); [...e].reverse().forEach(([a, b]) => sh.lineTo(a, -b)); add(new THREE.ExtrudeGeometry(sh, { depth: .022, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, .048, 0), std({ color: C(.022, .022, .025), roughness: .6 })); }
  const by = new Map(); for (const [g, m] of L) (by.get(m) || by.set(m, []).get(m)).push(g.index ? g.toNonIndexed() : g); const out = [...by].map(([m, G]) => { const o = new THREE.BufferGeometry(); for (const [n, z] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = new Float32Array(G.reduce((t, g) => t + g.attributes.position.count * z, 0)); let i = 0; for (const g of G) { a.set(g.attributes[n].array, i); i += g.attributes.position.count * z; } o.setAttribute(n, new THREE.BufferAttribute(a, z)); } return [o, m]; }); return { L: out }; })();
function carKit(root) { // take the old wings and mirrors off the model once, then add the new parts
  root.traverse(o => { if (!o.isMesh || !/^(red|white|carbon)$/.test(o.material.name) || o.geometry.userData.cut || !o.geometry.index) return; const n = o.material.name, p = o.geometry.attributes.position, ix = o.geometry.index, out = [], hit = v => { const x = p.getX(v), y = p.getY(v), z = Math.abs(p.getZ(v)); return n === 'carbon' && x > -1 && x < .98 && z < .345 && y > (x > .56 ? .60 : .70) || x > 2.02 || x < -2.14 && (y > .36 || n === 'red' && z > .3) || n === 'carbon' && y < .10 && y > .03 || n === 'red' && x > .57 && x < .75 && y > .68 && y < .83 && z > .43 && z < .65 || n === 'carbon' && x > .57 && x < .67 && y > .60 && y < .72 && z > .30 && z < .49; }; for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i), b = ix.getX(i + 1), c = ix.getX(i + 2); if (!(hit(a) && hit(b) && hit(c))) out.push(a, b, c); } o.geometry.setIndex(out); o.geometry.userData.cut = 1; });
  for (const [g, m] of kit().L) { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.layers.enable(RL); root.add(o); } bodywork(root); return root; }
const TY = {}; function tyreF1(n) { // smooth slick with a red compound ring, and a covered rim
  const q = TY[n] ||= (() => { const w = n === 'wf' ? .305 : .39, r = n === 'wf' ? .352 : .36, h = w / 2, v = (a, b) => new THREE.Vector2(a, b), ri = .238, L = [], turn = g => g.rotateX(Math.PI / 2);
    L.push([turn(new THREE.LatheGeometry([v(r * .925, -h - .004), v(r * .955, -h + .004), v(r * .982, -h + .020), v(r * .996, -h + .046), v(r * 1.0, -h + .085), v(r * 1.003, 0), v(r * 1.0, h - .085), v(r * .996, h - .046), v(r * .982, h - .020), v(r * .955, h - .004), v(r * .925, h + .004)], 72)), 'tread']);
    for (const s of [1, -1]) { const g = turn(new THREE.LatheGeometry([v(r * .925, s * (h + .004)), v(r * .86, s * (h + .012)), v(r * .77, s * (h + .010)), v(ri + .008, s * (h - .004)), v(ri, s * (h - .016))], 72)), u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) { const R0 = Math.hypot(p.getX(i), p.getY(i)); u.setXY(i, u.getX(i) * (s > 0 ? -1 : 1), clamp((R0 - ri) / (r * .925 - ri))); } L.push([g, 'side']); }
    { const g = new THREE.CircleGeometry(ri + .002, 64), p = g.attributes.position; g.translate(0, 0, h - .012); const g2 = g.clone(); g2.rotateY(Math.PI); L.push([g, 'back'], [g2, 'cover']); } L.push([turn(new THREE.TorusGeometry(ri - .004, .007, 8, 72).rotateX(Math.PI / 2)).translate(0, 0, .010 - h), 'lip'], [new THREE.CylinderGeometry(.030, .036, .034, 6).rotateX(Math.PI / 2).translate(0, 0, -h - .002), 'nut']); return L; })();
  const M = TY.m ||= (() => { const side = canvasTex(2048, 128, (x, W, H) => { x.fillStyle = '#141416'; x.fillRect(0, 0, W, H); for (let k = 0; k < 9; k++) { x.fillStyle = `rgba(255,255,255,${.012 + .02 * (k % 2)})`; x.fillRect(0, k * 14, W, 5); } for (let k = 0; k < 4; k++) { const a = k * 512; x.fillStyle = '#d3131b'; x.fillRect(a + 214, 48, 268, 13); x.font = `800 60px ${DF}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#e8e4dd'; x.fillText('JUSTIN', a + 104, 57); } }); side.wrapS = THREE.RepeatWrapping;
      const cover = canvasTex(512, 512, x => { x.fillStyle = '#111114'; x.fillRect(0, 0, 512, 512); x.translate(256, 256); for (let k = 0; k < 14; k++) { x.save(); x.rotate(k / 14 * 6.2832); const g = x.createLinearGradient(-22, 0, 26, 0); g.addColorStop(0, '#0a0a0c'); g.addColorStop(.5, '#2b2c31'); g.addColorStop(.55, '#17181b'); g.addColorStop(1, '#0c0c0e'); x.fillStyle = g; x.beginPath(); x.moveTo(-14, -78); x.quadraticCurveTo(18, -150, -26, -232); x.lineTo(42, -232); x.quadraticCurveTo(52, -150, 20, -78); x.fill(); x.restore(); } x.strokeStyle = '#b3121a'; x.lineWidth = 7; x.beginPath(); x.arc(0, 0, 240, 0, 7); x.stroke(); x.fillStyle = '#0d0d10'; x.beginPath(); x.arc(0, 0, 74, 0, 7); x.fill(); x.strokeStyle = '#4a4b52'; x.lineWidth = 3; x.stroke(); });
      return { tread: std({ color: C(.026, .025, .025), roughness: .82, normalMap: con, normalScale: N2(.12) }), side: std({ map: side, roughness: .72, side: 2 }), cover: phy({ map: cover, roughness: .38, clearcoat: .5, clearcoatRoughness: .25 }), back: std({ color: C(.012, .012, .014), roughness: .7 }), lip: std({ color: C(.05, .05, .055), roughness: .3, metalness: .8 }), nut: std({ color: C(.55, .03, .03), roughness: .35, metalness: .6 }) }; })();
  const g = new THREE.Group(); for (const [ge, m] of q) { const o = new THREE.Mesh(ge, M[m]); o.castShadow = m !== 'nut' && m !== 'lip'; o.receiveShadow = true; o.layers.enable(RL); g.add(o); } return g; }
/* ---------- the onboard view: what the camera above the driver sees during the lap ---------- */
function mergeM(L) { const by = new Map(), out = []; for (const [g, m] of L) (by.get(m) || by.set(m, []).get(m)).push(g.index ? g.toNonIndexed() : g); for (const [m, G] of by) { const o = new THREE.BufferGeometry(); for (const [n, z] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = new Float32Array(G.reduce((t, g) => t + g.attributes.position.count * z, 0)); let i = 0; for (const g of G) { if (g.attributes[n]) a.set(g.attributes[n].array, i); i += g.attributes.position.count * z; } o.setAttribute(n, new THREE.BufferAttribute(a, z)); } const e = new THREE.Mesh(o, m); e.castShadow = e.receiveShadow = true; out.push(e); } return out; }
const TUBH = [[-.9, [.68, .68, .68, .68, .64, .60]], [-.4, [.70, .70, .70, .69, .64, .575]], [-.1, [.69, .69, .69, .68, .645, .60]], [.2, [.68, .68, .68, .67, .635, .57]], [.4, [.68, .68, .68, .67, .60, .52]], [.6, [.675, .675, .665, .65, .52, .42]], [.8, [.655, .655, .65, .625, .47, .38]], [1, [.63, .625, .62, .585, .43, .3]], [1.2, [.60, .595, .59, .535, .38, .2]], [1.4, [.57, .565, .56, .48, .3, .1]], [1.6, [.535, .53, .52, .42, .2, .1]], [1.8, [.495, .49, .47, .36, .1, .1]], [2, [.45, .445, .42, .3, .1, .1]]], TUBZ = [0, .05, .1, .2, .3, .345];
const tubH = (x, z) => { z = Math.abs(z); let i = 0; while (i < TUBH.length - 2 && TUBH[i + 1][0] < x) i++; const row = r => { let k = 0; while (k < TUBZ.length - 2 && TUBZ[k + 1] < z) k++; return lerp(r[k], r[k + 1], clamp((z - TUBZ[k]) / (TUBZ[k + 1] - TUBZ[k]))); }; return lerp(row(TUBH[i][1]), row(TUBH[i + 1][1]), clamp((x - TUBH[i][0]) / (TUBH[i + 1][0] - TUBH[i][0]))); };
const gridG = (nu, nv, f) => { const P = [], U = [], X = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { P.push(...f(i / nu, j / nv)); U.push(i / nu, j / nv); if (i < nu && j < nv) { const a = i * (nv + 1) + j; X.push(a, a + 1, a + nv + 1, a + 1, a + nv + 2, a + nv + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(X); g.computeVertexNormals(); return g; };
let BW = null; const bodyParts = () => BW ||= (() => {
  const v3 = (...a) => new V3(...a), side2 = m => { m.side = 2; return m; }, blk = side2(phy({ color: C(.016, .016, .019), roughness: .38, clearcoat: .7, clearcoatRoughness: .15 })), rub = side2(std({ color: C(.014, .014, .016), roughness: .78 })), wht = side2(paint(C(.80, .79, .77), { metalness: 0 })), red = side2(paint(RED)), cloth2 = c => side2(std({ color: c, roughness: .86, normalMap: con, normalScale: N2(.18) })), suit = cloth2(C(.42, .010, .014)), glove = cloth2(C(.50, .012, .016)), gw = cloth2(C(.72, .71, .69)), palm = cloth2(C(.022, .022, .026));
  const tube = (pts, r, n = 16, k = 10) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => v3(...p))), n, r, k), ball = (x, y, z, r) => new THREE.SphereGeometry(r, 16, 12).translate(x, y, z), F = [];
  const L2 = [];
  // the cockpit surround: a white shell that rises from the bodywork to the edge of the opening
  const inn = new THREE.CatmullRomCurve3([[-.95, .190], [-.6, .190], [-.3, .192], [-.05, .195], [.2, .198], [.43, .188], [.565, .128], [.625, 0], [.565, -.128], [.43, -.188], [.2, -.198], [-.05, -.195], [-.3, -.192], [-.6, -.190], [-.95, -.190]].map(p => v3(p[0], 0, p[1]))), ouT = new THREE.CatmullRomCurve3([[-.95, .352], [-.6, .362], [-.3, .366], [.1, .358], [.38, .316], [.66, .264], [.95, .226], [1.35, .165], [1.80, .092], [2.02, 0], [1.80, -.092], [1.35, -.165], [.95, -.226], [.66, -.264], [.38, -.316], [.1, -.358], [-.3, -.366], [-.6, -.362], [-.95, -.352]].map(p => v3(p[0], 0, p[1])));
  const rimY = x => .738 + .010 * ease(x, .1, .55) - .01 * ease(-x, .2, .8), shell = canvasTex(4096, 256, (x, W, H) => { x.fillStyle = '#e9e6e1'; x.fillRect(0, 0, W, H); const L = (t, w, c) => { x.fillStyle = c; x.fillRect(0, H * (1 - t) - w / 2, W, w); }; L(.71, 4, '#a30f1c'); L(.755, 7, '#a30f1c'); x.fillStyle = '#a80f1a'; x.fillRect(0, 0, W, H * .165); });
  shell.wrapS = THREE.ClampToEdgeWrapping; const a = v3(), b = v3(), mShell = side2(phy({ map: shell, roughness: .42, clearcoat: .5, clearcoatRoughness: .42 }));
  const topY = (x, z) => lerp(lerp(.712, .700, clamp((x - .2) / .5)), tubH(x, 0) + .018, ease(x, .62, 1.25)) - .55 * z * z * ease(x, .3, 1) - .03 * ease(Math.abs(z), .24, .36) * (1 - ease(x, .3, .7));
  const skin = (x, z, rx, d) => lerp(topY(x, z), rimY(rx), 1 - ease(d, 0, .11)) + .006 * Math.sin(Math.PI * clamp(d / .06));
  F.push([gridG(180, 26, (u, t) => { inn.getPoint(u, a); ouT.getPoint(u, b); const q = clamp(t / .84), w = clamp((t - .84) / .16), x = lerp(a.x, b.x, q), z = lerp(a.z, b.z, q), r = .016, y = skin(x, z, a.x, Math.hypot(x - a.x, z - a.z)); return [x, y - r * (1 - Math.cos(Math.min(w * 6, 1.5708))) - .17 * clamp((w - .26) / .74), z + Math.sign(z) * r * Math.sin(Math.min(w * 6, 1.5708))]; }), mShell]);
  F.push([new THREE.TubeGeometry(new THREE.CatmullRomCurve3(inn.getPoints(80).map(p => v3(p.x, rimY(p.x) - .002, p.z))), 160, .009, 8), rub]);
  F.push([gridG(100, 4, (u, t) => { inn.getPoint(u, a); return [a.x - .03 * t * (a.x > .4), rimY(a.x) - .24 * t, a.z * (1 + .10 * t)]; }), rub]);
  const label = (txt, x0, z0, len, h, ang, col, s) => { const m = side2(new THREE.MeshStandardMaterial({ map: canvasTex(1024, 192, (x, W, H) => { x.clearRect(0, 0, W, H); x.fillStyle = col; x.font = `800 150px ${DF}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, W / 2, H / 2 + 6, W * .96); }), transparent: true, roughness: .4, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })), c = Math.cos(ang), q = Math.sin(ang); const o = new THREE.Mesh(gridG(24, 8, (u, t) => { const p = (u - .5) * len, w = (t - .5) * h, x = x0 + p * q + w * c, z = z0 + p * c - w * q; let k = 0; { let bd = 9; for (const i of SM) { const d = (i.x - x) ** 2 + (i.z - z) ** 2; if (d < bd) { bd = d; k = i.x; } } bd = Math.sqrt(bd); return [x, skin(x, z, k, bd) + .004, z]; } }), m); o.receiveShadow = true; L2.push(o); };
  const SM = inn.getPoints(240); label('JUSTIN', .90, 0, .34, .115, 0, '#a30f1c');
  // red shoulders: the wide bodywork that starts beside the mirrors and runs back over the sides
  for (const s of [1, -1]) { const zs = [.25, .30, .40, .50, .58, .65, .70, .735, .755], xf = [.80, .795, .755, .69, .615, .52, .41, .28, .12], yt = [.684, .684, .682, .676, .668, .655, .634, .600, .555], at = (T, z) => { let k = 0; while (k < zs.length - 2 && zs[k + 1] < z) k++; return lerp(T[k], T[k + 1], clamp((z - zs[k]) / (zs[k + 1] - zs[k]))); }, SR = side2(paint(C(.36, .004, .008), { clearcoat: .45, clearcoatRoughness: .4, roughness: .5, metalness: .1, envMapIntensity: .55 }));
    F.push([gridG(54, 26, (u, t) => { const z = lerp(.25, .755, 1 - (1 - t) ** 1.35), X = at(xf, z), Y = at(yt, z), th = .028, back = -.80; if (u < .7) { const q = u / .7, x = lerp(back, X - th, 1 - (1 - q) ** 1.5); return [x, Y - .05 * (1 - ease(x, back, -.25)) - .012 * ease(x, X - .30, X), s * z]; } if (u < .86) { const f = (u - .7) / .16 * Math.PI; return [X - th + th * Math.sin(f), Y - .012 - th + th * Math.cos(f), s * z]; } return [lerp(X - th, X - .34, (u - .86) / .14), Y - .012 - 2 * th - .03 * (u - .86) / .14, s * z]; }), SR]); }
  // the halo: thick black carbon with a white band at the front
  const hal = new THREE.CatmullRomCurve3([[-1.0, .60, -.264], [-.7, .700, -.268], [-.5, .775, -.272], [-.3, .866, -.272], [-.1, .926, -.264], [.1, .953, -.238], [.3, .966, -.166], [.43, .968, -.098], [.485, .966, 0], [.43, .968, .098], [.3, .966, .166], [.1, .953, .238], [-.1, .926, .264], [-.3, .866, .272], [-.5, .775, .272], [-.7, .700, .268], [-1.0, .60, .264]].map(p => v3(...p)));
  const Hn = 200, Pp = [], hx = canvasTex(4096, 256, (x, W, H) => { x.fillStyle = '#0d0d10'; x.fillRect(0, 0, W, H); for (let i = 0; i < W; i += 8) for (let j = 0; j < H; j += 8) { x.fillStyle = (i + j) / 8 % 4 < 2 ? 'rgba(255,255,255,.045)' : 'rgba(0,0,0,.25)'; x.fillRect(i, j, 8, 8); } x.fillStyle = '#eceae5'; x.beginPath(); x.moveTo(W * .468, 0); x.lineTo(W * .532, 0); x.lineTo(W * .532, H); x.lineTo(W * .468, H); x.fill(); const T = (s, u, w, c, sz) => { x.save(); x.translate(W * u, H * (1 - w)); x.scale(1.75, -1); x.fillStyle = c; x.font = `800 ${sz}px ${DF}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 0, 0); x.restore(); }; T('JS', .5, .37, '#b00f1b', 44); T('JUSTIN', .325, .31, '#e9e7e2', 38); T('SHARON', .675, .31, '#e9e7e2', 38); });
  for (let i = 0; i <= Hn; i++) Pp.push(hal.getPointAt(i / Hn)); const tg = v3(), sd = v3(), up = v3();
  F.push([gridG(Hn, 20, (u, t) => { const i = Math.round(u * Hn), p = Pp[i]; hal.getTangentAt(clamp(u, .001, .999), tg); sd.set(0, 1, 0).cross(tg).normalize(); up.copy(tg).cross(sd); const th = t * Math.PI * 2, c = Math.cos(th), s = Math.sin(th), q = .80, w = .034 * Math.sign(c) * Math.abs(c) ** q, h = .031 * Math.sign(s) * Math.abs(s) ** q; return [p.x + sd.x * w + up.x * h, p.y + sd.y * w + up.y * h, p.z + sd.z * w + up.z * h]; }), side2(phy({ map: hx, roughness: .36, clearcoat: .8, clearcoatRoughness: .12 }))]);
  F.push([tube([[.47, .935, 0], [.60, .87, 0], [.73, .76, 0], [.84, .65, 0]], .017), blk], [new RoundedBoxGeometry(.04, .034, .05, 3, .012).translate(.445, .905, 0), blk]);
  // two little masts on the nose, and the red arms that hold the mirrors
  F.push([tube([[1.62, .50, -.018], [1.63, .70, -.018]], .0032, 2, 6), blk], [tube([[1.72, .50, .016], [1.72, .72, .016]], .0032, 2, 6), blk]);
  for (const s of [1, -1]) F.push([foilG([[.80, s * .245, .700], [.765, s * .37, .748], [.725, s * .52, .778]], [.16, .125, .085], .12, .03, .05), side2(std({ color: C(.36, .006, .010), roughness: .55 }))]);
  return { G: mergeM(F), L2 };
})();
function bodywork(root) { const { G, L2 } = bodyParts(); for (const m of [...G, ...L2]) { const o = new THREE.Mesh(m.geometry, m.material); o.castShadow = m.castShadow; o.receiveShadow = true; o.layers.enable(RL); root.add(o); } }
function makeOnboard(body, parts) {
  const root = new THREE.Group(); body.add(root); root.visible = false;
  const v3 = (...a) => new V3(...a), side2 = m => { m.side = 2; return m; }, blk = side2(phy({ color: C(.016, .016, .019), roughness: .38, clearcoat: .7, clearcoatRoughness: .15 })), rub = side2(std({ color: C(.014, .014, .016), roughness: .78 })), wht = side2(paint(C(.80, .79, .77), { metalness: 0 })), red = side2(paint(RED)), cloth2 = c => side2(std({ color: c, roughness: .86, normalMap: con, normalScale: N2(.18) })), suit = cloth2(C(.42, .010, .014)), glove = cloth2(C(.50, .012, .016)), gw = cloth2(C(.72, .71, .69)), palm = cloth2(C(.022, .022, .026));
  const tube = (pts, r, n = 16, k = 10) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => v3(...p))), n, r, k), ball = (x, y, z, r) => new THREE.SphereGeometry(r, 16, 12).translate(x, y, z), F = [];
  { const M = [[new RoundedBoxGeometry(.05, .20, .34, 3, .02).translate(.60, .60, 0), rub], [new THREE.CylinderGeometry(.022, .030, .15, 14).rotateZ(Math.PI / 2 - .35).translate(.52, .69, 0), blk]]; mergeM(M).forEach(o => root.add(o)); }
  // the steering wheel: grips, buttons, dials and a live screen
  const tilt = new THREE.Group(), wheel = new THREE.Group(); tilt.position.set(.435, .728, 0); tilt.rotation.z = -.42; wheel.scale.setScalar(.92); tilt.add(wheel); root.add(tilt); const W = [];
  { const s = new THREE.Shape(), q = [[-.118, .062], [-.075, .078], [.075, .078], [.118, .062], [.128, .02], [.108, -.03], [.075, -.075], [.03, -.086], [-.03, -.086], [-.075, -.075], [-.108, -.03], [-.128, .02]]; new THREE.CatmullRomCurve3(q.map(p => v3(p[0], p[1], 0)), true, 'catmullrom', .35).getPoints(72).forEach((p, i) => i ? s.lineTo(p.x, p.y) : s.moveTo(p.x, p.y)); W.push([new THREE.ExtrudeGeometry(s, { depth: .018, bevelEnabled: true, bevelThickness: .005, bevelSize: .005, bevelSegments: 3 }).rotateY(-Math.PI / 2).translate(.018, 0, 0), blk]); }
  for (const s of [1, -1]) { W.push([tube([[.004, .062, s * .118], [-.004, .045, s * .136], [-.006, 0, s * .140], [-.002, -.045, s * .128], [.004, -.066, s * .104]], .0165, 24, 12), rub]); W.push([foilG([[.055, s * .055, .0], [.055, s * .11, .012]], .045, .1, .02, .2), blk]); }
  const btn = (z, y, r, m, h = .010) => W.push([new THREE.CylinderGeometry(r, r * 1.08, h, 18).rotateZ(Math.PI / 2).translate(-.010, y, z), m]), col = (r, g, b) => std({ color: C(r, g, b), roughness: .45 }), CB = { g: col(.03, .42, .10), r: col(.55, .02, .02), b: col(.03, .13, .55), y: col(.62, .42, .02), w: col(.62, .62, .60), o: col(.62, .18, .02) }, met = std({ color: C(.30, .30, .32), roughness: .35, metalness: .8 });
  [[.080, .055, 'g'], [.097, .038, 'w'], [.080, .026, 'b'], [.098, .012, 'r'], [.080, -.003, 'y'], [-.080, .055, 'r'], [-.097, .038, 'w'], [-.080, .026, 'y'], [-.098, .012, 'g'], [-.080, -.003, 'o'], [.062, -.058, 'w'], [-.062, -.058, 'b']].forEach(([z, y, c]) => { btn(z, y, .0088, met, .006); btn(z, y, .0066, CB[c]); });
  [[-.042, -.034], [0, -.048], [.042, -.034]].forEach(([z, y], i) => { btn(z, y, .0165, met, .008); btn(z, y, .0135, [CB.r, blk, CB.y][i], .020); W.push([new THREE.BoxGeometry(.003, .014, .003).translate(-.0215, y + .004, z), CB.w]); });
  mergeM(W).forEach(o => wheel.add(o));
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 300; const x = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; const scr = new THREE.Mesh(new THREE.PlaneGeometry(.122, .0715), std({ color: 0, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: 1.5, roughness: .25 })); scr.rotation.y = -Math.PI / 2; scr.position.set(-.0062, .0335, 0); wheel.add(scr);
  let key = '', last = -1; const draw = (sp, lap, msg) => { const n = performance.now(), k = msg ? msg.join() : sp + '|' + Math.round(lap * 100); if (k === key || !TEST && n - last < 80) return; key = k; last = n; if (msg) { x.fillStyle = '#081a3a'; x.fillRect(0, 0, 512, 300); for (let i = 0; i < 15; i++) { x.fillStyle = msg[0] === 'Go' ? '#2fe070' : i < 5 ? '#2fe070' : i < 10 ? '#ff3b30' : '#5a7dff'; x.beginPath(); x.arc(256 + (i - 7) * 32, 26, 11, 0, 7); x.fill(); } x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.font = `800 112px ${DF}`; x.fillText(msg[0], 196, 118); x.font = `600 40px ${TF}`; x.fillText(msg[1], 178, 200); tx.needsUpdate = true; return; } const G = sp < 4 ? 0 : clamp(1 + Math.floor(sp / 40), 1, 8), rv = G ? clamp((sp - (G - 1) * 40) / 46 + .12) : 0; x.fillStyle = '#05060a'; x.fillRect(0, 0, 512, 300); for (let i = 0; i < 15; i++) { x.fillStyle = i / 15 < rv ? i < 5 ? '#2fe070' : i < 10 ? '#ff3b30' : '#5a7dff' : '#1a1c23'; x.beginPath(); x.arc(256 + (i - 7) * 32, 26, 11, 0, 7); x.fill(); } x.fillStyle = '#10131b'; x.fillRect(12, 56, 150, 232); x.fillRect(350, 56, 150, 232); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.font = `800 190px ${DF}`; x.fillText(G || 'N', 256, 180); x.font = `700 62px ${DF}`; x.fillText(sp, 87, 140); x.fillText(Math.round(lap * 100) + '%', 425, 140); x.fillStyle = '#9aa3b5'; x.font = `500 30px ${TF}`; x.fillText('km/h', 87, 196); x.fillText('lap', 425, 196); x.fillStyle = '#ff3b56'; x.fillRect(24, 244, 126 * clamp(sp / 340), 16); x.fillStyle = '#35a4ff'; x.fillRect(362, 244, 126 * clamp(lap), 16); tx.needsUpdate = true; };
  // the gloved arms, sculpted in Blender: one piece from fingertips to shoulder, bent at the wrist and elbow
  const RW = v3(-.066, -.030, .158), RD = v3(-.5, -.84, .2).normalize(), LA = .31, badge = canvasTex(128, 128, x => { x.fillStyle = '#efece6'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#a30f1c'; x.font = `800 66px ${DF}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('JS', 64, 69); });
  const sleeveM = cloth(C(1, 1, 1), { sheen: .25, normalScale: N2(.35) }); sleeveM.onBeforeCompile = q => { q.uniforms.bdg = { value: badge }; q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 inf;attribute vec2 dec;varying vec3 vI;varying vec2 vD;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvI=inf;vD=dec;'); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vI;varying vec2 vD;uniform sampler2D bdg;').replace('#include <map_fragment>', `float s=vI.x,w=fwidth(s)*.7+.0002;vec3 k=mix(vec3(.47,.010,.014),vec3(.35,.007,.011),smoothstep(-w,w,s-.1478));k=mix(k,vec3(.70,.69,.66),smoothstep(-w,w,s-.051)*(1.-smoothstep(-w,w,s-.073)));k*=1.-.55*smoothstep(.0016,.0004,abs(s-.1478));k=mix(k,vec3(.022),smoothstep(.35,.65,vI.y));vec2 b=(vD-vec2(0.,.106))/.0165;vec3 bc=texture2D(bdg,vec2(-b.x,-b.y)*.5+.5).rgb;if(vD.x>-.5&&dot(b,b)<1.)k=bc;diffuseColor.rgb=k*mix(.35,1.,pow(vI.z,1.4));`); };
  const N0 = v3(-.72, .62, .32); N0.addScaledVector(RD, -N0.dot(RD)).normalize(); const N1 = v3().crossVectors(RD, N0);
  const arms = [-1, 1].map(s => { const D = new DataView(ARM), n = D.getUint32(0, true), m = D.getUint32(4, true); let o = 8; const P0 = new Uint16Array(ARM.slice(o, o += n * 6)), I0 = new Uint16Array(ARM.slice(o, o += m * 2)), N = new Int8Array(ARM.slice(o, o += n * 3)), ao = new Uint8Array(ARM.slice(o, o += n)), pm = new Uint8Array(ARM.slice(o, o += n)), ss = new Uint16Array(ARM.slice(o, o + n * 2)); const lo = [-.45, -.62, .02], hi = [.055, .095, .36], P = new Float32Array(n * 3), Q = new Float32Array(n * 3), U = new Float32Array(n * 2), F3 = new Float32Array(n * 3), D2 = new Float32Array(n * 2), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), p = v3();
    for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) { P[i * 3 + c] = lerp(lo[c], hi[c], P0[i * 3 + c] / 65535); Q[i * 3 + c] = N[i * 3 + c] / 127; } p.fromArray(P, i * 3).sub(RW); const t = ss[i] / 65535 * .7 - .1; F3.set([t, pm[i] / 255, ao[i] / 255], i * 3); D2.set(p.dot(N0) > .012 ? [p.dot(N1) * s, t] : [-1, t], i * 2); U.set([Math.atan2(p.dot(N1), p.dot(N0)) * .9, t * 18], i * 2); const h = 1 - ease(t, -.004, .046), e = ease(t, .262, .358), k = clamp((t - .06) / .20) * (1 - h); si.set([0, 1, 2, 3], i * 4); sw.set([h, (1 - h) * (1 - e) * (1 - k), (1 - h) * (1 - e) * k, (1 - h) * e], i * 4); }
    if (s < 0) { for (let i = 0; i < n; i++) { P[i * 3 + 2] *= -1; Q[i * 3 + 2] *= -1; } for (let i = 0; i < m; i += 3) { const t = I0[i + 1]; I0[i + 1] = I0[i + 2]; I0[i + 2] = t; } }
    const g = new THREE.BufferGeometry(); for (const [k, a, z] of [['position', P, 3], ['normal', Q, 3], ['uv', U, 2], ['inf', F3, 3], ['dec', D2, 2], ['skinWeight', sw, 4]]) g.setAttribute(k, new THREE.BufferAttribute(a, z)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setIndex(new THREE.BufferAttribute(I0, 1));
    const bones = [0, 1, 2, 3].map(() => { const b = new THREE.Bone(); b.matrixAutoUpdate = false; root.add(b); return b; }), mesh = new THREE.SkinnedMesh(g, sleeveM); mesh.bind(new THREE.Skeleton(bones, bones.map(() => new THREE.Matrix4())), new THREE.Matrix4()); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; root.add(mesh); const f = v3(1, 1, s); return { s, bones, w: RW.clone().multiply(f), d: RD.clone().multiply(f), e: RW.clone().addScaledVector(RD, LA).multiply(f) }; });
  { const g = new THREE.CapsuleGeometry(.105, .23, 6, 18).rotateX(Math.PI / 2).translate(-.14, .545, 0), o = new THREE.Mesh(g, suit); o.scale.set(1, 1, 1); root.add(o); }
  // the helmet
  const neck = new THREE.Group(), hel = pack('helmet', { refl: true, cast: true }); neck.position.set(-.09, .655, 0); hel.position.set(0, .142, 0); hel.scale.setScalar(1.04); neck.add(hel); root.add(neck);
  { const m = side2(phy({ map: canvasTex(1024, 512, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#a30f1c'; c.beginPath(); c.ellipse(w / 2, h / 2, w * .485, h * .47, 0, 0, 7); c.fill(); c.lineWidth = 12; c.strokeStyle = '#17171b'; c.stroke(); c.fillStyle = '#f3f0ea'; c.font = `800 190px ${DF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('JUSTIN', w / 2, h / 2 + 10); }), transparent: true, roughness: .25, clearcoat: 1, clearcoatRoughness: .05, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })), o = new THREE.Mesh(gridG(20, 14, (u, t) => { const f = (u - .5) * 1.62, th = lerp(.95, -.28, t), k = HELM[Math.round(u * 20) * 15 + Math.round(t * 14)] / 1000 * 1.010; return [-Math.sin(th) * Math.cos(f) * k, Math.cos(th) * Math.cos(f) * k, Math.sin(f) * k]; }), m); hel.add(o); }
  const cuts = []; for (const [m, hit] of parts.splice(0, 1)[0]) { const g = m.geometry, p = g.attributes.position, ix = g.index, n = ix ? ix.count : p.count, X = [], at = i => ix ? ix.getX(i) : i, h = i => hit(p.getX(i), p.getY(i), Math.abs(p.getZ(i))); for (let i = 0; i < n; i += 3) { const a = at(i), b = at(i + 1), c = at(i + 2); if (!(h(a) && h(b) && h(c))) X.push(a, b, c); } const q = new THREE.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(X); cuts.push([m, g, q]); }
  const Sh = v3(), Wr = v3(), El = v3(), D1 = v3(), po = v3(), Tv = v3(), q0 = new THREE.Quaternion(), qh = q0.clone(), qa = q0.clone(), qb = q0.clone(), qu = q0.clone(), MH = new THREE.Matrix4(), one = v3(1, 1, 1), bone = (b, at, q, rest) => { Tv.copy(rest).applyQuaternion(q); b.matrix.compose(po.copy(at).sub(Tv), q, one); b.matrixWorldNeedsUpdate = true; };
  let A = 0, hz = 0, sL = 0, hf = 0, vL = 0;
  return { root, set(on, near) { root.visible = on; for (const o of parts) o.visible = !on; for (const c of cuts) c[0].geometry = c[on && near ? 2 : 1]; }, tick(dt, st, sp, t, lap, msg) {
    const goal = 1.95 * Math.sign(st) * Math.pow(clamp(Math.abs(st) / .6), 1.35); A = dt > .5 ? goal : damp(A, goal, 11, dt); wheel.rotation.x = A + Math.sin(t * 23) * .012 * clamp(sp / 60);
    const kk = clamp(sp / 80), lean = clamp(st / .55, -1, 1); hz = damp(hz, lean, 5, dt); const acc = clamp((sp - vL) / Math.max(dt, .008) / 40, -1, 1); vL = sp; hf = damp(hf, -acc, 4, dt);
    neck.rotation.set(hz * .20 + Math.sin(t * 17) * .006 * kk, -hz * .22, -hf * .07 + Math.sin(t * 31) * .005 * kk); neck.position.z = hz * .022; neck.position.y = .655 + Math.sin(t * 27) * .0016 * kk;
    draw(Math.round(sp * 3.6), lap, msg); tilt.updateMatrix(); wheel.updateMatrix();
    MH.multiplyMatrices(tilt.matrix, wheel.matrix); qh.copy(tilt.quaternion).multiply(wheel.quaternion);
    for (const a of arms) { a.bones[0].matrix.copy(MH); a.bones[0].matrixWorldNeedsUpdate = true; Wr.copy(a.w).applyMatrix4(MH); Sh.set(-.13, .575, a.s * .160); D1.copy(Wr).sub(Sh); let d = D1.length(); D1.divideScalar(d); if (d > .612) { Sh.addScaledVector(D1, d - .612); d = .612; } const h = Math.sqrt(Math.max(LA * LA - d * d / 4, 1e-6)); po.set(-.2, -1, a.s * .30); po.addScaledVector(D1, -po.dot(D1)).normalize(); El.copy(Sh).addScaledVector(D1, d / 2).addScaledVector(po, h);
      const hd = a.d.clone().applyQuaternion(qh), ld = El.clone().sub(Wr).normalize(), ud = Sh.clone().sub(El).normalize(); qa.setFromUnitVectors(hd, ld).multiply(qh); qb.setFromUnitVectors(a.d, ld); if (qa.dot(qb) < 0) qb.set(-qb.x, -qb.y, -qb.z, -qb.w); q0.copy(qa).slerp(qb, .2); bone(a.bones[1], Wr, q0, a.w); q0.copy(qa).slerp(qb, .8); bone(a.bones[2], Wr, q0, a.w); qu.setFromUnitVectors(ld, ud).multiply(q0); bone(a.bones[3], El, qu, a.e); } } };
}
const HELM = [150,150,150,149,149,148,148,148,147,147,146,146,145,145,145,154,154,153,153,152,151,151,150,150,149,149,148,148,148,148,157,157,157,156,155,154,154,153,152,152,151,151,150,150,150,160,160,160,159,158,157,156,155,155,154,153,153,153,152,153,162,163,162,162,160,159,158,157,157,156,155,155,154,154,154,164,165,164,164,162,161,160,159,158,157,157,156,156,156,156,167,166,166,166,164,162,161,160,159,159,158,157,156,156,157,168,168,167,166,165,163,162,161,160,159,158,157,157,157,157,169,169,168,167,165,164,162,161,160,159,158,158,157,157,157,169,169,168,167,166,164,162,161,160,159,158,157,157,157,157,169,169,168,167,166,164,162,161,160,159,158,157,157,157,157,169,169,168,167,166,164,162,161,160,159,158,157,157,157,157,169,169,168,167,165,164,162,161,160,159,158,158,157,157,157,168,168,167,166,165,163,162,161,160,159,158,157,157,157,157,167,166,166,166,164,162,161,160,159,159,158,157,156,156,157,164,165,164,164,162,161,160,159,158,157,157,156,156,156,156,162,163,162,162,160,159,158,157,157,156,155,155,154,154,154,160,160,160,159,158,157,156,155,155,154,153,153,153,152,153,157,157,157,156,155,154,154,153,152,152,151,151,150,150,150,154,154,153,153,152,151,151,150,150,149,149,148,148,148,148,150,150,150,149,149,148,148,148,147,147,146,146,145,145,145];
function makeCar() {
  const g = new THREE.Group(), body = new THREE.Group(); body.add(pack('car', { refl: true, cast: true })); body.children[0].children.filter(o => o.material.name === 'tcam').forEach(o => o.removeFromParent()); carKit(body); const tor = pack('torso', { cast: true }), hel = pack('helmet', { refl: true, cast: true }); hel.position.set(-.1, .83, 0); body.add(tor, hel);
  const sw = new THREE.Group(); sw.add(pack('sw')); sw.position.set(.36, .60, 0); body.add(sw); g.add(body);
  const wh = [[1.62, .80, 'wf', .352], [1.62, -.80, 'wf', .352], [-1.72, .765, 'wr', .36], [-1.72, -.765, 'wr', .36]].map(([x, y, n, r]) => { const st = new THREE.Group(), sp = new THREE.Group(), m = tyreF1(n); if (y < 0) m.rotation.y = Math.PI; sp.add(m); st.add(sp); st.position.set(x, r, -y); g.add(st); return { st, sp, r, f: x > 0 }; });
  const dsp = document.createElement('canvas'); dsp.width = 256; dsp.height = 140; const dt = new THREE.CanvasTexture(dsp); dt.colorSpace = THREE.SRGBColorSpace; const ds = new THREE.Mesh(new THREE.PlaneGeometry(.1, .055), std({ color: 0, emissive: 0xffffff, emissiveMap: dt, emissiveIntensity: 1.4 })); ds.rotation.y = -Math.PI / 2; ds.position.set(-.0165, .1175, 0); sw.add(ds);
  let last = ''; const show = (a, b) => { if (a + b === last) return; last = a + b; const x = dsp.getContext('2d'); x.fillStyle = '#081a3a'; x.fillRect(0, 0, 256, 140); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = `600 84px ${DF}`; x.fillText(a, 128, 86); x.font = `500 28px ${TF}`; x.fillText(b, 128, 124); dt.needsUpdate = true; };
  return { g, body, hel, tor, sw, wh, show };
}
let yt = performance.now(), yb = 7; // hand the page back every few milliseconds, so nothing freezes while the track is being built
const Y = async force => { if (TEST || !force && performance.now() - yt < yb) return; const y0 = performance.now(); await new Promise(r => { let d = 0; const f = () => { if (!d) { d = 1; r(); } }; requestAnimationFrame(() => setTimeout(f, 0)); setTimeout(f, 120); }); yt = performance.now(); yb = clamp(yt - y0 - 10, 7, 120); };

/* ---------- studio: you, your name, the helmet, the car ---------- */
const pic = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
const [HEADSHOT, [DRJ, DRB]] = await Promise.all([pic('headshot.jpg'), pDrv]); bar(.9); await Y(1);
const ST = {}, trueCol = (t, cut) => new THREE.ShaderMaterial({ transparent: true, uniforms: { t: { value: t }, k: ST.k, cut: { value: cut }, top: { value: 2 } }, vertexShader: 'varying vec2 u;varying vec3 nn;void main(){u=uv;nn=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;varying vec3 nn;uniform sampler2D t;uniform float k,cut,top;
      void main(){vec4 q=texture2D(t,u);if(u.y>top)discard;if(q.a<.02)discard;vec3 c=min(q.rgb*(cut>.5?.90+.13*max(dot(normalize(nn),normalize(vec3(.35,.45,.85))),0.):1.),vec3(.88));
      const mat3 O=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602),I=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777);
      c=clamp(inverse(O)*c,0.,.97);vec3 A=1.-.983729*c,B=.0245786-.4329510*c,D=-.000090537-.238081*c;vec3 v=(-B+sqrt(max(B*B-4.*A*D,0.)))/(2.*A);c=max(inverse(I)*v,0.)*.6/1.05;gl_FragColor=vec4(c*k,q.a);}` });
{
  const bd = new THREE.Mesh(new THREE.SphereGeometry(26, 48, 24), new THREE.ShaderMaterial({ side: 1, depthWrite: false, uniforms: { k: ST.k = { value: 1 }, c: ST.c = { value: new THREE.Color(ROOMC.start) } }, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform float k;uniform vec3 c;void main(){vec3 v=normalize(p-cameraPosition);float d=length(vec2(dot(v,vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0])),(v.y-.08)*1.2));float g=exp(-d*d*3.2);vec3 a=mix(c*.60,c*1.7+vec3(.04),g);gl_FragColor=vec4(a*k,1.);}' })); bd.layers.enable(RL); studio.add(bd);
  ST.wet = { value: 1 }; const fl = new THREE.Mesh(new THREE.CircleGeometry(24, 64).rotateX(-Math.PI / 2), wetMat({ m: { envMap: studio.environment, envMapIntensity: .05 }, wet: ST.wet, color: 'diffuseColor.rgb*=vec3(.62,.10,.10)*smoothstep(24.,4.,length(vW.xz));gW=mix(gW,.85,.8);' })); fl.material = new THREE.ShaderMaterial({ transparent: true, uniforms: { k: ST.k, c: ST.c, refl: U.refl, m: U.reflM, rf: ST.rf = { value: .26 } }, vertexShader: 'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: 'varying vec3 w;uniform float k,rf;uniform vec3 c;uniform sampler2D refl;uniform mat4 m;void main(){vec4 q=m*vec4(w,1.);vec2 u=q.xy/q.w;vec3 r=vec3(0.);if(rf>0.){float q0=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.283;for(int i=0;i<18;i++){float f=float(i)+.5,a=f*2.39996+q0;r+=min(texture2D(refl,u+vec2(cos(a),sin(a)*1.5)*sqrt(f/18.)*.011).rgb,vec3(3.));}r/=18.;}float d=length(w.xz),e=1.-smoothstep(5.,16.,d);vec3 a=c*mix(.95,1.25,exp(-d*d*.03));float g=.62;a=mix(a,r,rf*mix(1.5,.75,g));gl_FragColor=vec4(a*k,e);}' }); studio.add(fl);
  const sf = new THREE.Mesh(new THREE.CircleGeometry(9, 48).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: .34 })); sf.position.y = .004; sf.receiveShadow = true; studio.add(sf); ST.cb = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 3.1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: BLOB, color: 0x05070c, transparent: true, opacity: .75, depthWrite: false })); ST.cb.position.y = .008; studio.add(ST.cb); ST.fl = fl;
  ST.name = pack('name', { refl: true, map: () => mat('name3d') }); studio.add(ST.name);
  ST.man = new THREE.Group(); ST.hel = new THREE.Group(); const h = pack('helmet', { refl: true, cast: true }); h.scale.setScalar(1.13); h.rotation.y = -Math.PI / 2; ST.hel.add(h); ST.man.add(ST.hel); studio.add(ST.man);
  { // the driver: an original sculpted figure on a round display stand
    const g = new THREE.Group(), hd = new THREE.Group(), P = {}; ST.cut = { value: 9 };
    const weave = rep(tF, 9), M = { skin: { roughness: .56, sheen: .35, sheenRoughness: .5, sheenColor: C(.9, .35, .2) }, hair: { roughness: .5 }, brow: { roughness: .7 }, eye: { roughness: .12 }, cap: { roughness: .7, sheen: .5, sheenRoughness: .5, sheenColor: C(1, .3, .25) }, gls: { roughness: .07, clearcoat: 1, clearcoatRoughness: .04 }, suit: { roughness: .62, sheen: .6, sheenRoughness: .45, sheenColor: C(1, .25, .2) }, white: { roughness: .6 }, glove: { roughness: .5 }, boot: { roughness: .42 } };
    for (const m of DRJ.m) {
      const q = new Uint16Array(DRB, m.p, m.v * 3), n = new Int8Array(DRB, m.q, m.v * 3), c = new Uint8Array(DRB, m.c, m.v * 3), pos = new Float32Array(m.v * 3), col = new Float32Array(m.v * 3), ix = new Uint32Array(DRB, m.x, m.i);
      for (let i = 0; i < m.v * 3; i++) { pos[i] = q[i] / 65535 * m.s + m.lo[i % 3]; const f = c[i] / 255; col[i] = f * f * 1.6; }
      const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.BufferAttribute(n, 3, true)); G.setAttribute('color', new THREE.BufferAttribute(col, 3)); { const uv = new Float32Array(m.v * 2); for (let i = 0; i < m.v; i++) { const X = Math.abs(n[i * 3]), Y = Math.abs(n[i * 3 + 1]), Z = Math.abs(n[i * 3 + 2]); uv[i * 2] = X > Z && X > Y ? pos[i * 3 + 2] : pos[i * 3]; uv[i * 2 + 1] = Y > X && Y > Z ? pos[i * 3 + 2] : pos[i * 3 + 1]; } G.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); } G.setIndex(new THREE.BufferAttribute(ix, 1));
      const mt = new THREE.MeshPhysicalMaterial({ vertexColors: true, ...M[m.n] }); if (/suit|cap|white|glove/.test(m.n)) { mt.normalMap = weave; mt.normalScale = N2(m.n === 'glove' ? .5 : .75); } if (m.n === 'skin') { through(mt, '1.,.30,.15', .9, .55); chain(mt, w => { w.uniforms.cut = ST.cut; w.vertexShader = w.vertexShader.replace('void main() {', 'varying float hY;\nvoid main() {hY=position.y;'); w.fragmentShader = w.fragmentShader.replace('void main() {', 'varying float hY;uniform float cut;\nvoid main() {if(hY>cut)discard;'); }, 'cut'); }
      const me = P[m.n] = new THREE.Mesh(G, mt); me.castShadow = me.receiveShadow = true; me.layers.enable(RL); (/hair|brow|eye|gls/.test(m.n) ? hd : g).add(me);
    }
    g.add(hd); g.scale.setScalar(.93); g.position.set(0, .072, 0); ST.fig = g; ST.hd = hd; ST.cap = P.cap;
    const tile = screen(1024, 1024, (x, w, h) => { x.fillStyle = '#0b0b0d'; x.fillRect(0, 0, w, h); x.strokeStyle = '#34343a'; x.lineWidth = 3; for (let i = 0; i <= 16; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, h); x.moveTo(0, i * 64); x.lineTo(w, i * 64); x.stroke(); } }, 1).emissiveMap;
    const pr = [[0, .070], [.462, .070], [.474, .067], [.480, .060], [.480, .012], [.474, .003], [.462, 0]].map(v => new THREE.Vector2(v[0], v[1])), side = new THREE.Mesh(new THREE.LatheGeometry(pr.slice(1), 128), new THREE.MeshPhysicalMaterial({ color: C(.010, .010, .012), roughness: .22, clearcoat: 1, clearcoatRoughness: .08, side: 2 })), top = new THREE.Mesh(new THREE.CircleGeometry(.462, 96).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ map: tile, roughness: .20, clearcoat: 1, clearcoatRoughness: .06 })); top.position.y = .0702; for (const m of [side, top]) { m.castShadow = m.receiveShadow = true; m.layers.enable(RL); }
    const bl = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: BLOB, color: 0x1a0803, transparent: true, opacity: .62, depthWrite: false })); bl.position.set(0, .009, .02); ST.bl = bl; ST.man.add(g, side, top, bl);
  }
  ST.car = makeCar(); ST.car.sw.visible = true; studio.add(ST.car.g);
  const key = new THREE.SpotLight(0xffe9dc, 60, 20, .5, .9, 2); key.position.set(2.4, 4.2, 3.6); key.target.position.set(0, 1.2, 0); const r1 = new THREE.SpotLight(0xff5a4a, 160, 20, .6, .8, 2), r2 = new THREE.SpotLight(0xffffff, 170, 20, .6, .8, 2); r1.position.set(-3.2, 3, -2.6); r2.position.set(3.2, 3.4, -2.4); for (const l of [r1, r2]) { l.target.position.set(0, 1.3, 0); } ST.key = key; ST.r = [r1, r2]; for (const l of [key, r1, r2]) { l.layers.enable(RL); studio.add(l, l.target); } key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; key.shadow.normalBias = .02; const fill = new THREE.SpotLight(0xfff0e4, 34, 12, .24, .9, 2); fill.position.set(-.5, 1.35, 4.6); fill.target = ST.man; ST.fill = fill; studio.add(fill); ST.fa = new THREE.Object3D(); ST.fa.position.y = 1.3; ST.man.add(ST.fa); fill.target = ST.fa;
  ST.sweep = new THREE.RectAreaLight ? null : null;
  // pass on a strap, swings when you move the mouse
  const pv = new THREE.Group(), cd = new THREE.Mesh(new THREE.BoxGeometry(.46, .66, .008), (() => { const f = screen(690, 990, (x, w, H) => { x.fillStyle = '#f6f3f0'; x.fillRect(0, 0, w, H); x.fillStyle = '#b10f17'; x.fillRect(0, 0, w, 160); x.fillStyle = '#fff'; x.font = `600 92px ${DF}`; x.fillText('All access', 50, 112); if (HEADSHOT) { x.save(); x.beginPath(); x.roundRect(50, 200, w - 100, 545, 26); x.clip(); x.drawImage(HEADSHOT, 50, 200, w - 100, 545); x.restore(); }; x.fillStyle = '#17130f'; x.font = `600 70px ${DF}`; x.fillText('Justin S Sharon', 50, 825); x.font = `500 38px ${TF}`; x.fillText('AI consulting', 50, 882); x.fillText('and AI product management', 50, 926); x.fillStyle = '#b10f17'; x.fillRect(50, 952, w - 100, 8); }, .55), fm = trueCol(f.emissiveMap, 0); const e = std({ color: C(.6, .58, .56) }); return [e, e, e, e, fm, fm]; })()); cd.position.y = -1.18; cd.castShadow = true; const sp = new THREE.Mesh(new THREE.BoxGeometry(.05, .9, .004), cloth(C(.03, .03, .034))); sp.position.y = -.42; const cl = new THREE.Mesh(new THREE.TorusGeometry(.022, .006, 8, 20), mat('steel')); cl.position.y = -.85; pv.add(cd, sp, cl); ST.pass = pv; ST.pa = 0; ST.pv = 0; studio.add(pv);
}
const HD = W.head;
const nameCrew = [], carCrew = [], carSet = new THREE.Group(); {
  const red = shade6(new THREE.Color(ROOMC.start)), blue = shade6(new THREE.Color(ROOMC.car)), bb = new THREE.Box3(); ST.name.children.forEach(o => { o.geometry.computeBoundingBox(); bb.union(o.geometry.boundingBox); }); ST.nb = bb;
  const put = (list, par, tint, k, x, y, z, a, sc) => { const w = worker(k, tint, sc); w.position.set(x, y, z); w.rotation.y = a * Math.PI / 180; Object.assign(w.userData, { a: w.rotation.y, y, f: list.length * 1.7 }); par.add(w); list.push(w); return w; };
  const T = bb.max.y, F = bb.max.z, X0 = bb.min.x, X1 = bb.max.x, NX = u => lerp(X0, X1, u);
  put(nameCrew, ST.name, red, 'top', NX(.10), T, 0, 15, .5); put(nameCrew, ST.name, red, 'top', NX(.93), T, 0, -20, .5); put(nameCrew, ST.name, red, 'tab', NX(.62), T, 0, 10, .5);
  const sc1 = model('hero14'); sc1.scale.setScalar(1.15); sc1.position.set(NX(.245), bb.min.y, F + .75); ST.name.add(sc1); put(nameCrew, ST.name, red, 'pol', NX(.245), bb.min.y + 1.15, F + .85, 180, .5);
  const sc2 = model('hero14'); sc2.scale.setScalar(1.15); sc2.position.set(NX(.80), bb.min.y, F + .75); ST.name.add(sc2); put(nameCrew, ST.name, red, 'reach', NX(.80), bb.min.y + 1.15, F + .85, 180, .5);
  [[1.1, -1.75], [-1.5, -1.75]].forEach(([x, z]) => { const q = model('hero14'); q.position.set(x, 0, z); carSet.add(q); });
  put(carCrew, carSet, blue, 'pol', 1.1, 1.0, -1.70, 0, .42); put(carCrew, carSet, blue, 'pol', -1.5, 1.0, -1.70, 0, .42); put(carCrew, carSet, blue, 'pol', 2.15, 0, 1.55, 180, .42); put(carCrew, carSet, blue, 'pol', -.6, 0, 1.45, 180, .42); put(carCrew, carSet, blue, 'tab', 3.35, 0, .7, 235, .42); put(carCrew, carSet, blue, 'pol', -2.9, 0, -.9, 60, .42); put(carCrew, carSet, blue, 'tab', .1, 0, -1.7, 20, .42); put(carCrew, carSet, blue, 'reach', 2.4, 0, -1.55, 0, .42);
  studio.add(carSet); carSet.visible = false;
}

/* ---------- post: bloom, speed blur, ACES ---------- */
const cam = new THREE.PerspectiveCamera(40, 1, .05, 9000), rcam = new THREE.PerspectiveCamera();
// picture quality steps: starts one below the top, drops quickly on a slow machine, climbs when there is room to spare
const GPU = (() => { try { const g = R.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); return String(x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER)); } catch (_) { return ''; } })();
const NAT = devicePixelRatio || 1, LV = TOUCH ? [[1.25, .5], [1.1, .42], [1, .36], [.85, .3]] : [[1.6, .5], [1.3, .45], [1.1, .4], [1, .35], [.85, .3], [.7, .3]]; let lv = TOUCH || /M[0-9]+ (Pro|Max|Ultra)|RTX|RX [0-9]{4}/i.test(GPU) ? 1 : 3; const TOP = lv; while (lv && lv < LV.length - 1 && LV[lv - 1][0] >= NAT && LV[lv][0] >= NAT) lv++;
if (TEST) lv = 0; let DPR = Math.min(NAT, LV[lv][0]), refS = LV[lv][1];
const RT = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType, samples: TOUCH ? 2 : 4, depthTexture: new THREE.DepthTexture(8, 8, THREE.UnsignedIntType) }), RR = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType }); RR.texture.generateMipmaps = false; U.refl.value = RR.texture;
const comp = new EffectComposer(R, RT), rp = new RenderPass(world, cam), bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .42, .55, .92);
const fin = new ShaderPass({ uniforms: { tDiffuse: { value: null }, v: { value: 0 }, dark: { value: 0 }, day: { value: 0 }, t: U.t, vis: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 u;uniform sampler2D tDiffuse;uniform float v,dark,t,vis,day;const vec3 HZ=vec3(.46,.52,.60);void main(){vec2 d=u-.5;vec3 c=vec3(0.);float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5);float m=smoothstep(.12,.7,length(d))*v;if(m<.002)c=texture2D(tDiffuse,u).rgb;else{for(int i=0;i<8;i++){float f=(float(i)+j)/8.;c+=texture2D(tDiffuse,u-d*f*m*.11).rgb;}c/=8.;}
  c*=1.-smoothstep(.35,.95,length(d))*mix(.42,.12,day);float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,1.06);c=.18*pow(max(c,0.)/.18,vec3(1.07));c*=mix(mix(vec3(.955,.985,1.05),vec3(1.035,1.,.955),smoothstep(.03,.9,l)),vec3(1.05,1.0,.94),day);c=mix(c,mix(vec3(l),c,1.14),day);
  float e=vis*.62;float lid=max(smoothstep(.5-e*.0-.0,.5,0.),0.);float y=abs(u.y-.5)*2.;c*=mix(1.,1.-smoothstep(1.-vis-.03,1.-vis+.03,y),step(.001,vis));
  c=mix(c,HZ,dark);c+=(j-.5)*.0035;gl_FragColor=vec4(max(c,0.),max(texture2D(tDiffuse,u).a,dark));}` });
const QV = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', DEP = 'uniform highp sampler2D dp;uniform vec2 nf;float zAt(vec2 p){float d=texture2D(dp,p).r;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}\n';
const FX = { ao: .85, rad: .5, foc: 5, a: 1, b: 8, max: 3, near: 1.5, rays: 0, on: !TOUCH };
class Lens extends Pass { // contact shadow in every gap, sun shafts, and a camera focus, all read from the depth of the picture
  constructor() {
    super(); const mk = () => new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType, depthBuffer: false }); this.A = mk(); this.G = mk();
    const nf = { value: new THREE.Vector2(.05, 9000) }, dp = { value: null }, pr = { value: new THREE.Vector2() }, px = { value: new THREE.Vector2() }, sun = { value: new THREE.Vector3() }; Object.assign(this, { nf, dp, pr, px, sun });
    this.mA = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { dp, nf, pr, px, rad: this.rad = { value: .5 } }, vertexShader: QV, fragmentShader: `varying vec2 u;uniform vec2 pr,px;uniform float rad;${DEP}
vec3 P(vec2 p){float z=zAt(p);return vec3((p*2.-1.)*pr*z,-z);}
void main(){vec3 c=P(u);float z=-c.z;if(z>90.){gl_FragColor=vec4(1.,z,0.,1.);return;}
vec3 l=P(u-vec2(px.x,0.)),r=P(u+vec2(px.x,0.)),d=P(u-vec2(0.,px.y)),t=P(u+vec2(0.,px.y));vec3 dx=abs(l.z-c.z)<abs(r.z-c.z)?c-l:r-c,dy=abs(d.z-c.z)<abs(t.z-c.z)?c-d:t-c;vec3 n=normalize(cross(dx,dy));
vec2 g=floor(gl_FragCoord.xy);float ph=(mod(g.x,4.)*4.+mod(g.y,4.)*1.+mod(g.x+g.y,2.)*7.)*.3927;vec2 R=min(vec2(rad)/(pr*z)*.5,vec2(.14));float s=0.;
for(int i=0;i<14;i++){float f=(float(i)+.5)/14.,a=float(i)*2.39996+ph;vec3 v=P(u+vec2(cos(a),sin(a))*R*(.08+.92*f*f))-c;float q=dot(v,v),e=max(rad*rad-q,0.)/(rad*rad);s+=e*e*max((dot(v,n)-.012*rad-.0016*z)/sqrt(q+1e-5),0.);}
float o=max(0.,1.-s*2.6/14.*1.9);gl_FragColor=vec4(mix(o,1.,smoothstep(45.,90.,z)),z,0.,1.);}` });
    this.mG = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { dp, sun, tD: this.tD = { value: null } }, vertexShader: QV, fragmentShader: `varying vec2 u;uniform highp sampler2D dp;uniform sampler2D tD;uniform vec3 sun;void main(){vec3 c=vec3(0.);float n=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));vec2 d=(sun.xy-u)*.92;float w=1.,W=0.;for(int i=0;i<30;i++){vec2 p=u+d*(float(i)+n)/30.;float k=step(.99999,texture2D(dp,p).r)*step(0.,p.x)*step(p.x,1.)*step(0.,p.y)*step(p.y,1.);vec2 q=(p-sun.xy)*vec2(1.6,1.);c+=min(texture2D(tD,p).rgb,vec3(2.2))*k*w*exp(-dot(q,q)*5.);W+=w;w*=.962;}gl_FragColor=vec4(c/W*sun.z,1.);}` });
    this.mC = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { dp, nf, px: this.pf = { value: new THREE.Vector2() }, tDiffuse: this.tC = { value: null }, tA: { value: this.A.texture }, tG: { value: this.G.texture }, pa: px, ao: this.ao = { value: .8 }, f: this.f = { value: new THREE.Vector4() }, nr: this.nr = { value: 1 }, on: this.on = { value: 1 } }, vertexShader: QV, fragmentShader: `varying vec2 u;uniform vec2 px,pa;uniform sampler2D tDiffuse,tA,tG;uniform float ao,nr,on;uniform vec4 f;${DEP}
float coc(float z){return max(smoothstep(0.,1.,(z-f.x-f.y)/f.z),smoothstep(0.,1.,(f.x-nr-z)/max(f.x*.8,.01)))*f.w;}
void main(){float z=zAt(u);vec4 c0=texture2D(tDiffuse,u);vec3 c=c0.rgb;
if(on>.5){float k=coc(z);if(k>.35){vec3 s=c;float w=1.;for(int i=0;i<18;i++){float fi=float(i)+.5,a=fi*2.39996,r=sqrt(fi/18.)*k;vec2 p=u+vec2(cos(a),sin(a))*r*px;float zz=zAt(p),kk=coc(zz);float m=zz>z-.02*z?1.:smoothstep(r*.6,r+.4,kk);vec3 q=min(texture2D(tDiffuse,p).rgb,vec3(5.));float h=1.+.35*max(q.r+q.g+q.b-3.,0.);s+=q*m*h;w+=m*h;}c=mix(c,s/w,smoothstep(.35,1.1,k));}}
float o=0.,w=0.;for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec2 t=texture2D(tA,u+(vec2(float(i),float(j))-1.5)*pa).rg;float m=max(0.,1.-abs(t.y-z)/(.04*z+.02))+1e-4;o+=t.x*m;w+=m;}o/=w;
float l=dot(c,vec3(.3,.6,.1));float q=mix(1.,o,ao*(1.-smoothstep(.9,2.6,l))*smoothstep(.42,.97,c0.a));c*=pow(vec3(q),vec3(1.,1.10,1.16));
c+=texture2D(tG,u).rgb*vec3(1.,.74,.48);gl_FragColor=vec4(c,1.-max(0.,clamp((1.-c0.a)/16.,0.,1.)-.04)/.96);}` });
    this.q = new FullScreenQuad(this.mA);
  }
  setSize(w, h) { this.A.setSize(Math.max(8, w >> 1), Math.max(8, h >> 1)); this.G.setSize(Math.max(8, w >> 2), Math.max(8, h >> 2)); this.px.value.set(1 / this.A.width, 1 / this.A.height); this.pf.value.set(h / 780 / w, 1 / 780); }
  render(R, wb, rb) {
    const go = (m, t) => { this.q.material = m; R.setRenderTarget(t); this.q.render(R); }; this.dp.value = rb.depthTexture; this.nf.value.set(cam.near, cam.far); const t = Math.tan(cam.fov * Math.PI / 360); this.pr.value.set(t * cam.aspect, t); this.rad.value = FX.rad; this.ao.value = FX.ao; this.f.value.set(FX.foc, FX.a, FX.b, FX.max); this.nr.value = FX.near; this.on.value = FX.on ? 1 : 0;
    go(this.mA, this.A); let k = 0; if (FX.rays > .01) { const p = SV.copy(SUN).multiplyScalar(4000).add(cam.position); const f = SW.set(0, 0, -1).applyQuaternion(cam.quaternion).dot(SUN); if (f > .15) { p.project(cam); k = FX.rays * smooth(.15, .55, f) * (1 - smooth(1.1, 1.9, Math.max(Math.abs(p.x), Math.abs(p.y)))); this.sun.value.set(p.x * .5 + .5, p.y * .5 + .5, k); } }
    if (k > .005) { this.tD.value = rb.texture; go(this.mG, this.G); this.clr = 0; } else if (!this.clr) { R.setRenderTarget(this.G); R.clear(); this.clr = 1; }
    this.tC.value = rb.texture; go(this.mC, this.renderToScreen ? null : wb);
  }
}
const SV = new V3(), SW = new V3(), smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, lens = new Lens();
function focus(dt, sc) { // where the camera is focused at each stop
  const d = q => cam.position.distanceTo(q), T = sc === studio ? (intro < .63 ? [d(SV.set(ST.man.position.x, 1.3, ST.man.position.z)), lerp(1.3, .5, ease(intro, .15, .5)), 6, 5, .8, .34, .9, 0] : [d(SV.set(0, .5, 0)), 3.4, 13, 4, 5, .5, .95, 0]) : (() => { const r = roomNow(), q = r ? r.sc || 1 : 1; if (st === 'podium') return [d(SV.set(52, 2, 12.7)), 3, 26, 3.4, 5, .6, .9, .15]; if (st === 'end') return [d(CONTACT.grp.position), 9, 90, 3, 9, .8, .9, .30]; if (r) return [5.0 * q, 1.5 * q, 6 * q, 3.4, 2.2 * q, .42 * q, r.real ? 0 : .95, 0]; return [6, 1e5, 260, 3, 9, 1.0, .9, 0]; })();
  const k = snapFx ? 1 : 1 - Math.exp(-5 * dt); ['foc', 'a', 'b', 'max', 'near', 'rad', 'ao', 'rays'].forEach((n, i) => FX[n] = lerp(FX[n], T[i], n === 'foc' ? 1 : k)); snapFx = false; { const o = sc === world && !roomNow(); BEAD.setScalar(sc === studio || o ? 0 : 1.1); fin.uniforms.day.value = snapCam ? +o : lerp(fin.uniforms.day.value, +o, k); }
}
let snapFx = true;
comp.addPass(rp); comp.addPass(lens); comp.addPass(bloom); comp.addPass(fin); comp.addPass(new OutputPass()); const fxaa = new ShaderPass(FXAAShader); fxaa.material.fragmentShader = fxaa.material.fragmentShader.replace(/\}\s*$/, 'gl_FragColor.a=texture2D(tDiffuse,vUv).a;}'); comp.addPass(fxaa);
Object.assign(bloom.blendMaterial, { blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }); R.setClearAlpha(1);
function size() { const w = innerWidth, h = innerHeight; R.setPixelRatio(DPR); R.setSize(w, h, false); comp.setPixelRatio(DPR); comp.setSize(w, h); RR.setSize(Math.max(8, w * DPR * refS | 0), Math.max(8, h * DPR * refS | 0)); fxaa.uniforms.resolution.value.set(1 / (w * DPR), 1 / (h * DPR)); cam.aspect = w / h; cam.updateProjectionMatrix(); if (ready) for (const p of [mist, spark, dust, conf]) p.m.uniforms.h.value = h * DPR; }
addEventListener('resize', size); size();
function level(n) { lv = clamp(n, 0, LV.length - 1); DPR = Math.min(NAT, LV[lv][0]); refS = LV[lv][1]; if (!TOUCH) FX.on = lv < 4; document.body.classList.toggle('lite', lv > 3); size(); }
const cp = new THREE.Vector4(), pl = new THREE.Plane(), qv = new THREE.Vector4();
function mirror(scene, y) {
  cam.updateMatrixWorld(); const e = cam.matrixWorld.elements, f = new V3(-e[8], -e[9], -e[10]), up = new V3(e[4], e[5], e[6]); rcam.position.set(cam.position.x, 2 * y - cam.position.y, cam.position.z); f.y *= -1; up.y *= -1; rcam.up.copy(up); rcam.lookAt(rcam.position.clone().add(f)); rcam.near = cam.near; rcam.far = cam.far; rcam.updateMatrixWorld(); rcam.projectionMatrix.copy(cam.projectionMatrix); rcam.layers.set(RL);
  U.reflM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(rcam.projectionMatrix).multiply(rcam.matrixWorldInverse);
  pl.setFromNormalAndCoplanarPoint(new V3(0, 1, 0), new V3(0, y - .01, 0)).applyMatrix4(rcam.matrixWorldInverse); cp.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const P = rcam.projectionMatrix.elements; qv.set((Math.sign(cp.x) + P[8]) / P[0], (Math.sign(cp.y) + P[9]) / P[5], -1, (1 + P[10]) / P[14]); cp.multiplyScalar(2 / cp.dot(qv)); P[2] = cp.x; P[6] = cp.y; P[10] = cp.z + 1 - .003; P[14] = cp.w; rcam.projectionMatrixInverse.copy(rcam.projectionMatrix).invert();
  const sa = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; R.setRenderTarget(RR); R.clear(); R.render(scene, rcam); R.setRenderTarget(null); R.shadowMap.autoUpdate = sa;
}

/* ---------- words on screen ---------- */
let sayKey = '';
let podFree = false, certT = 0;
function say(key, html, { top = false, shade = true, mid = false, c = '#7c1d22' } = {}) { if (key === sayKey) return; sayKey = key; const e = $('say'); e.classList.add('off'); $('shade').classList.toggle('on', false); clearTimeout(say.t); say.t = setTimeout(() => { e.style.setProperty('--c', c); e.innerHTML = html ? `<div class="card">${html}</div>` : ''; e.classList.toggle('top', top); e.classList.toggle('mid', mid); if (html) requestAnimationFrame(() => e.classList.remove('off')); const a = $('again'); if (a) a.onclick = () => go('start'); }, TEST ? 0 : 260); }
const rowH = q => `<div class="row"><h3>${esc(q[0])}</h3><p>${esc(q[1])}</p></div>`, btns = l => l.length ? `<div class="btns">${l.map(q => `<a href="${q[1]}"${/^(mailto|tel)/.test(q[1]) ? '' : ' target="_blank" rel="noopener"'}>${esc(q[0])}</a>`).join('')}</div>` : '', listH = q => `<div class="row"><h3>${esc(q[0])}</h3><ul>${q[1].map(i => `<li><b>${esc(CERTS[i][0])}</b><span>${esc(CERTS[i][1])}</span></li>`).join('')}</ul></div>`;
const statH = (a, b) => `<div class="stat"><b>${esc(a)}</b><span>${esc(b)}</span></div>`;
function pane(k) {
  if (k === 'certs') return { c: ROOMC.certs, r: 'From Microsoft, Anthropic, McKinsey, Cisco and others', n: CERTS.length + ' certificates', l: listH(CERTSETS[0]) + listH(CERTSETS[1]), g: listH(CERTSETS[2]) + listH(CERTSETS[3]) };
  if (k === 'podium') return { c: ROOMC.podium, r: '', n: PLACES.podium[0], l: statH(PODIUM[0][0], PODIUM[0][1]) + rowH(PODIUM[1]), g: rowH(PODIUM[2]) + rowH(PODIUM[3]) + rowH(PODIUM[4]) };
  if (k === 'end') return { c: ROOMC.end, r: '', n: PLACES.end[0], l: rowH(['Looking for', PLACES.end[1]]) + rowH(['Outside work', OFFTRACK]), g: rowH(['Email', LINKS.mail]) + rowH(['Phone', LINKS.phone]) + btns([['Send an email', 'mailto:' + LINKS.mail], ['Call', TEL], ['LinkedIn', LINKS.linkedin], ['GitHub', LINKS.github]]) + `<div class="btns two">${CVA}<button id="again">Drive it again</button></div>` };
  const g = GARAGES[k]; return { c: g.c, r: g.r, n: g.n, l: statH(g.big, g.sub) + rowH(g.p[0]) + rowH(g.p[1]), g: (VID[k] ? '' : `<video muted loop playsinline autoplay poster="p_${g.m}.jpg${VER}" src="${TEST ? '' : g.m + '.mp4' + VER}" aria-label="${esc(g.n)} on screen"></video>`) + rowH(g.p[2]) + rowH(g.p[3]) + btns(g.l) };
}
const VE = $('scr'); let veOn = -1; const vm = new THREE.Matrix4(), v2 = new THREE.Matrix4();
function screenTick() { // keep the web video exactly behind the glass
  const r = st === 'parked' || st === 'parking' || st === 'leaving' ? ROOMS[G] : null, s = r && r.vid, id = s ? G : -1;
  if (id !== veOn) { if (veOn >= 0) ROOMS[veOn].vid.sm.uniforms.on.value = 0; veOn = id; if (s) { r.need?.(); VE.poster = 'p_' + GARAGES[G].m + '.jpg' + VER; VE.src = GARAGES[G].m + '.mp4' + VER; VE.setAttribute('aria-label', GARAGES[G].n + ' on screen'); VE.style.display = 'block'; VE.play().catch(() => {}); } else { VE.pause(); VE.style.display = 'none'; } }
  if (!s) return; const w = innerWidth, h = innerHeight, ew = 960, eh = 540; if (VE.readyState > 1 && VE.currentTime > 0) s.sm.uniforms.on.value = 1;
  if (w !== s.fw || h !== s.fh) { s.fw = w; s.fh = h; let k = 1; if (w > 700 && w > h) { const card = clamp(w * .24, 270, 400) + clamp(w * .032, 20, 56) + 12, A = w / h, see = 2 * Math.tan(clamp(2 * Math.atan(3 / A / 4.55) * 57.3, 43, 60) / 114.6) * A * s.dist; k = clamp((1 - 2 * card / w) * see / 2 / (s.w + s.b), .72, s.max); } s.g.scale.set(k, k, 1); s.g.position.y = s.bot + (s.h + s.b) * k; if (s.dist > 5) s.g.rotation.x = -Math.atan((1.72 - (w < h ? -.35 : 1.04)) / 4.55); } s.g.updateWorldMatrix(true, false); cam.updateMatrixWorld();
  vm.set(w / 2, 0, 0, w / 2, 0, -h / 2, 0, h / 2, 0, 0, 1, 0, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse).multiply(s.g.matrixWorld).multiply(v2.set(s.w * 2.012 / ew, 0, 0, -s.w * 1.006, 0, -s.h * 2.012 / eh, 0, s.h * 1.006, 0, 0, 1, .012, 0, 0, 0, 1));
  const e = vm.elements, k = 1 / e[15]; e[2] = e[6] = e[14] = 0; e[8] = e[9] = e[11] = 0; e[10] = 1; VE.style.transform = `matrix3d(${e.map((q, i) => i === 10 ? 1 : +(q * k).toFixed(9)).join(',')})`;
}
let garOn = -1; function garage(i) {
  if (i === garOn) return; garOn = i; const e = $('gar'); if (i === -1) { e.classList.remove('on'); e.querySelector('video')?.pause(); setTimeout(() => { if (garOn === -1) e.innerHTML = ''; }, 260); return; }
  say('gar' + i, ''); const p = pane(i); e.classList.remove('on'); e.scrollTop = 0;
  e.classList.toggle('out', i === 'podium' || i === 'end'); e.classList.toggle('vid', !!VID[i]); e.classList.toggle('real', !!VID[i]?.real); e.style.setProperty('--c', p.c); e.innerHTML = `<div class="gl"><div class="ttl">${p.r ? `<p>${esc(p.r)}</p>` : ''}<h2>${esc(p.n)}</h2></div><div class="card">${p.l}</div></div><div class="gr"><div class="card">${p.g}</div></div>`; const a = $('again'); if (a) a.onclick = () => go('start');
  requestAnimationFrame(() => requestAnimationFrame(() => { if (garOn === i) e.classList.add('on'); })); }
const talk = (k, a, o) => say(k, `<h2>${a[0]}</h2>${a[1] ? `<p>${a[1]}</p>` : ''}`, o);
let hintNow = ''; const hint = t => { if (t !== hintNow) { hintNow = t; const h = $('hint'); h.style.opacity = 0; setTimeout(() => { h.textContent = t; h.style.opacity = t ? 1 : 0; }, 180); } };
const holdHint = () => TOUCH ? HINTS.touch : HINTS.hold;

/* ---------- input ---------- */
let held = false, mx = 0, my = 0, sx = 0, sy = 0, wheelT = 0, intro = 0, introT = 0, key = {};
canvas.addEventListener('pointerdown', e => { if (e.button) return; held = true; mv(e); $('go').classList.remove('on'); talkOn(false); try { canvas.setPointerCapture(e.pointerId); } catch (_) {} });
addEventListener('pointerup', () => held = false); addEventListener('pointercancel', () => held = false); addEventListener('blur', () => { held = false; key = {}; }); canvas.addEventListener('contextmenu', e => e.preventDefault());
const mv = e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; const c = $('cur'); c.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; c.style.opacity = e.pointerType === 'touch' || e.target !== canvas ? 0 : 1; }; addEventListener('pointermove', mv);
addEventListener('wheel', e => { if ($('read').classList.contains('on') || e.target.closest?.('#go')) return; const d = clamp(e.deltaY, -120, 120); if (st === 'intro') introT = clamp(introT + d * .00030); else if (d > 0) wheelT = .35; }, { passive: true });
addEventListener('keydown', e => { if (e.key === 'Escape') { read(false); $('go').classList.remove('on'); } if (e.target.closest?.('button,a')) return; key[e.key.toLowerCase()] = 1; if ([' ', 'ArrowDown', 'ArrowUp'].includes(e.key)) e.preventDefault(); }); addEventListener('keyup', e => key[e.key.toLowerCase()] = 0);
const gas = () => held || wheelT > 0 || key[' '] || key.w || key.arrowup;

/* ---------- state ---------- */
let st = 'intro', S = 0, D = 0, v = 0, lights = 0, G = -1, tw = 0, from = {}, yawX = 0, slow = 1, slowT = 0, hitW = -1, endT = 0, cockpit = 1, spin = 0, steer = 0, roll = 0, pitch = 0, seen = new Set(), cPos = new V3(), cLook = new V3(), cFov = 40, snapCam = true, shake = 0, parkT = 0, lastG = -1, finT = 0;
const V = new V3(), L = new V3(), o1 = {}, o2 = {};
const chime = [];
function resetBlocks() { for (const b of blocks) { b.p.copy(b.p0); b.q.copy(b.q0); b.live = 0; b.v.set(0, 0, 0); } poseBlocks(); hitW = -1; }
function go(n) {
  garage(-1); $('go').classList.remove('on'); held = false; wheelT = 0; v = 0; D = 0; yawX = 0; endT = finT = 0; snapCam = true; wasIn = ''; G = lastG = -1; fin.uniforms.dark.value = 1; sayKey = '·'; resetBlocks(); seen.clear(); lamps.flat().forEach(m => m.emissiveIntensity = 0); cockpit = 0;
  if (n === 'start') { st = 'intro'; intro = introT = 0; } else if (n === 'grid') { st = 'lights'; S = 0; lights = 0; cockpit = 1; } else if (typeof n === 'number') { S = GS[n]; D = 4.2; st = 'parked'; G = lastG = n; parkT = 0; seen.add('pit'); }
  else if (n === 'certs') { S = sCert; D = 0; st = 'certs'; certT = 0; podFree = true; } else if (n === 'skills') { S = sSk[0] - 260; st = 'drive'; v = 40; } else if (n === 'lap') { S = sFly - 40; st = 'drive'; v = 60; } else if (n === 'podium') { S = sFin - 110; st = 'drive'; v = 20; } else if (n === 'end') { S = sFin; D = PARK; st = 'end'; endT = 6; }
}
$('go').innerHTML = [['start', 'The beginning', ROOMC.start], ['grid', 'The grid', '#8a8078'], ...GARAGES.map((g, i) => [i, g.n, g.c]), ['certs', 'Certificates', ROOMC.certs], ['skills', 'Skills', ROOMC.skills], ['lap', 'The full lap', '#8a8078'], ['podium', 'Recognition', ROOMC.podium], ['end', 'Contact', ROOMC.end]].map(([k, t, c]) => `<button data-k="${k}"><i style="background:${c}"></i>${esc(t)}</button>`).join('');
$('go').onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = isNaN(b.dataset.k) ? b.dataset.k : +b.dataset.k; if (ready) return go(k); $('go').classList.remove('on'); $('bGo').setAttribute('aria-expanded', false); if (k === 'start') { introT = 0; want = null; } else want = k; }; $('bGo').onclick = () => { talkOn(false); const o = $('go').classList.toggle('on'); $('bGo').setAttribute('aria-expanded', o); };

function placeCar(c, s, d, dt, yaw = 0) {
  at(s, d, o1); c.g.position.set(o1.x, o1.y + .02, o1.z); c.g.rotation.set(0, Math.atan2(-o1.tz, o1.tx) - yaw, Math.atan(o1.ty), 'YZX'); c.body.rotation.set(roll, 0, pitch); c.body.position.y = (Math.random() - .5) * .006 * clamp(v / 50) * (dt > 0);
  spin -= v * dt / .355; for (const w of c.wh) { w.sp.rotation.z = spin; if (w.f) w.st.rotation.y = -steer * .5; } c.sw.rotation.x = steer * 1.7; return o1;
}
/* ---------- intro: person, helmet, car, cockpit ---------- */
function stepIntro(dt) {
  if (gas()) introT = clamp(introT + dt * .085); if (!ok2) introT = Math.min(introT, .165); if (!ready) introT = Math.min(introT, .86); intro = damp(intro, introT, 5, dt); const p = intro, A = innerWidth / innerHeight, nar = clamp((1.3 - A) / .8);
  const toCar = ease(p, .60, .68), man = ST.man, showCar = p > .635; man.visible = ST.name.visible = ST.pass.visible = !showCar; ST.car.g.visible = carSet.visible = ST.cb.visible = showCar; ST.c.value.set(showCar ? ROOMC.car : ROOMC.start); studio.environment = showCar ? ST0.car : ST0.man; (showCar ? carCrew : nameCrew).forEach(w => crewMove(w, U.t.value));
  const dim = ease(p, .59, .632) * (1 - ease(p, .638, .72)); ST.k.value = 1 - dim * .35; studio.environmentIntensity = lerp(showCar ? 1.35 : .62, .3, dim); ST.key.intensity = (showCar ? 60 : 26) * (1 - dim * .5); ST.fill.intensity = showCar ? 0 : 34 * (1 - dim) * lerp(1, .35, ease(p, .3, .5)); ST.r[0].intensity = showCar ? 0 : 110 * (1 - dim); ST.r[1].intensity = showCar ? 0 : 120 * (1 - dim);
  // name fills the width behind the person, like a poster
  const W0 = 13.2, dist = 3.9, wide = 2 * Math.tan(15 * Math.PI / 180) * (dist + 2.0) * A * .97, sc = Math.min(wide / W0 * 1.30, 1.0); const rise = ease(U.t.value - introStart, .15, 1.5); ST.name.scale.setScalar(sc); ST.nm ||= mat('name3d'); ST.nm.emissiveIntensity = .62; ST.name.position.set(0, lerp(-.8, 1.58 + nar * .2, rise) + p * .35, -2.0 - p * 1.2);
  man.position.set(-nar * .11 * (1 - ease(p, .2, .4)), 0, 0); man.rotation.y = sx * .16 + Math.sin(U.t.value * .5) * .02; const hd = ease(p, .19, .36), cp = ease(p, .06, .19), H = ST.hel, on = hd > .97; ST.hd.visible = !on; ST.cut.value = on ? 1.60 : 9; ST.cap.visible = cp < .99; ST.cap.position.set(cp * .10, cp * 1.0, cp * .12); ST.cap.rotation.set(-cp * .30, 0, -cp * .12);
  man.position.z = lerp(-1.32, 0, ease(p, .15, .38)); man.rotation.y = lerp(.26 + Math.sin(U.t.value * .5) * .10 + sx * .45, sx * .16, ease(p, .10, .32)) - (1 - ease(U.t.value - introStart, .1, 2.0)) * 1.5;
  H.position.set(0, HD[1] - .125 + (1 - hd) * 1.2, HD[2] - .012 + (1 - hd) * .10); H.rotation.set((1 - hd) * .45, (1 - hd) * -.9, 0); H.scale.setScalar(1.06); H.visible = p > .17; U.visor.value = ease(p, .47, .55);
  const acc = (-Math.sin(ST.pa) * 9.8 / 1.2 - ST.pv * .7 + (sx - (ST.lsx ?? sx)) / Math.max(dt, .001) * .55); ST.lsx = sx; ST.pv += acc * dt; ST.pa += ST.pv * dt; ST.pass.position.set(lerp(.92, .5, nar) * Math.min(1, A / 1.6), 2.30 + (1 - rise) * 1.4 + p * 3.2, .35); ST.pass.rotation.set(.02, Math.sin(U.t.value * .6) * .22 + ST.pa * .8, ST.pa); if (nar > .6) ST.pass.visible = false;
  if (!showCar) { // on the person, closing in on the visor
    const k = ease(p, .15, .56), z = ease(p, .54, .635); V.set(sx * .22 * (1 - z), lerp(1.22, 1.62, k) - sy * .06, lerp(3.9, 1.75, k) - z * 1.35); L.set(0, lerp(1.25, 1.60, k), 0); cam.fov = 30; fin.uniforms.vis.value = 0;
  } else { // light sweeps over the car, then drop into the seat
    const k = ease(p, .638, .90), z = ease(p, .885, .985), a = lerp(.62, 2.75, k) + sx * .12, r = lerp(8.4, 6.6, k) * Math.max(1, 1.5 / A); V.set(Math.cos(a) * r, lerp(.55, 1.9, k) - sy * .1, Math.sin(a) * r); L.set(lerp(.7, 0, k), .5, 0); const cx = placeSeat(ST.car, V2, L2); V.lerp(cx.p, z); L.lerp(cx.l, z); cam.fov = lerp(lerp(28, 34, k), 42, z); studio.environmentRotation.y = p * 9; placeStudioCar();
  }
  cam.position.copy(V); cam.lookAt(L); cam.updateProjectionMatrix(); fin.uniforms.dark.value = Math.max(ease(p, .925, .985), dim); fin.uniforms.v.value = 0; if (ready) car.hel.visible = true; ST.car.hel.visible = true;
  let i = INTRO.findIndex(a => p >= a[0] && p <= a[1]); if (i < 0) say('none' + (p > .2) + (p > .5), '', {}); else talk('i' + i, [INTRO[i][2], INTRO[i][3]], { c: i > 2 ? ROOMC.car : ROOMC.start });
  hint(!ok2 && introT > .16 ? 'Getting the car ready' : !ready && (want != null || introT > .85) ? (failed ? 'The track could not load. Refresh to try again.' : 'Getting the track ready, ' + (Math.floor(pct / 10) * 10) + '%') : p < .03 ? HINTS.scroll : ''); document.body.classList.toggle('first', p < .06); if (p > .992) { go('grid'); }
}
const PARK = 2.3; let introStart = 0; const V2 = new V3(), L2 = new V3(), V4 = new V3(), L4 = new V3();
let seatUp = 0, lapV = 0, tcam = null; function placeSeat(c, P, Q) { c.g.updateMatrixWorld(); const q = c === car ? ease(lapV) : 1; P.set(lerp(-.20, -.62, q), lerp(.912, 1.17, q), -.115 * q); Q.set(lerp(4, 4.38, q), lerp(.66, -.105 + (c === car ? seatUp : 0), q), -.115 * q); c.g.localToWorld(P); c.g.localToWorld(Q); return { p: P, l: Q }; }
function placeStudioCar() { const c = ST.car; c.g.position.set(0, 0, 0); c.g.rotation.set(0, 0, 0); c.show('Ready', 'Justin'); }
/* ---------- driving ---------- */
function stepDrive(dt0) {
  const dt = dt0 * slow; let vmax = 78, inP = S > sOfX150 && S < sPitEnd; if (inP) vmax = S > GS[0] - 24 && S < GS[10] + 6 ? 8.5 : 21; if (S > GS[10] + 2 && S < sPitEnd) vmax = 11;
  const flying = S > sFly && S < sLand; if (S > sPitEnd + 20 && S < sFin) { for (let d = 0; d < 170; d += 17) { const k = Math.abs(curvAt(S + d)); if (k > .02) vmax = Math.min(vmax, Math.sqrt((flying ? 58 : 46) * 8 / k + 2 * 40 * Math.max(0, d - 8))); } } if (flying) vmax = Math.min(92, vmax === 78 ? 92 : vmax); // between stops the car carries itself on to the next one, so it never strands you
  const self = (S > sOfX150 - 30 && S < GS[0] - 15) || (S > GS[10] + (lastG === 10 ? -2 : 2) && S < sCert) || S > sFly, wantGo = gas() || self;
  // walls: a short run-up in slow motion so you can read them
  let nw = sSk.findIndex(s => s > S - 1); const dw = nw < 0 ? 1e9 : sSk[nw] - S; if (dw < 120) vmax = Math.min(vmax, 46);
  slowT = Math.max(0, slowT - dt0); slow = damp(slow, slowT > 0 ? .22 : 1, 7, dt0);
  if (st === 'lights') {
    lights += dt0; const n = clamp(Math.floor((lights - .8) / .62), 0, 5), off = lights > 4.7; lamps.forEach((l, i) => l.forEach(m => m.emissiveIntensity = !off && i < n ? 7 : 0)); hint(off ? holdHint() : ''); v = 0; car.show(off ? 'Go' : 'Hold', off ? 'your turn' : 'wait for it'); say('g' + off, off ? '' : '', {}); if (off && gas()) { st = 'drive'; hint(''); }
  } else if (st === 'drive') {
    if ((key.s || key.arrowdown) && !self) v = Math.max(0, v - 40 * dt); else if (wantGo) v = v > vmax ? Math.max(vmax, v - 34 * dt) : Math.min(vmax, v + (flying ? lerp(30, 12, v / 92) : lerp(19, 7, v / 80)) * dt); else v = Math.max(0, v - (inP ? 11 : 13) * dt);
    if (S > sFin - 320) { const lim = Math.sqrt(Math.max(0, 2 * 9 * (sFin - S))); v = Math.min(v, lim + .2); }
    if (S < sCert) v = Math.min(v, Math.sqrt(2 * 5 * (sCert - S)) + .25);
    const was = S; S = Math.min(sFin, S + v * dt); 
    if (was < sCert && S >= sCert - .3) { S = sCert; st = 'certs'; certT = 0; v = 0; podFree = false; }
    // let go near a garage: pull in
    if (!wantGo && S > GS[0] - 16 && S < GS[10] + 2) { let g = GS.findIndex(s => s >= S - 1.5); if (g < 0) g = 10; if (g === lastG && g < 10 && S > GS[g] - .5) g++; startPark(g); }
    if (S >= sFin - .4) { st = 'podium'; finT = 0; v = 0; podFree = false; }
    const free = inP ? .8 : flying ? 0 : 4.6; D = damp(D, S > sFin - 90 ? PARK : clamp(sx * 1.35, -1, 1) * free, inP ? 2 : 2.4, dt); const ds = clamp(sx * 1.35, -1, 1) * free - D; steer = damp(steer, clamp(ds * .10 + curvAt(S) * 5, -.6, .6), 8, dt); yawX = damp(yawX, clamp(ds * .05, -.2, .2) * clamp(v / 8), 6, dt);
  } else if (st === 'certs') {
    certT += dt0; v = 0; steer = damp(steer, 0, 4, dt); yawX = damp(yawX, 0, 6, dt); if (certT > 1.1) garage('certs'); hint(certT > 1.8 ? HINTS.toSkills : ''); if (!gas()) podFree = true; if (gas() && podFree && certT > 1.2) { st = 'drive'; S = sCert + .4; garage(-1); hint(''); }
  } else if (st === 'parking') {
    tw += dt / from.T; const k = ease(tw); S = lerp(from.S, GS[G], 1 - (1 - clamp(tw)) ** 2); const pd = D; D = lerp(from.D, 4.2, k); yawX = damp(yawX, Math.sin(clamp(tw) * Math.PI) * .42, 8, dt); steer = damp(steer, Math.cos(clamp(tw) * Math.PI) * .5 * (tw < 1), 8, dt); v = tw < 1 ? Math.max(0, (GS[G] - from.S) / from.T * 2 * (1 - tw)) : 0; if (tw >= 1) { st = 'parked'; parkT = 0; held = false; }
  } else if (st === 'parked') {
    parkT += dt0; v = 0; steer = damp(steer, 0, 4, dt); yawX = damp(yawX, 0, 6, dt); D = damp(D, 4.2, 5, dt); const g = GARAGES[G]; if (parkT > .35) garage(G); hint(parkT > 1.8 ? (G === 10 ? HINTS.toCerts : HINTS.next) : ''); if (gas() && parkT > 1.1) { st = 'leaving'; tw = 0; lastG = G; say('x', ''); garage(-1); hint(''); }
  } else if (st === 'leaving') {
    tw += dt / 1.5; const k = ease(tw); D = lerp(4.2, 0, k); yawX = damp(yawX, -Math.sin(clamp(tw) * Math.PI) * .34, 8, dt); steer = -Math.sin(clamp(tw) * Math.PI) * .35; v = Math.min(4, v + 4 * dt); S += v * dt; if (tw >= 1) { st = 'drive'; G = -1; }
  }
  const acc = (v - (stepDrive.v || 0)) / Math.max(dt, .001); stepDrive.v = v; pitch = damp(pitch, clamp(acc * .0011, -.022, .016), 6, dt); roll = damp(roll, clamp(-curvAt(S) * v * .010 - yawX * .10, -.035, .035), 5, dt);
  placeCar(car, S, D, dt, yawX); if (st !== 'lights') car.show(String(Math.round(v * 3.6)), 'km/h');
  // blocks
  sSk.forEach((s, w) => { if (hitW < w && S + 2.7 > s && S < s + 30 && st === 'drive') { hitW = w; slowT = 1.5; shake = 1; at(s, D, o2); const T = new V3(o2.tx, 0, o2.tz), Rt = new V3(-o2.tz, 0, o2.tx); for (const b of blocks) if (b.w === w) { const off = b.d - D, near = Math.exp(-off * off * .06), up = b.p.y - o2.y; b.live = 1; b.v.copy(T).multiplyScalar(v * (.35 + .5 * near) * rr(.8, 1.15)).addScaledVector(Rt, off * rr(1.2, 2.6)).add(new V3(0, rr(2, 6.5) * (near + .25) + up * 1.6, 0)); b.a.set(rr(-5, 5), rr(-4, 4), rr(-5, 5)).multiplyScalar(near + .3); }
    for (let i = 0; i < 150; i++) dust.emit(o2.x + rr(-1, 1) + Rt.x * rr(-4, 4), o2.y + rr(.1, 2), o2.z + rr(-1, 1) + Rt.z * rr(-4, 4), T.x * v * rr(.1, .8) + rr(-3, 3), rr(.5, 5), T.z * v * rr(.1, .8) + rr(-3, 3), rr(.7, 1.9), rr(.10, .34)); for (let i = 0; i < 120; i++) spark.emit(o2.x, o2.y + rr(.1, .7), o2.z, T.x * v * rr(.3, 1) + rr(-6, 6), rr(1, 8), T.z * v * rr(.3, 1) + rr(-6, 6), rr(.4, 1.1), rr(.02, .05)); } });
  let any = 0; for (const b of blocks) if (b.live) { any = 1; b.v.y -= 9.8 * dt; b.p.addScaledVector(b.v, dt); const f = b.a.length() * dt; if (f > 1e-5) b.q.premultiply(tq.setFromAxisAngle(V.copy(b.a).normalize(), f)); const y = at(b.s, 0, o2).y + .32; if (b.p.y < y) { b.p.y = y; b.v.y *= -.32; b.v.x *= .7; b.v.z *= .7; b.a.multiplyScalar(.7); if (b.v.lengthSq() < .4) b.live = 0; } } if (any) poseBlocks();
  for (const b of blocks) if (b.mesh) { const q = sSk[b.w] - S; b.mesh.visible = q < 680 && q > -260; }
  // spray and sparks from the car
  if (false) { const n = Math.min(10, v * dt * .55 + Math.random()), T = o1; for (let i = 0; i < n; i++) { const s = Math.random() < .5 ? -1 : 1; mist.emit(car.g.position.x - T.tx * 2.0 - T.tz * s * .75, car.g.position.y + .15, car.g.position.z - T.tz * 2.0 + T.tx * s * .75, T.tx * v * .34 + rr(-1, 1), rr(.8, 2.6), T.tz * v * .34 + rr(-1, 1), rr(.7, 1.5), rr(.22, .5)); } if (v > 50 && Math.random() < dt * 14) for (let i = 0; i < 7; i++) spark.emit(car.g.position.x - T.tx * 1.2, car.g.position.y + .05, car.g.position.z - T.tz * 1.2, T.tx * v * .3 + rr(-3, 3), rr(.6, 3.6), T.tz * v * .3 + rr(-3, 3), rr(.3, .8), rr(.016, .034)); }
  tail.intensity = v < (stepDrive.lv || 0) - .02 ? 12 : 4; stepDrive.lv = v;
  // doors roll up as you come near
  doors.forEach((d, i) => { const near = Math.abs(car.g.position.x - gx(i)) < (st === 'parked' || st === 'parking' ? (i === G ? 99 : 5) : 15) ? .06 : .62; d.userData.k = damp(d.userData.k, near, 3.2, dt0); d.scale.y = d.userData.k; });
  for (const o of sets) o.visible = Math.abs(car.g.position.x - o.userData.x) < (st === 'parked' ? 5 : 34); for (const o of ROOMS) if (o.body) { const q = Math.abs(car.g.position.x - o.grp.userData.x); o.body.visible = q < 9; for (const m of o.far) m.visible = q < 13; if (q < 26) o.need?.(); }
  const ins = inside(); for (const k in PAV) PAV[k].grp.visible = ins === k; podium.visible = st === 'podium' || (st === 'end' && endT < 2) || (st === 'drive' && S > sFin - 420); CONTACT.grp.visible = st === 'end' && endT > 1.5; mediaTick(); words(flying, nw, dw, inP); $('spd').style.opacity = st === 'drive' && !flying ? 1 : 0; $('kmh').textContent = Math.round(v * 3.6);
  camera(dt0, flying, dw);
}
function startPark(g) { G = g; from = { S, D, T: clamp((GS[g] - S) / Math.max(3, v * .55), 1.5, 3) }; st = 'parking'; tw = 0; hint(''); }
function words(fly, nw, dw, inP) {
  if (st !== 'drive') return;
  if (S > sOfX150 - 20 && S < GS[0] - 14) { talk('pit', PLACES.pit); hint(''); } else if (inP && S < GS[10] + 4) { let g = GS.findIndex(s => s >= S - 2); if (g < 0) g = 10; say('near' + g, `<h2>${esc(GARAGES[g].n)}</h2><p>${esc(GARAGES[g].big)} ${esc(GARAGES[g].sub)}</p>`, { c: GARAGES[g].c }); hint(HINTS.pit); } else if (S > GS[10] + 4 && S < sCert) { talk('nc', PLACES.toCerts, { c: ROOMC.certs }); hint(''); } else if (S >= sCert && S < sSk[0] - 60) { talk('sk', PLACES.skills, { c: ROOMC.skills }); hint(v < 2 ? holdHint() : ''); }
  else if (hitW >= 0 && S < sSk[hitW] + 150 && S > sSk[hitW] - 3) say('w' + hitW, `<h2>${SKILLS[hitW][0]}</h2><p>${SKILLS[hitW][1].join(', ')}.</p>`, { c: ROOMC.skills }); else if (hitW >= 0 && hitW < 4 && S >= sSk[hitW] + 150 && S < sSk[hitW + 1] - 25) talk('nx' + hitW, ['Next, ' + SKILLS[hitW + 1][0], ''], { c: ROOMC.skills }); else if (fly && S > sFly + 40 && S < sFly + 520) talk('lap', PLACES.lap, { top: true }); else if (S < sOfX150 && S > 6 && S < 90) { say('q', ''); hint(''); } else { say('q' + (S > 2000), ''); if (!fly && S < PL - 300) hint(v < 2 ? holdHint() : ''); else hint(''); }
}
function camera(dt, fly, dw) {
  at(S, D, o1); const T = V2.set(o1.tx, o1.ty, o1.tz), sp = clamp(v / 78), P = car.g.position; let k = 7, fov = lerp(42, 64, sp), lx = sx * .55, vis = 0;
  if (st === 'lights') cockpit = 1; else if (st === 'drive' && S > sFly + 60 && S < sLand + 180) cockpit = Math.min(1, cockpit + dt * .7); else if (st === 'drive' && S > 26) cockpit = Math.max(0, cockpit - dt * .75);
  const back = lerp(5.4, 6.4, sp), hh = 1.62 - sy * .5; let px = P.x - T.x * back, py = P.y + hh, pz = P.z - T.z * back, qx = P.x + T.x * 7, qy = P.y + .95, qz = P.z + T.z * 7;
  const rx = -T.z, rz = T.x, side = -sx * 1.1; px += rx * side; pz += rz * side;
  const pz0 = ease(S, sOfX150 - 10, GS[0] - 40) * (1 - ease(S, GS[10] - 4, GS[10] + 8)); if (pz0 > 0) { px += rx * -1.0 * pz0; pz += rz * -1.0 * pz0; qx += rx * 3.6 * pz0; qz += rz * 3.6 * pz0; qy += .55 * pz0; }
  const tk = ease(S, GS[10] + 6, GS[10] + 22) * (S <= sCert ? 1 : 0); if (tk > 0) { qx = lerp(qx, -46, tk); qy = lerp(qy, 3.4, tk); qz = lerp(qz, 1.6, tk); }
  const roomView = r => { inLight.color.setHex(r.real ? 0xf2f6ff : 0xffe2c4); const A = innerWidth / innerHeight, nar = A < 1, q = r.sc || 1, m = r.grp.matrixWorld; V4.set(sx * .55, 1.72 - sy * .22, -.5).applyMatrix4(m); L4.set(sx * .05, nar ? -.35 : r.real ? 1.04 : 1.52, -5.05).applyMatrix4(m); inLight.position.set(-2.1, 3.05, -1.5).applyMatrix4(m); inLight.target.position.set(.1, .7, -5.05).applyMatrix4(m); inPow = (q > 1 ? 46 : r.real ? 15 : 17) * Math.pow(q, 1.7); return nar ? 2 * Math.atan(1.95 / A / 4.55) * 57.3 : clamp(2 * Math.atan(3.0 / A / 4.55) * 57.3, 43, 60); };
  const inRoom = (r, a = 1) => { const f = roomView(r); px = lerp(px, V4.x, a); py = lerp(py, V4.y, a); pz = lerp(pz, V4.z, a); qx = lerp(qx, L4.x, a); qy = lerp(qy, L4.y, a); qz = lerp(qz, L4.z, a); fov = lerp(fov, f, a); }; let inPow = 0;
  
  if (dw < 150) { const a = ease(150 - dw, 0, 110); py -= .55 * a; }
  if (slow < .8) { const a = 1 - slow; px += rx * 2.2 * a; pz += rz * 2.2 * a; py += .4 * a; }
  if ((st === 'parking' && tw > .5) || st === 'parked') { ROOMS[G].grp.updateMatrixWorld(); inRoom(ROOMS[G]); k = 2.6; }
  if (st === 'leaving') k = 3.2;
  const f = 0; world.fog.density = .00055; world.userData.dome.material.uniforms.dens.value = 1 - f * .7; trace.visible = f > .02; if (st === 'drive') world.environmentIntensity = .46; for (const o of heavy) o.visible = f < .6; trace.material.uniforms.a.value = f; let ci = 0; if (f > 0) { let b = 1e12; for (let i = 0; i < N; i += 2) { const q = (xy[i * 2] - P.x) ** 2 + (xy[i * 2 + 1] + P.z) ** 2; if (q < b) { b = q; ci = i; } } trace.material.uniforms.e.value = cs[ci]; const X = tx0 + nx * tst / 2, Z = -(ty0 + ny * tst / 2), ar = clamp(innerWidth / innerHeight, .5, 2); px = lerp(px, X + 260 + sx * 160, f); py = lerp(py, 1500 / Math.min(1, ar * .8) * .92, f); pz = lerp(pz, Z + 1250, f); qx = lerp(qx, X + 40, f); qy = lerp(qy, 0, f); qz = lerp(qz, Z + 60, f); fov = lerp(fov, 46, f); k = lerp(7, 60, f); }
  if (st === 'podium') { const a = ease(finT, 0, 2.6), c = ease(finT, 2.2, 4.4), nar = innerWidth < innerHeight; px = lerp(lerp(P.x + 7, 58, a), 52.2, c) + sx * .7; py = lerp(lerp(P.y + 1.9, 2.8, a), 2.7, c) - sy * .2; pz = lerp(lerp(P.z, 29, a), 25.6, c); qx = lerp(lerp(P.x - 6, 54, a), 52, c); qy = nar ? .6 : lerp(2.2, 2.75, c); qz = 12.7; fov = nar ? 58 : lerp(46, 40, c); k = 5; }
  if (st === 'end') { const a = ease(endT, 0, 5.4), nar = innerWidth < innerHeight; px = lerp(52, -62, a) + sx * .5; py = lerp(2.7, 2.3, a) + Math.sin(a * Math.PI) * 26 - sy * .2; pz = lerp(25.6, 24, a); qx = lerp(-40, -134, a); qy = lerp(3, nar ? -4 : 15, a); qz = lerp(20, 66, ease(a, 0, .8)); fov = lerp(48, nar ? 62 : 46, a); k = 5; if (endT > 2) { car.g.position.set(-77.2, .02, 25.0); car.g.rotation.set(0, -.75, 0); inLight.position.set(-60, 5.5, 18.5); inLight.target.position.set(-73, 1.8, 28.8); inPow = 260; } }
  const ins = inside(); if (ins) { inRoom(PAV[ins]); k = 2.6; } if (ins !== wasIn) { snapCam = true; fin.uniforms.dark.value = 1; if (ins) { inLight.intensity = inPow; world.environmentIntensity = .22; } wasIn = ins; }
  { const on = inPow > 0, ev = world.userData.env[on && st !== 'end' && st !== 'podium' ? 1 : 0]; if (world.environment !== ev) world.environment = ev; inLight.intensity = on ? damp(inLight.intensity, inPow, 3, dt) : damp(inLight.intensity, 0, 5, dt); if (st !== 'drive' || !(S > sFly && S < sLand)) world.environmentIntensity = damp(world.environmentIntensity, on && st !== 'end' ? .22 : .46, 3, dt); }
  if (snapCam) { cPos.set(px, py, pz); cLook.set(qx, qy, qz); cFov = fov; } else { const kk = f > .01 ? 1 - Math.exp(-k * dt) : 1 - Math.exp(-k * dt), carry = st === 'drive' || st === 'leaving'; if (carry && f < .01) { cPos.x += T.x * v * dt * slow; cPos.y += T.y * v * dt * slow; cPos.z += T.z * v * dt * slow; cLook.x += T.x * v * dt * slow; cLook.y += T.y * v * dt * slow; cLook.z += T.z * v * dt * slow; } cPos.lerp(V.set(px, py, pz), kk); cLook.lerp(V.set(qx, qy, qz), kk * (carry ? 1.1 : 1) > 1 ? 1 : kk); cFov = damp(cFov, fov, 4, dt); }
  shake = Math.max(0, shake - dt * 1.8); const j = (shake * .10 + sp * sp * .012) * (f > .01 ? 0 : 1); cam.position.copy(cPos); L.copy(cLook); cam.fov = cFov;
  { const on = st === 'lights' || st === 'drive' && S > sFly && S < sLand + 260; if (cockpit < .02 || snapCam) lapV = on ? 1 : 0; tcam ||= (() => { let o = 0; car.body.traverse(q => { if (q.isMesh && q.material.name === 'tcam') o = q; }); return o || { visible: true }; })(); tcam.visible = !(cockpit > .05 && lapV > .5); }
  { const u = st === 'lights' ? .40 : 0; seatUp = snapCam ? u : damp(seatUp, u, 1.6, dt); }
  if (cockpit > 0) { const c = placeSeat(car, V, L2), a = ease(cockpit); { const e = 1 - .85 * ease(lapV); L2.x += rx * lx * 3 * e; L2.z += rz * lx * 3 * e; } cam.position.lerp(c.p, a); cam.position.y += Math.sin(a * Math.PI) * 1.1; L.lerp(L2, a); cam.fov = lerp(cam.fov, lerp(74, 2 * Math.atan(.364 * clamp(1.35 * innerHeight / innerWidth, 1, 2.1)) * 57.2958, ease(lapV)), a); vis = 0; } { const near = cockpit > .35, on = !near || lapV > .5; car.hel.visible = false; if (car.ob.on !== on || car.ob.near !== near) { car.ob.on = on; car.ob.near = near; car.ob.set(on, near); if (on) car.ob.tick(1, steer, v, U.t.value, clamp(S / PL), car.msg); } if (on) car.ob.tick(dt, steer, v, U.t.value, clamp(S / PL), car.msg); }
  cam.position.x += (Math.random() - .5) * j; cam.position.y += (Math.random() - .5) * j; if (!fly && st === 'drive') cam.position.y = Math.max(cam.position.y, P.y + .35); cam.lookAt(L); if (cockpit <= 0 && st === 'drive' && f < .01) cam.rotateZ(clamp(curvAt(S) * v * .012, -.06, .06)); cam.near = cockpit > .02 ? .12 : st === 'drive' ? .35 : .15; cam.updateProjectionMatrix(); snapCam = false;
  const vc = vigT > 0 ? ease(vigT) : 0; fin.uniforms.vis.value = 0; fin.uniforms.v.value = f > .01 ? 0 : clamp((v - 14) / 60) * .32; fin.uniforms.dark.value = Math.max(0, fin.uniforms.dark.value - dt * 2.8); { const c = clock(), e = CUT[st]; if (e && c < e) fin.uniforms.dark.value = Math.max(fin.uniforms.dark.value, ease(c, e - .38, e)); }
}
let vigT = 0;
function stepEnd(dt) {
  if (st === 'podium') { finT += dt; if (finT > 4.2) garage('podium'); if (finT > .8 && finT < 9 && Math.random() < dt * 60) for (let i = 0; i < 4; i++) conf.emit(rr(46.5, 57.5), rr(5.6, 7), rr(12.4, 15.5), rr(-1, 1), rr(-.4, .8), rr(-.6, 1.4), rr(4, 7), rr(.05, .09)); hint(finT > 5.5 ? HINTS.toTalk : ''); if (!gas()) podFree = true; if (gas() && podFree && finT > 4.6) { st = 'end'; endT = 0; hint(''); garage(-1); } }
  else if (st === 'end') { endT += dt; if (endT > 5.6) garage('end'); hint(''); }
}
/* ---------- frame ---------- */
let last = performance.now(), slowF = 0, fastF = 0, nf = 0;
let dry = false;
let fno = 0, failed = false, castG = -9;
// shadows and the road reflection are redrawn only when something in them can have changed or can be seen
function light2(sc, y) {
  fno++; const cut = sc === world && snapCam || light2.sc !== sc || light2.st !== st || light2.full; light2.full = TEST && !window.OPT; light2.sc = sc; light2.st = st;
  if (sc === studio) { ST.key.shadow.needsUpdate = cut || fno % 2 === 0; if (cut || fno % 2) mirror(sc, y); return; }
  const up = false, shut = (st === 'parked' && parkT > 1.2) || (inside() !== '' && certT > 1.6), still = shut || (st === 'podium' && finT > 5) || (st === 'end' && endT > 6.5) || ((st === 'lights' || st === 'drive') && v < .05);
  sun.shadow.needsUpdate = cut || !(up || shut) && (!still || fno % 6 === 1);
  const open = st === 'drive' && S > sPitEnd + 30 && S < sFin - 90 && !light2.full;
  inLight.shadow.needsUpdate = cut || inLight.intensity > .4 && (!still || fno % 2 === 0);
  const r = roomNow(); if (castG !== r || !light2.set) { light2.set = ready; castG = r; ROOMS.forEach(q => setCast(q, q === r)); inLight.shadow.needsUpdate = true; }
  if (!open)  if (cut || r && r.real && shut && fno % 2 || !shut && (up ? fno % 8 === 0 : v > 5 || st === 'end' || st === 'podium' ? !still || fno % 3 === 0 : fno % 2)) if (cut || st !== 'drive' || fno % 4 === 0) mirror(sc, y);
}
const setCast = (q, on) => { if (!q.cast) { q.cast = []; q.grp.traverse(o => { if (o.isMesh && o.castShadow) q.cast.push(o); }); } for (const o of q.cast) o.castShadow = on; };
function frame(dt) {
  U.t.value += dt; wheelT = Math.max(0, wheelT - dt); sx = damp(sx, mx, 6, dt); sy = damp(sy, my, 6, dt); if (ready) fw.userData.turn(U.t.value * .035); const f = $('cur').querySelector('.f'); f.style.strokeDashoffset = 113 * (1 - (st === 'intro' ? intro : gas() ? 1 : 0));
  let sc = world, y = 0; if (st === 'intro') { stepIntro(dt); sc = studio; if (st !== 'intro') { sc = world; stepDrive(0); } } else { stepEnd(dt); stepDrive(dt); }
  if (sc === world) document.body.classList.remove('first');
  if (sc === world) { const P = car.g.position; y = P.y + .02; sun.target.position.set(st === 'end' ? cam.position.x : P.x, P.y, st === 'end' ? cam.position.z : P.z); { const a = V4.set(0, 1, 0).cross(SUN).normalize(), b = L4.copy(SUN).cross(a), q = 92 / 2048 * 4, T = sun.target.position; for (const e of [a, b]) { const d = T.dot(e); T.addScaledVector(e, Math.round(d / q) * q - d); } } sun.position.copy(sun.target.position).addScaledVector(SUN, 110); }
  { const t = st === 'drive' && S > sPitEnd && S < sLand ? 0 : 1; SUNG.value = snapCam ? t : damp(SUNG.value, t, 1.5, dt); sun.intensity = lerp(2.1, 3.3, SUNG.value); }
  if (snapCam || sc !== frame.sc) snapFx = true; frame.sc = sc; if (TEST && window.FREE) { const F = window.FREE; V.set(...F.p); L.set(...F.l); (sc === studio ? ST.car.g : car.g).updateMatrixWorld(); (sc === studio ? ST.car.g : car.g).localToWorld(V); (sc === studio ? ST.car.g : car.g).localToWorld(L); cam.position.copy(V); cam.lookAt(L); cam.fov = F.f; cam.updateProjectionMatrix(); fin.uniforms.v.value = 0; } focus(dt, sc); if (dry) return; screenTick(); R.info.reset(); rp.scene = sc; light2(sc, y); bloom.strength = sc === studio ? (intro < .62 ? .05 : .30) : roomNow() && st !== 'leaving' ? .10 : lerp(.16, .36, SUNG.value); R.toneMappingExposure = lerp(1.05, 1.22, fin.uniforms.day.value); if (tail) tail.intensity *= lerp(1, .035, fin.uniforms.day.value); comp.render(dt);
}
/* ---------- loop, with quality that follows the machine ---------- */
let t0L = 0, good = 0; const bad = {}, FT = []; let settled = false;
function loop(now) {
  requestAnimationFrame(loop); const raw = (now - last) / 1000; last = now; if ($('read').classList.contains('on')) return;
  if (settled && raw < .25) { t0L += raw; if (t0L > .8 && FT.push(raw) >= 45) { // the middle value, so one hiccup never lowers the picture
    const md = FT.sort((a, b) => a - b)[22]; FT.length = 0; const floor = TOUCH ? LV.length - 1 : md > 1 / 25 ? LV.length - 1 : 3;
    if (md > 1 / 54 && lv < floor) { const b = bad[lv] ||= { n: 0 }; b.n++; b.t = now; good = 0; t0L = 0; level(Math.min(floor, lv + (md > 1 / 26 ? 2 : 1))); }
    else if (md < 1 / 56 && ++good >= 5 && lv > (md < 1 / 95 ? 1 : TOP) && LV[lv][0] < NAT) { const b = bad[lv - 1]; if (!b || b.n < 3 && now - b.t > 20000 * b.n) { good = 0; t0L = 0; level(lv - 1); } }
  } }
  frame(Math.min(raw, .05));
}
introStart = U.t.value; cam.position.set(0, 1.2, 5);
for (const l of [ST.key]) l.shadow.autoUpdate = false;
bar(.94); await Y(1);
tidy(studio); let ok2 = TEST; studio.traverse(o => { if (o.isLight) o.layers.enable(RL); });
const prep = async (list, wait) => { const ps = []; for (const o of list) { const t = R.getRenderTarget(); R.setRenderTarget(comp.renderTarget1); try { ps.push(R.compileAsync(o, cam, studio)); } catch (_) {} R.setRenderTarget(t); if (!wait) await Y(); } await Promise.race([Promise.all(ps).catch(() => 0), new Promise(r => setTimeout(r, 15000))]); };
const later = []; if (!TEST) { ST.car.g.visible = carSet.visible = ST.cb.visible = ST.hel.visible = false; const first = [], seen0 = new Set(); studio.traverse(o => { if (!o.isMesh && !o.isPoints) return; let v = true; for (let q = o; q; q = q.parent) if (!q.visible) v = false; const k = (o.material.uuid || '') + (o.isInstancedMesh || ''); if (v) { if (!seen0.has(k)) first.push(o); seen0.add(k); } else later.push(o); }); await prep(first, true); snapCam = true; frame(.001); }
window.RP = R; bar(1); snapCam = true; frame(.001); snapCam = true;
$('load').classList.add('gone'); if (!TEST) requestAnimationFrame(t => { last = t; introStart = U.t.value; loop(t); }); document.body.dataset.open = 1;

/* ================= everything below is built while the opening is already on screen ================= */
await Y(1);
if (!TEST) { await prep(later); const A = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType, samples: TOUCH ? 2 : 4 }), wc = new THREE.PerspectiveCamera(40, 1, .1, 99), lt = []; wc.position.set(0, 2, 9); wc.lookAt(0, 1, 0); wc.layers.set(6); studio.traverse(o => { if (o.isLight) { lt.push(o); o.layers.enable(6); } });
  for (let i = 0; i < later.length; i += 10) { const part = later.slice(i, i + 10), hid = [], fc = part.map(o => o.frustumCulled); part.forEach(o => { o.layers.enable(6); o.frustumCulled = false; for (let q = o; q; q = q.parent) if (!q.visible) { hid.push(q); q.visible = true; } }); try { R.setRenderTarget(A); R.render(studio, wc); } catch (e) { console.warn(e); } R.setRenderTarget(null); hid.forEach(q => q.visible = false); part.forEach((o, k) => { o.layers.disable(6); o.frustumCulled = fc[k]; }); await Y(1); }
  lt.forEach(o => o.layers.disable(6)); A.dispose(); ok2 = true; document.body.dataset.car = 1; }
let WB; try { const r = await pWorld; WB = r[1]; Object.assign(W, own(r, 'b')); Object.assign(W, own(await pGar, 'g')); await Promise.all(wait); } catch (e) { failed = true; throw e; }
BUF = WB; const TRK = W.trk, TER = W.ter; await Y();

{
  const { o, w, h } = W.sky, s = new Uint8Array(BUF, o, w * h * 4), d = new Uint16Array(w * 2 * h * 4), H = THREE.DataUtils.toHalfFloat;
  const want = Math.atan2(EVE.z, EVE.x) / (2 * Math.PI) + .5, sh = Math.round((want - .0557) * w);
  for (let y = 0; y < h * 2; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4; let r, g, b;
    if (y < h) { const k = y / h, m = .16 * (1 - k) + .03; r = m * .9; g = m * .85; b = m * .9; }
    else { const j = ((h * 2 - 1 - y) * w + ((x - sh) % w + w) % w) * 4, e = 2 ** (s[j + 3] - 136); r = s[j] * e; g = s[j + 1] * e; b = s[j + 2] * e; const l = Math.min(1, r); r *= .80 + .5 * l; g *= .66 + .22 * l; b *= .74; }
    d[i] = H(Math.min(r, 60)); d[i + 1] = H(Math.min(g, 60)); d[i + 2] = H(Math.min(b, 60)); d[i + 3] = H(1);
  }
  const t = new THREE.DataTexture(d, w, h * 2, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping; t.mapping = THREE.EquirectangularReflectionMapping; t.needsUpdate = true;
  const big = (d, w, h, k) => { const W = w * k, H2 = h * k, o = new Uint16Array(W * H2 * 4), a = new Uint32Array(d.buffer, d.byteOffset, d.length / 2), b = new Uint32Array(o.buffer); for (let y = 0; y < H2; y++) { const q = (y / k | 0) * w; for (let x = 0; x < W; x++) { const i = (q + (x / k | 0)) * 2, j = (y * W + x) * 2; b[j] = a[i]; b[j + 1] = a[i + 1]; } } const n = new THREE.DataTexture(o, W, H2, THREE.RGBAFormat, THREE.HalfFloatType); n.minFilter = n.magFilter = THREE.LinearFilter; n.wrapS = THREE.RepeatWrapping; n.mapping = THREE.EquirectangularReflectionMapping; n.needsUpdate = true; return n; }, one = (d, w, h) => { const q = big(d, w, h, Math.max(1, Math.round(1024 / w))), e = pm.fromEquirectangular(q).texture; q.dispose(); return e; };
  const pm = new THREE.PMREMGenerator(R); const envEve = one(d, w, h * 2), dd = new Uint16Array(256 * 128 * 4); for (let y = 0; y < 128; y++) for (let x = 0; x < 256; x++) { const i = (y * 256 + x) * 4, k = (y - 63.5) / 64, u = clamp(k); const c = k > 0 ? [lerp(1.75, .42, Math.pow(u, .45)), lerp(1.75, .66, Math.pow(u, .45)), lerp(1.75, 1.08, Math.pow(u, .5))] : [.36, .32, .22]; c.forEach((v, q) => dd[i + q] = H(v * 1.05)); dd[i + 3] = H(1); }
  const td = new THREE.DataTexture(dd, 256, 128, THREE.RGBAFormat, THREE.HalfFloatType); td.minFilter = td.magFilter = THREE.LinearFilter; td.mapping = THREE.EquirectangularReflectionMapping; td.needsUpdate = true; const envDay = one(dd, 256, 128); world.userData.env = [envDay, envEve]; world.environment = envDay; world.environmentIntensity = .46;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(5000, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: { m: { value: t }, f: { value: FOG }, dens: { value: 1 }, gl: SUNG },
    vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: `varying vec3 d;uniform sampler2D m;uniform vec3 f;uniform float dens,gl;float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n2(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h2(i),h2(i+vec2(1,0)),q.x),mix(h2(i+vec2(0,1)),h2(i+1.),q.x),q.y);}void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 c=mix(vec3(.52,.71,.90),vec3(.085,.27,.68),pow(clamp(y*1.3,0.,1.),.50));float s=max(dot(n,vec3(${SUN.x},${SUN.y},${SUN.z})),0.);c+=vec3(1.,.95,.85)*(pow(s,24.)*.10+pow(s,1800.)*8.);vec2 p=n.xz/(y+.18)*vec2(1.1,3.2);float w=n2(p)*.5+n2(p*2.3)*.3+n2(p*5.1)*.2;c=mix(c,vec3(.86,.91,.95),smoothstep(.60,.92,w)*.22*smoothstep(.03,.25,y));c=mix(c,f*1.18,1.-smoothstep(-.02,.09,n.y));gl_FragColor=vec4(c,1.);}`
  })); dome.frustumCulled = false; dome.renderOrder = -10; dome.layers.enable(RL); world.add(dome); world.userData.dome = dome;
}
const PADD = []; const mRoad = std({ color: 0xffffff, roughness: .93, normalMap: tAN, normalScale: N2(.55) }); mRoad.onBeforeCompile = s => { s.uniforms.uA = { value: tA }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying vec2 vO;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;vO=uv;vNormalMapUv=vW.xz*.42;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying vec2 vO;uniform sampler2D uA;').replace('#include <color_fragment>', 'vec3 a1=texture2D(uA,vW.xz*.42).rgb,a2=texture2D(uA,vW.xz*.043+.31).rgb,a3=texture2D(uA,vec2(vO.x*.004,vO.y*.11)).rgb;float tr=a1.r*.7+a2.r*.3;diffuseColor.rgb=vec3(.160,.138,.116)*pow(tr*1.75,1.25)*mix(.90,1.10,a2.b);float ln=abs(vO.y+1.6*sin(vO.x*.011));diffuseColor.rgb*=1.-.17*exp(-pow((ln-.95)/.62,2.))*step(-60.,vO.x)*smoothstep(.2,.6,a3.r+.25);'); };
await Y();
/* ---------- track, built from measured Suzuka data ---------- */
const N = TRK.n, xy = f32(TRK.xy, N * 2), hz = f32(TRK.h, N), wR = f32(TRK.wr, N), wL = f32(TRK.wl, N);
const c3 = i => { i = (i % N + N) % N; return [xy[i * 2], hz[i], -xy[i * 2 + 1]]; };
const tn = [], cv = [], cs = [0];
await Y();
for (let i = 0; i < N; i++) { const a = c3(i - 2), b = c3(i + 2), l = Math.hypot(b[0] - a[0], b[2] - a[2]); tn.push([(b[0] - a[0]) / l, (b[2] - a[2]) / l]); const p = c3(i), q = c3(i + 1); cs.push(cs[i] + Math.hypot(q[0] - p[0], q[2] - p[2])); }
await Y();
for (let i = 0; i < N; i++) { const a = tn[(i - 5 + N) % N], b = tn[(i + 5) % N]; cv.push(a[0] * b[1] - a[1] * b[0]); } // >0 turns right
const LEN = cs[N], inPit = i => Math.abs(c3(i)[0]) < 338 && Math.abs(c3(i)[2] - 20) < 3;
function ribbon(o0, o1, y, mt, test, uvs = 1) {
  const p = [], id = [], uv = [];
  for (let i = 0; i <= N; i++) { const j = i % N, c = c3(j), t = tn[j], a = o0(j), b = o1(j); for (const o of [a, b]) { p.push(c[0] - t[1] * o, c[1] + y, c[2] + t[0] * o); uv.push(cs[i] * uvs, o * uvs); } if (i < N && test(j)) id.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals();
  if (g.attributes.normal.getY(id[0]) < 0) { for (let k = 0; k < id.length; k += 3) [id[k], id[k + 1]] = [id[k + 1], id[k]]; g.setIndex(id); g.computeVertexNormals(); }
  const m = new THREE.Mesh(g, mt); m.receiveShadow = true; world.add(m); return m;
}
for (let i = 0; i < N; i++) { const x = Math.abs(c3(i)[0]); if (inPit(i)) { const k = ease(338 - x, 0, 60); wR[i] = lerp(wR[i], 7.6, k); wL[i] = lerp(wL[i], 7.6, k); } }
const out = i => !inPit(i), wr = i => wR[(i + N) % N], wl = i => wL[(i + N) % N];
await Y();
ribbon(i => -wl(i), i => wr(i), .02, mRoad, () => true);
const line = std({ color: C(.74, .73, .70), roughness: .6 }); line.polygonOffset = true; line.polygonOffsetFactor = -3; line.polygonOffsetUnits = -6; ribbon(i => -wl(i), i => -wl(i) + .2, .035, line, () => true); ribbon(i => wr(i) - .2, i => wr(i), .035, line, () => true);
await Y();
{
  // pit straight slab
  const Q = [[242, 12.7], [150, 3.5], [112, -1.6], [-24, -1.6], [-60, 3.5], [-150, 3.5], [-222, 12.7]], sh = new THREE.Shape(Q.map(q => new THREE.Vector2(q[0], -q[1]))), g = new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), 20 - p.getZ(i)); const sl = new THREE.Mesh(g, mRoad); sl.position.y = .016; sl.receiveShadow = true; world.add(sl);
  { const nxp = 30, nzp = 10, pg = new THREE.PlaneGeometry(168, 44, nxp, nzp).rotateX(-Math.PI / 2), pp = pg.attributes.position, pu = pg.attributes.uv; PADD.push([pg, pp, pu]); }
  const P = [], X = [], seg = (a, b, w = .07) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l * w, nz = (b[0] - a[0]) / l * w, k = P.length / 3; P.push(a[0] + nx, .04, a[1] + nz, a[0] - nx, .04, a[1] - nz, b[0] + nx, .04, b[1] + nz, b[0] - nx, .04, b[1] - nz); X.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); };
  seg([236, 12.5], [149, 3.8]); seg([149, 3.8], [112, -1.3]); seg([112, -1.3], [80, -1.3]); seg([82, 4.75], [-19, 4.75]); seg([-60, 3.8], [-149, 3.8]); seg([-149, 3.8], [-213, 12.5]); seg([146, 9.4], [-112, 9.4]); const L = new THREE.BufferGeometry(); L.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); L.setAttribute('uv', new THREE.Float32BufferAttribute(P.flatMap((v, i) => i % 3 === 1 ? [] : [v]), 2)); L.setIndex(X); L.computeVertexNormals(); if (L.attributes.normal.getY(0) < 0) { L.setIndex(X.map((v, i) => X[i % 3 === 1 ? i + 1 : i % 3 === 2 ? i - 1 : i])); L.computeVertexNormals(); } const lm = new THREE.Mesh(L, line); lm.receiveShadow = true; world.add(lm);
}
const { nx, ny, x0: tx0, y0: ty0, st: tst, lo: tlo, hi: thi } = TER, th = new Uint16Array(BUF, TER.o, nx * ny);
const hAt = (x, z) => { const a = clamp((x - tx0) / tst, 0, nx - 1.01), b = clamp((-z - ty0) / tst, 0, ny - 1.01), i = a | 0, j = b | 0, u = a - i, v = b - j, q = (i, j) => tlo + th[j * nx + i] / 65535 * (thi - tlo); return lerp(lerp(q(i, j), q(i + 1, j), u), lerp(q(i, j + 1), q(i + 1, j + 1), u), v); };
await Y();
{
  const p = new Float32Array(nx * ny * 3), uv = new Float32Array(nx * ny * 2), id = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i, x = tx0 + i * tst, y = ty0 + j * tst; p.set([x, tlo + th[k] / 65535 * (thi - tlo), -y], k * 3); uv.set([x, -y], k * 2); if (i < nx - 1 && j < ny - 1) id.push(k, k + 1, k + nx, k + 1, k + nx + 1, k + nx); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals();
  const m = std({ color: 0xffffff, map: tG, roughness: 1 }); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'vec3 q1=texture2D(map,vMapUv*.31).rgb,q2=texture2D(map,vMapUv*.021).rgb,q3=texture2D(map,vMapUv*.0037).rgb;float gg=clamp(.25+dot(q1,vec3(.3,.6,.1))*4.4+dot(q2,vec3(.3,.6,.1))*2.8,.4,1.7);diffuseColor.rgb=mix(vec3(.10,.125,.032),vec3(.21,.17,.06),clamp(q3.g*4.2-.25,0.,1.))*gg;'); };
  const t = new THREE.Mesh(g, m); t.receiveShadow = true; world.add(t);
}
await Y();
/* ---------- the circuit's surroundings, mapped section by section from a cockpit lap ---------- */
await Y();
const ROWS = ['yellow', 'blue', 'black', 'purple', 'navy', 'sky', 'mono', 'orange', 'maroon', 'green', 'tyre', 'tyred', 'armco', 'conc', 'plain', 'plain2'];
// from, to, barrier distance, ground, barrier, fence, bank height, crowd (b = seated on the bank, s = built stand), what grows on top
const LEFT = [[330, 620, 15, 'g', 'yellow', 1, 2, '', 'f'], [620, 700, 28, 'G', 'yellow', 1, 3, '', 'f'], [700, 850, 27, 'G', 'yellow', 1, 11, 's', 'f'], [850, 1040, 20, 'G', 'yellow', 1, 9, 'b', 'f'], [1040, 1110, 13, 'g', 'black', 1, 7, 'b', 'b'], [1110, 1180, 14, 'g', 'yellow', 0, 9, 'b', 'b'], [1180, 1300, 17, 'G', 'yellow', 0, 10, 'b', 'b'], [1300, 1450, 12, 'g', 'tyred', 1, 5, '', 'n'], [1450, 1610, 17, 'G', 'tyred', 1, 10, 's', 'b'], [1610, 1690, 17, 'G', 'black', 1, 8, 's', 'n'], [1690, 1800, 14, 'G', 'purple', 1, 10, 'b', 'n'], [1800, 1880, 11, 'g', 'armco', 1, 4, '', 'n'], [1880, 2130, 6.5, 'g', 'armco', 1, 1, '', 'n'], [2130, 2262, 6, 'g', 'navy', 1, 1, '', 'f'], [2262, 2400, 30, 'G', 'sky', 0, 1, '', 'a'], [2400, 2530, 23, 'G', 'sky', 1, 5, '', 'a'], [2530, 2740, 7, 'g', 'sky', 1, 4, '', 'n'], [2740, 2862, 8, 'g', 'black', 1, 2, '', 'f'], [2862, 2995, 14, 'g', 'mono', 0, 0, '', 'n'], [2995, 3260, 9, 'g', 'mono', 0, 0, '', 'f'], [3260, 3500, 9, 'g', 'mono', 0, 1, '', 'f'], [3500, 3770, 22, 'g', 'mono', 0, 1, '', 'a'], [3770, 4080, 24, 'g', 'orange', 0, 0, '', 'n'], [4080, 4180, 12, 'g', 'navy', 0, 6, '', 'a'], [4180, 4330, 6, 'g', 'navy', 0, 11, '', 'a'], [4330, 4480, 6, 'g', 'navy', 0, 6, '', 'n'], [4480, 4590, 6, 'g', 'armco', 1, 5, '', 'a'], [4590, 4720, 6, 'g', 'armco', 0, 9, '', 'a'], [4720, 4930, 9, 'g', 'purple', 1, 7, 'b', 'n'], [4930, 5060, 17, 'g', 'armco', 0, 11, 'b', 'a'], [5060, 5210, 12, 'g', 'maroon', 1, 6, 'b', 'n'], [5210, 5345, 8, 'g', 'maroon', 1, 5, '', 'n'], [5345, 5440, 12, 'g', 'maroon', 1, 9, 's', 'n'], [5440, 5520, 14, 'g', 'black', 1, 8, 's', 'n'], [5520, 5640, 15, 'T', 'tyre', 1, 11, 'b', 'n'], [5640, 5820, 12, 'g', 'green', 1, 10, 's', 'n']];
const RIGHT = [[330, 480, 10, 'g', 'green', 1, 0, '', 'n'], [480, 640, 16, 'g', 'green', 1, 0, '', 'n'], [640, 950, 26, 'g', 'yellow', 0, 0, '', 'n'], [950, 1170, 11, 'g', 'yellow', 1, 0, '', 'n'], [1170, 1300, 20, 'G', 'blue', 0, 0, '', 'n'], [1300, 1470, 14, 'G', 'blue', 1, 1, '', 'n'], [1470, 1660, 24, 'g', 'purple', 0, 0, '', 'n'], [1660, 1780, 10, 'g', 'tyred', 1, 1, '', 'n'], [1780, 1880, 15, 'g', 'purple', 1, 1, '', 'n'], [1880, 2060, 21, 'G', 'tyre', 1, 5, 'b', 'f'], [2060, 2130, 14, 'g', 'navy', 1, 5, 'b', 'a'], [2130, 2262, 12, 'g', 'navy', 0, 5, '', 'n'], [2262, 2340, 14, 'g', 'sky', 0, 11, '', 'n'], [2340, 2500, 20, 'g', 'sky', 0, 4, '', 'n'], [2500, 2560, 9, 'g', 'sky', 1, 3, '', 'n'], [2560, 2700, 6, 'g', 'sky', 0, 9, 'b', 'n'], [2700, 2770, 6, 'g', 'sky', 1, 8, '', 'n'], [2770, 2850, 6, 'g', 'armco', 0, 9, '', 'b'], [2850, 2900, 13, 'T', 'mono', 1, 7, 'b', 'a'], [2900, 2960, 14, 'T', 'mono', 1, 8, 's', 'a'], [2960, 3240, 13, 'g', 'mono', 0, 9, 's', 'n'], [3240, 3440, 14, 'g', 'mono', 0, 7, 'b', 'n'], [3440, 3620, 16, 'g', 'orange', 1, 3, '', 'f'], [3620, 3790, 20, 'g', 'orange', 1, 4, 'b', 'b'], [3790, 3960, 28, 'G', 'orange', 1, 8, 'b', 'b'], [3960, 4110, 26, 'G', 'navy', 1, 7, 'b', 'b'], [4110, 4330, 8, 'g', 'navy', 1, 5, '', 'a'], [4330, 4480, 7, 'g', 'conc', 0, 4, '', 'n'], [4480, 4730, 5.5, 'g', 'armco', 1, 7, 'b', 'n'], [4730, 4930, 6, 'g', 'armco', 1, 7, '', 'n'], [4930, 5070, 24, 'g', 'maroon', 1, 0, '', 'n'], [5070, 5220, 9, 'g', 'armco', 1, 0, '', 'n'], [5220, 5345, 8, 'g', 'maroon', 1, 0, '', 'n'], [5345, 5500, 16, 'g', 'black', 1, 0, '', 'n'], [5500, 5820, 13, 'g', 'maroon', 1, 0, '', 'n']];
// the start and finish straight, by distance along it: same pieces as the rest of the lap
const PITL = [[338, 256, 8, 'g', 'green', 1, 10, 's', 'n'], [256, -92, 8, 'g', 'green', 1, 11, 's', 'n'], [-92, -178, 8, 'g', 'green', 1, 0, '', 'n'], [-178, -340, 9, 'g', 'armco', 1, 2, '', 'f']], PITR = [[338, 246, 9.4, 'g', 'green', 1, 1, '', 'a'], [246, 79, 18, 'g', 'green', 1, 0, '', 'n'], [79, -17, 18, 'g', '', 0, 0, '', 'n'], [-17, -95, 27, 'g', 'green', 1, 0, '', 'n'], [-95, -215, 15, 'g', 'green', 1, 0, '', 'n'], [-215, -340, 9, 'g', 'green', 1, 2, '', 'f']];
const secs = [LEFT, RIGHT], sx0 = c3(0)[0], secAt = (sd, s) => { const X = sx0 + (s < LEN / 2 ? -s : LEN - s); if (Math.abs(X) < 338) for (const q of sd ? PITR : PITL) if (X <= q[0] && X > q[1]) return q; const T = secs[sd]; for (const q of T) if (s >= q[0] && s < q[1]) return q; return T[s < 400 ? 0 : T.length - 1]; };
// where the road passes over itself
let xU = 0, xL = 0; { let b = 1e9; for (let i = 0; i < N; i += 2) for (let j = i + 160; j < Math.min(N, i + N - 160); j += 2) { const q = (xy[i * 2] - xy[j * 2]) ** 2 + (xy[i * 2 + 1] - xy[j * 2 + 1]) ** 2; if (q < b) { b = q; xL = i; xU = j; } } }
await Y();
const half = [wl, wr], offs = [], bnk = [], room = [], kerbK = [[], []];
for (const sd of [0, 1]) {
  const sg = sd ? 1 : -1, O = new Float32Array(N), H = new Float32Array(N), L = new Float32Array(N);
  for (let i = 0; i < N; i++) { const q = secAt(sd, cs[i]); O[i] = q[2]; H[i] = q[6]; }
  const sm = (A, r) => { const B = new Float32Array(N); for (let i = 0; i < N; i++) { let a = 0, w = 0; for (let k = -r; k <= r; k++) { const g = r + 1 - Math.abs(k); a += A[(i + k + N) % N] * g; w += g; } B[i] = a / w; } return B; };
  const Os = sm(O, 6), Hs = sm(H, 6);
  for (let i = 0; i < N; i += 2) {
    const c = c3(i), t = tn[i], w = half[sd](i); let o = w + 5;
    for (; o < 80; o += 2.5) { const x = c[0] - t[1] * sg * o, z = c[2] + t[0] * sg * o; let hit = out(i) ? x > -350 && x < 350 && z > -44 && z < 3 : x > -14 && x < 76 && z > -44 && z < 12.6; for (let j = 0; j < N && !hit; j += 3) { const g = Math.min(Math.abs(i - j), N - Math.abs(i - j)); if (g < 5 || Math.abs(i - xU) < 24 && Math.abs(j - xL) < 30 || Math.abs(i - xL) < 24 && Math.abs(j - xU) < 30) continue; const dx = xy[j * 2] - x, dz = -xy[j * 2 + 1] - z; if (dx * dx + dz * dz < (o + 1) ** 2) hit = true; } if (hit) break; }
    L[i] = o; if (i) L[i - 1] = Math.min(L[i - 2], o); if (i === N - 1) L[i] = o; }
  if (N % 2 === 0) L[N - 1] = Math.min(L[N - 2], L[0]);
  const Lm = L.map((v, i) => Math.min(v, L[(i + 1) % N], L[(i + N - 1) % N])), Ls = sm(Lm, 3);
  for (let i = 0; i < N; i++) { const w = half[sd](i), l = Math.min(Ls[i], Lm[i] + 3); Os[i] = Math.max(3, Math.min(Os[i], l - w - 1)); Hs[i] = Math.max(0, Math.min(Hs[i], (l - w - Os[i] - (secAt(sd, cs[i])[7] === 's' ? 6 : 4)) / (secAt(sd, cs[i])[7] === 's' ? 2.1 : 3.1))); const u = Math.abs(i - xU) * 5; if (u < 45) { Os[i] = lerp(1.6, Os[i], ease(u, 26, 45)); Hs[i] *= ease(u, 30, 60); } }
  offs.push(Os); bnk.push(Hs); room.push(Ls);
}
await Y();
// kerbs: at every apex on the inside, and on the outside where the cars run wide
{ let i = 0; while (i < N) { if (Math.abs(cv[i]) < .10) { i++; continue; } const a = i, sg = Math.sign(cv[i]); while (i < N && cv[i] * sg > .085) i++; const n = i - a; if (n < 4) { i++; continue; }
  const ins = sg > 0 ? 1 : 0; for (let k = a + (n * .12 | 0); k < i - (n * .05 | 0); k++) kerbK[ins][k] = 1; for (let k = i - Math.min(n * .3 | 0, 8); k < i + 11; k++) kerbK[1 - ins][k % N] = 2; for (let k = a - 8; k < a - 1; k++) if (k > 0) kerbK[1 - ins][k] ||= 3; i++; } }
// geometry is gathered per 90 samples of road so that only what is near the car gets drawn
const Bk = {}, deck = i => Math.abs(i - xU) * 5 < 17;
function bucket(k, i) { const n = k + '_' + (i / 90 | 0); return Bk[n] ||= { k, p: [], u: [], c: [], x: [], n: [] }; }
const pt = (i, sd, o, y) => { const j = (i % N + N) % N, c = c3(j), t = tn[j], g = sd ? 1 : -1; return [c[0] - t[1] * g * o, c[1] + y, c[2] + t[0] * g * o]; };
function quad(b, A, B, C2, D2, u, c, flip) { const n = b.p.length / 3; for (const q of [A, B, C2, D2]) b.p.push(q[0], q[1], q[2]); b.u.push(...u); if (c) for (const q of c) b.c.push(q[0], q[1], q[2]); flip ? b.x.push(n, n + 1, n + 2, n, n + 2, n + 3) : b.x.push(n, n + 2, n + 1, n, n + 3, n + 2); }
const cG = [.165, .172, .034], cG2 = [.21, .18, .055], cGr = [.40, .325, .215], cT = [.125, .115, .105], cDry = [.30, .225, .095], cBk = [.15, .165, .036], cSt = [.24, .245, .25], cOut = [.080, .100, .055], cA = [.028, .27, .115];
const mixc = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)], wob = (s, k) => Math.sin(s * .021 + k * 1.7) * .5 + Math.sin(s * .0073 + k * 3.1) * .5;
const section = (i, sd) => { // the cross-section: [offset, height, colour]
  const s = cs[(i % N + N) % N], j = (i % N + N) % N, q = secAt(sd, s), w = half[sd](j), O = offs[sd][j], H = bnk[sd][j], R0 = room[sd][j], bridge = Math.abs(j - xU) * 5 < 62, S2 = q[7] === 's', run = S2 ? H * 1.55 : H * 1.9, sf = q[3] === 'G' ? cGr : q[3] === 'T' ? cT : cG2, bc = S2 ? cSt : mixc(cBk, cDry, clamp(.45 + .55 * wob(s, sd + 2) + (s > 2700 && s < 4100 ? .35 : 0))), g = mixc(cG, cG2, clamp(.5 + .5 * wob(s, sd)));
  const o4 = w + O, o6 = o4 + 2.6, o8 = Math.min(o6 + run, Math.max(R0, o6 + .5)), oE = Math.min(o8 + 20, Math.max(R0, o8 + 1)), a = pt(j, sd, Math.min(o8 + 20, Math.max(R0, o8 + 1)), 0), ty = Math.min(hAt(a[0], a[2]) - hz[j] - .5, H);
  const A = [[w - .3, -.03, g], [w + 1.8, -.05, g], [w + Math.min(3.6, O * .42), -.07, sf], [o4 - Math.min(1.6, O * .25), -.02, sf], [o4 - .05, .02, S2 ? cG2 : g], [o6, .1 + (S2 ? Math.min(1.7, H * .4) : 0), S2 ? cSt : g], [(o6 + o8) / 2, lerp(S2 ? 1.7 : 0, H, S2 ? .5 : .56), bc], [o8, H, bc], [S2 ? Math.min(o8 + 6, Math.max(R0, o8 + .4)) : o8 + Math.min(6, (oE - o8) * .25), S2 ? H - .1 : H, mixc(g, cOut, .65)], [Math.min(o8 + 20, Math.max(R0, o8 + 1)), ty, cOut]];
  if (sd && !out(j)) { const X = c3(j)[0]; if (X < 244 && X > -224) for (let k = 0; k < 4; k++) A[k][1] -= .16; }
  if (bridge) { for (let k = 5; k < 10; k++) A[k][2] = mixc(A[k][2], [.25, .245, .23], ease(62 - Math.abs(j - xU) * 5, 0, 16)); const fall = ease(62 - Math.abs(j - xU) * 5, 0, 24); for (let k = 5; k < A.length; k++) { const p = pt(j, sd, A[k][0], 0); A[k][1] = lerp(A[k][1], Math.min(-.2 - (k - 5) * 2.6, 0), fall); if (k > 7) A[k][1] = Math.min(A[k][1], hAt(p[0], p[2]) - hz[j] - .3); } }
  return A; };
await Y();
const SEC = [[], []]; for (const sd of [0, 1]) for (let i = 0; i < N; i++) SEC[sd].push(section(i, sd));
await Y();
const open = (sd, i) => out(i) || secAt(sd, cs[i])[4] !== ''; let tot = 0;
for (const sd of [0, 1]) { let u = 0; for (let i = 0; i < N; i++) {
  const j = (i + 1) % N, s = cs[i]; if (!open(sd, i) || !open(sd, j)) continue; const q = secAt(sd, s), A = SEC[sd][i], B = SEC[sd][j], P = A.map(a => pt(i, sd, a[0], a[1])), Q = B.map(a => pt(j, sd, a[0], a[1])), dk = deck(i) || deck(j);
  const g = bucket('ground', i); for (let k = 0; k < A.length - 1; k++) { if (dk && k > 3) break; quad(g, P[k], Q[k], Q[k + 1], P[k + 1], [P[k][0], P[k][2], Q[k][0], Q[k][2], Q[k + 1][0], Q[k + 1][2], P[k + 1][0], P[k + 1][2]], [A[k][2], B[k][2], B[k + 1][2], A[k + 1][2]], !sd); }
  // barrier with a top edge
  const o0 = A[4][0], o1 = B[4][0], row = ROWS.indexOf(q[4]), hB = q[4] === 'armco' ? 1.15 : q[4] === 'conc' ? 1.25 : /tyre/.test(q[4]) ? 1.05 : 1.12, a0 = pt(i, sd, o0, 0), a1 = pt(j, sd, o1, 0), a2 = pt(j, sd, o1, hB), a3 = pt(i, sd, o0, hB), dl = Math.hypot(a1[0] - a0[0], a1[2] - a0[2]), u1 = u + dl / 16 * (sd ? -1 : 1), v0 = 1 - (row + .97) / 16, v1 = 1 - (row + .03) / 16;
  const b = bucket('board', i); quad(b, a0, a1, a2, a3, [u, v0, u1, v0, u1, v1, u, v1], null, !sd); const b2 = pt(j, sd, o1 + .3, hB), b3 = pt(i, sd, o0 + .3, hB); quad(b, a3, a2, b2, b3, [u, v1 - .008, u1, v1 - .008, u1, v1 - .012, u, v1 - .012], null, !sd); u = u1;
  if (q[5]) { const f = bucket('fence', i), y0 = hB - .1, y1 = hB + 2.7; quad(f, pt(i, sd, o0 + .45, y0), pt(j, sd, o1 + .45, y0), pt(j, sd, o1 + .45, y1), pt(i, sd, o0 + .45, y1), [s / 1.6, 0, cs[i + 1] / 1.6, 0, cs[i + 1] / 1.6, 1.8, s / 1.6, 1.8], null, !sd); quad(f, pt(i, sd, o0 + .45, y1), pt(j, sd, o1 + .45, y1), pt(j, sd, o1 - .15, y1 + .75), pt(i, sd, o0 - .15, y1 + .75), [s / 1.6, 0, cs[i + 1] / 1.6, 0, cs[i + 1] / 1.6, .6, s / 1.6, .6], null, !sd); }
  // people, row behind row, following the slope
  if (q[7] && bnk[sd][i] > 2.2 && bnk[sd][j] > 2.2) { const S2 = q[7] === 's', f = bucket('crowd', i), k0 = S2 ? .02 : .22, n = Math.min(14, Math.max(3, Math.round(bnk[sd][i] * (S2 ? 1.35 : 1.05)))); const y = (a, z) => { const x = a[5][0] + (a[7][0] - a[5][0]) * z; return z < .5 ? lerp(a[5][1], a[6][1], z * 2) : lerp(a[6][1], a[7][1], z * 2 - 1); };
    for (let r = 0; r < n; r++) { const z = lerp(k0, .97, r / (n - 1)), oa = lerp(A[5][0], A[7][0], z), ob = lerp(B[5][0], B[7][0], z), ya = y(A, z), yb = y(B, z), v = (r * 5 + (i >> 4)) % 4 / 4, h = 1.12, ua = s / 14 + r * .37, ub = cs[i + 1] / 14 + r * .37; quad(f, pt(i, sd, oa, ya - .12), pt(j, sd, ob, yb - .12), pt(j, sd, ob, yb + h), pt(i, sd, oa, ya + h), [ua, v + .004, ub, v + .004, ub, v + .246, ua, v + .246], null, !sd); } }
  // the back of a built stand, with its board along the top
  if (q[7] === 's' && bnk[sd][i] > 5 && bnk[sd][j] > 5) { const H0 = A[7][1], H1 = B[7][1], v = row > 9 ? 13 : row; quad(b, pt(i, sd, A[7][0] + .1, H0 + .4), pt(j, sd, B[7][0] + .1, H1 + .4), pt(j, sd, B[7][0] + .1, H1 + 1.7), pt(i, sd, A[7][0] + .1, H0 + 1.7), [s / 17 * (sd ? -1 : 1), 1 - (v + .97) / 16, cs[i + 1] / 17 * (sd ? -1 : 1), 1 - (v + .97) / 16, cs[i + 1] / 17 * (sd ? -1 : 1), 1 - (v + .03) / 16, s / 17 * (sd ? -1 : 1), 1 - (v + .03) / 16], null, !sd); }
  // kerbs
  const kk = Math.abs(i - xU) * 5 < 48 ? 0 : kerbK[sd][i], w0 = half[sd](i), w1 = half[sd](j); if (kk) { const f = bucket('kerb', i), wd = kk === 1 ? 1.25 : 1.05, S0 = s, S1 = cs[i + 1]; quad(f, pt(i, sd, w0 - .05, .035), pt(j, sd, w1 - .05, .035), pt(j, sd, w1 + wd, .085), pt(i, sd, w0 + wd, .085), [S0, 0, S1, 0, S1, 1, S0, 1], null, !sd);
    if (kk !== 1) { quad(f, pt(i, sd, w0 + wd, .05), pt(j, sd, w1 + wd, .05), pt(j, sd, w1 + wd + 1.5, .03), pt(i, sd, w0 + wd + 1.5, .03), [S0, 2, S1, 2, S1, 3, S0, 3], null, !sd); quad(f, pt(i, sd, w0 + wd + 1.5, .03), pt(j, sd, w1 + wd + 1.5, .03), pt(j, sd, w1 + wd + 3.4, -.0), pt(i, sd, w0 + wd + 3.4, -.0), [S0, 4, S1, 4, S1, 5, S0, 5], null, !sd); } }
  } await Y(); }
await Y();
const cvs = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
const tBoard = cvs(2048, 1024, (x, W) => { x.textBaseline = 'middle'; const P = { yellow: ['#f0b90b', '#15130f', '#15130f', '#f0b90b'], blue: ['#2272c8', '#fff'], black: ['#17181b', '#f2f2f2'], purple: ['#7a55b8', '#fff'], navy: ['#17244f', '#e9edf6'], sky: ['#2583c4', '#fff'], mono: ['#eceae4', '#17181b', '#17181b', '#eceae4'], orange: ['#d94a1e', '#fff', '#7a2150', '#fff'], maroon: ['#6d1836', '#f3e9ec'], green: ['#23a05a', '#fff', '#1f6fc4', '#fff'] };
  ROWS.forEach((n, r) => { const y = r * 64, p = P[n]; if (p) for (let k = 0; k < 4; k++) { const q = p.length > 2 && k % 2 ? 2 : 0, a = k * 512; x.fillStyle = p[q]; x.fillRect(a, y, 512, 64); x.fillStyle = p[q + 1]; x.font = `700 40px ${DF}`; x.textAlign = 'left'; x.fillText('SUZUKA', a + 118, y + 35); x.save(); x.translate(a + 78, y + 32); x.fillRect(-20, -14, 26, 9); x.fillRect(-12, -1, 26, 9); x.restore(); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(a, y, 2, 64); x.fillStyle = 'rgba(0,0,0,.22)'; x.fillRect(a, y + 57, 512, 7); }
    else if (n === 'tyre' || n === 'tyred') { const c = n === 'tyre' ? ['#c2281f', '#e9e6de', '#1f7a43', '#e9e6de'] : ['#7f1d1d', '#8e939c', '#2c4a38', '#565b66']; for (let k = 0; k < 16; k++) { x.fillStyle = c[k % 4]; x.fillRect(k * 128, y, 128, 64); for (let m = 0; m < 4; m++) { x.fillStyle = 'rgba(0,0,0,.24)'; x.fillRect(k * 128, y + m * 16 + 13, 128, 3); } for (let m = 0; m < 3; m++) { x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(k * 128 + m * 43, y, 3, 64); } } }
    else if (n === 'armco') { for (let m = 0; m < 64; m++) { const v = 150 + 88 * Math.pow(Math.abs(Math.sin(m / 64 * Math.PI * 4)), .7) - (m % 21 > 18 ? 60 : 0); x.fillStyle = `rgb(${v},${v},${v + 3})`; x.fillRect(0, y + m, W, 1); } for (let k = 0; k < 4; k++) { x.fillStyle = 'rgba(60,62,66,.8)'; x.fillRect(k * 512, y, 9, 64); } }
    else { x.fillStyle = '#a9a69e'; x.fillRect(0, y, W, 64); for (let k = 0; k < 900; k++) { x.fillStyle = `rgba(${k % 2 ? 255 : 60},${k % 2 ? 255 : 58},${k % 2 ? 250 : 52},.05)`; x.fillRect(rnd() * W, y + rnd() * 60, rr(8, 60), rr(1, 5)); } for (let k = 0; k < 4; k++) { x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(k * 512, y, 3, 64); } } }); });
await Y();
const tCrowd = cvs(2048, 512, (x, W) => { x.clearRect(0, 0, W, 512); const cl = ['#c21f2a', '#d8d6d0', '#efece6', '#b8232c', '#23262e', '#e06a1c', '#2b4c8c', '#8d9097', '#d8d6d0', '#3b7f86', '#a01822', '#5b4a3c'], sk = ['#d9a783', '#c48e68', '#8a5a3c', '#e2b592'], hr = ['#1c1613', '#2a1d16', '#c21f2a', '#efece6', '#17181b'];
  for (let r = 0; r < 4; r++) for (let q = -10; q < W; q += rr(15, 21)) { if (rnd() < .05) continue; const b = (r + 1) * 128, h = rr(66, 96) + (rnd() < .16 ? 18 : 0), c = cl[rnd() * cl.length | 0], w = rr(15, 19); for (const X of [q, q + W]) { x.fillStyle = c; x.beginPath(); x.roundRect(X, b - h + 22, w, h, 6); x.fill(); x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(X, b - 26, w, 26); x.fillRect(X + w * .72, b - h + 26, w * .28, h); x.fillStyle = sk[(q * 7 | 0) & 3]; x.beginPath(); x.arc(X + w / 2, b - h + 14, 7.2, 0, 7); x.fill(); x.fillStyle = hr[(q * 3 | 0) % 5 < 0 ? 0 : (q * 3 | 0) % 5]; x.beginPath(); x.arc(X + w / 2, b - h + 12, 7.6, Math.PI, 0); x.fill(); }
    if (rnd() < .035) { x.fillStyle = ['#c21f2a', '#f2efe8', '#1f7a43', '#23262e'][rnd() * 4 | 0]; x.fillRect(q, b - h - 22, rr(26, 40), 17); } } });
await Y();
const tFence = cvs(128, 128, x => { x.clearRect(0, 0, 128, 128); x.strokeStyle = 'rgba(150,156,162,1)'; x.lineWidth = 1.7; for (let k = -128; k < 256; k += 16) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k + 128, 128); x.moveTo(k + 128, 0); x.lineTo(k, 128); x.stroke(); } });
const gmat = (m) => chain(m, s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'vec3 kk=vec3(.3,.6,.1);float g1=dot(texture2D(map,vMapUv*.31).rgb,kk),g2=dot(texture2D(map,vMapUv*.047).rgb,kk),g3=dot(texture2D(map,vMapUv*.0091).rgb,kk);diffuseColor.rgb*=clamp(.22+g1*4.6+g2*2.6,.45,1.7)*mix(vec3(1.06,.98,.86),vec3(.93,1.04,1.),clamp(g3*9.-.4,0.,1.));'); }, 'gnd');
const groundM = gmat(std({ map: tG, vertexColors: true, roughness: 1 }));
const kerbM = std({ color: 0xffffff, roughness: .6 }); kerbM.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vK;').replace('#include <uv_vertex>', 'vK=uv;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vK;').replace('#include <color_fragment>', 'vec3 wh=vec3(.74,.72,.68),rd=vec3(.72,.095,.022),gn=vec3(.028,.27,.115);float w=fwidth(vK.x)*.7+.001,q=abs(fract(vK.x/2.4)-.5)*2.,st=smoothstep(.5-w/1.5,.5+w/1.5,q),y=fract(vK.y);if(vK.y>4.)diffuseColor.rgb=gn;else if(vK.y>=1.999){float z=abs(fract(vK.x/2.4)-.5)*2.;diffuseColor.rgb=mix(wh*.92,gn,smoothstep(z-.08-w,z+.08+w,y*1.1));}else diffuseColor.rgb=mix(mix(rd,wh,st),vec3(.50,.49,.47),step(vK.y,.2));'); };
kerbM.polygonOffset = true; kerbM.polygonOffsetFactor = -2; kerbM.polygonOffsetUnits = -2;
const crowdM = std({ map: tCrowd, alphaTest: .5, roughness: .9, side: 2 }); crowdM.alphaToCoverage = true;
const cirM = { ground: groundM, board: std({ map: tBoard, roughness: .55, side: 2 }), fence: new THREE.MeshBasicMaterial({ map: tFence, transparent: true, depthWrite: false, side: 2, color: C(.42, .44, .47), opacity: .9 }), crowd: crowdM, kerb: kerbM };
// boards along the track side of the pit wall
{ const v0 = 1 - 9.97 / 16, v1 = 1 - 9.03 / 16; for (let x = 140; x > -110; x -= 25) { const b = bucket('board', 9000 + x), a = x / 16, c = (x - 25) / 16; quad(b, [x, 0, 10.47], [x - 25, 0, 10.47], [x - 25, 1.1, 10.47], [x, 1.1, 10.47], [a, v0, c, v0, c, v1, a, v1], null, false); } }
const cirG = []; for (const n in Bk) { const b = Bk[n], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2)); if (b.c.length) g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3)); g.setIndex(b.x); g.computeVertexNormals();
  if (b.k === 'ground' || b.k === 'crowd') { const nn = g.attributes.normal, pp = g.attributes.position, H = new Map(); for (let i = 0; i < nn.count; i++) { if (b.k === 'crowd') { nn.setXYZ(i, nn.getX(i) * .5, .75, nn.getZ(i) * .5); continue; } const k = pp.getX(i).toFixed(1) + pp.getY(i).toFixed(1) + pp.getZ(i).toFixed(1), h = H.get(k) || H.set(k, [0, 0, 0]).get(k), f = nn.getY(i) < 0 ? -1 : 1; h[0] += nn.getX(i) * f; h[1] += nn.getY(i) * f; h[2] += nn.getZ(i) * f; } if (b.k === 'ground') for (let i = 0; i < nn.count; i++) { const h = H.get(pp.getX(i).toFixed(1) + pp.getY(i).toFixed(1) + pp.getZ(i).toFixed(1)), l = Math.hypot(...h) || 1; nn.setXYZ(i, h[0] / l, h[1] / l, h[2] / l); } }
  const o = new THREE.Mesh(g, cirM[b.k]); o.receiveShadow = b.k !== 'fence'; o.castShadow = b.k === 'board'; if (b.k === 'fence') o.renderOrder = 3; if (b.k === 'ground') o.material.side = 2; world.add(o); tot += b.x.length / 3; if (cirG.push(o) % 12 === 0) await Y(); }
for (const n in Bk) delete Bk[n];
await Y();
/* ---------- things beside the road ---------- */
const boxes = {}, ub = new THREE.BoxGeometry(1, 1, 1), bq = new THREE.Quaternion(), be = new THREE.Euler();
const put3 = (k, x, y, z, sx1, sy1, sz1, ry = 0, rz = 0, rx = 0) => (boxes[k] ||= []).push(new THREE.Matrix4().compose(new V3(x, y, z), bq.setFromEuler(be.set(rx, ry, rz, 'YXZ')).clone(), new V3(sx1, sy1, sz1)));
const iAt = s => { let a = 0, b = N; while (b - a > 1) { const m = a + b >> 1; cs[m] <= s ? a = m : b = m; } return a; };
const spot = (s, sd, extra = 0, y = 0) => { const i = iAt(s), A = SEC[sd][i], p = pt(i, sd, A[4][0] + extra, 0), t = tn[i]; return { x: p[0], z: p[2], y: Math.max(p[1], hAt(p[0], p[2])) + y, r: Math.atan2(-t[1], t[0]), i, A, nx: -t[1] * (sd ? 1 : -1), nz: t[0] * (sd ? 1 : -1) }; };
// how high the ground is at a distance behind the barrier
const spotH = (s, sd, d) => { const q = spot(s, sd, d), o = q.A[4][0] + d; let y = q.y; for (let k = 4; k < 9; k++) if (o >= q.A[k][0] && o <= q.A[k + 1][0]) y = hz[q.i] + lerp(q.A[k][1], q.A[k + 1][1], (o - q.A[k][0]) / Math.max(.01, q.A[k + 1][0] - q.A[k][0])); else if (o > q.A[9][0]) y = hAt(q.x, q.z); q.y = y; return q; };
for (const sd of [0, 1]) for (let i = 0; i < N; i++) if (open(sd, i) && secAt(sd, cs[i])[5]) { const p = pt(i, sd, SEC[sd][i][4][0] + .5, 0); put3('post', p[0], p[1] + 2.2, p[2], .11, 4.4, .11); }
for (let s = 380; s < 5700; s += 62) { const sd = s / 62 & 1, i = iAt(s); if (!out(i) || Math.abs(i - xU) * 5 < 50) continue; const q = spotH(s, sd, 1.9); put3('pole', q.x, q.y + 5.6, q.z, .16, 11.2, .16); put3('pole', q.x - q.nx * 1.1, q.y + 11.2, q.z - q.nz * 1.1, .1, .1, 2.4, Math.atan2(q.nx, q.nz)); put3('white', q.x - q.nx * 2.2, q.y + 11.15, q.z - q.nz * 2.2, .34, .14, .9, Math.atan2(q.nx, q.nz)); }
const clearOf = (x, z, m) => { for (let j = 0; j < N; j++) if ((xy[j * 2] - x) ** 2 + (-xy[j * 2 + 1] - z) ** 2 < (Math.max(wl(j), wr(j)) + m) ** 2) return false; return true; };
const crane = (s, sd, d, len, ang, yw) => { const q = spotH(s, sd, d); let r = q.r + yw, ok = 0; for (const e of [0, Math.PI, 1.57, -1.57]) { const R = Math.cos(ang) * len * 1.3; if ([-4, 0, 4, R / 2, R].every(k => clearOf(q.x + Math.cos(r + e) * k, q.z - Math.sin(r + e) * k, 3.5))) { r += e; ok = 1; break; } } if (!ok) { if (TEST) console.log('CRANE left out', s); return; } put3('dark', q.x, q.y + .7, q.z, 8.5, .8, 2.5, r); put3('yel', q.x, q.y + 1.6, q.z, 8.2, 1.2, 2.5, r); put3('yel', q.x - Math.cos(r) * 1.2, q.y + 3, q.z + Math.sin(r) * 1.2, 3.4, 2, 2.4, r); const cx = Math.cos(ang) * len / 2, cy = Math.sin(ang) * len / 2; put3('yel', q.x + Math.cos(r) * cx, q.y + 3.2 + cy, q.z - Math.sin(r) * cx, len, .75, .75, r, ang); put3('yel', q.x + Math.cos(r) * cx * 1.55, q.y + 3.2 + cy * 1.55, q.z - Math.sin(r) * cx * 1.55, len * .72, .5, .5, r, ang); };
crane(2215, 1, 12, 17, 1.15, 0); crane(2470, 0, 9, 19, 1.12, .3); crane(2540, 1, 11, 15, 1.0, 2.8); crane(3300, 1, 26, 17, 1.25, .4); crane(4830, 1, 10, 15, .8, 2.7); crane(5015, 1, 9, 16, .95, 2.9); crane(1990, 0, 12, 18, 1.2, .5); crane(5060, 0, 40, 16, .9, .2);
const pylon = (s, sd, d) => { const q = spotH(s, sd, d), h = 42; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) put3('steelp', q.x + a * 1.9, q.y + h / 2, q.z + b * 1.9, .26, h, .26, 0, a * .075, -b * .075); for (let k = 0; k < 9; k++) { const w = lerp(6.4, 1.2, k / 8.5); for (const r of [.78, -.78]) { put3('steelp', q.x, q.y + 2.4 + k * 4.6, q.z, w * 1.2, .13, .13, 0, r); put3('steelp', q.x, q.y + 2.4 + k * 4.6, q.z, .13, .13, w * 1.2, 0, 0, r); } } for (const y of [28, 34, 40]) put3('steelp', q.x, q.y + y, q.z, 12, .3, .3, .4); return q; };
{ const L = [[640, 0, 95], [1010, 0, 130], [3560, 0, 120], [3860, 1, 95], [4230, 1, 110]].map(a => pylon(...a)), P = []; for (const [a, b] of [[0, 1], [2, 3], [3, 4]]) for (const y of [28, 34, 40]) for (const e of [-5.6, 5.6]) for (let k = 0; k < 14; k++) for (const f of [k / 14, (k + 1) / 14]) P.push(lerp(L[a].x, L[b].x, f) + e, lerp(L[a].y, L[b].y, f) + y - Math.sin(f * Math.PI) * 7, lerp(L[a].z, L[b].z, f)); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); world.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: C(.10, .11, .13), transparent: true, opacity: .55 }))); }
// utility poles and sagging wires along the climb to the back straight and out of the crossover
{ const P = []; for (const [a, b, sd, d] of [[2590, 2850, 1, 2.2], [4130, 4420, 1, 3], [4420, 4700, 0, 4]]) { let p = null; for (let s = a; s <= b; s += 42) { const q = spotH(s, sd, d); put3('wood', q.x, q.y + 5, q.z, .24, 10, .24); put3('wood', q.x, q.y + 9.3, q.z, .12, .12, 1.8, Math.atan2(q.nx, q.nz)); if (p) for (const e of [-.8, 0, .8]) for (let k = 0; k < 6; k++) for (const f of [k / 6, (k + 1) / 6]) P.push(lerp(p.x, q.x, f) + q.nx * e, lerp(p.y, q.y, f) + 9.4 - Math.sin(f * Math.PI) * .7, lerp(p.z, q.z, f) + q.nz * e); p = q; } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); world.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: C(.05, .05, .06) }))); }
const low = (x, z, r, w, d) => { let y = 1e9; for (const a of [-.5, 0, .5]) for (const b of [-.5, .5]) y = Math.min(y, hAt(x + Math.cos(r) * a * w + Math.sin(r) * b * d, z - Math.sin(r) * a * w + Math.cos(r) * b * d)); return y; };
// every building stands on foundations that reach the lowest ground under it
const hall = (s, sd, d, w, h, dp, k = 'white') => { const q = spotH(s, sd, d + dp / 2), y0 = Math.min(q.y, low(q.x, q.z, q.r, w, dp)) - .8, f0 = q.y + .35; put3(k, q.x, q.y + h / 2, q.z, w, h, dp, q.r); put3('conc', q.x, (y0 + f0) / 2, q.z, w + .5, f0 - y0, dp + .5, q.r); for (let f = 0; f < Math.max(1, Math.floor(h / 3.4)); f++) put3('glass', q.x, q.y + 2 + f * 3.3, q.z, w + .12, 1.3, dp + .12, q.r); put3('dark', q.x, q.y + h + .1, q.z, w + .8, .25, dp + .8, q.r); };
{ // the paddock behind the pits: a service road, team units in two rows, and vans
  const unit = (x, z, w, h, d, k) => { const y = Math.max(0, hAt(x, z)), b = Math.min(y, low(x, z, 0, w, d)) - .6; put3(k, x, y + h / 2, z, w, h, d); put3('conc', x, (b + y + .3) / 2, z, w + .4, y + .3 - b, d + .4); for (let f = 0; f < Math.floor(h / 3); f++) put3('glass', x, y + 1.9 + f * 3, z, w + .1, 1.35, d + .1); put3('dark', x, y + h + .12, z, w + .5, .24, d + .5); };
  for (let k = 0; k < 9; k++) unit(112 - k * 15.5, -31, 12.5, k % 3 === 1 ? 6.4 : 7.4, 8, ['white', 'panel', 'white', 'navyb'][k % 4]); for (let k = 0; k < 7; k++) unit(100 - k * 17, -47, 13.5, 4, 7, ['panel', 'white', 'white'][k % 3]);
  for (let k = 0; k < 10; k++) { const x = 104 - k * 11.4, z = -19.6, y = Math.max(0, hAt(x, z)); put3(k % 3 ? 'white' : 'navyb', x, y + 1.35, z, 5.2, 1.9, 2); put3('glass', x + 1.5, y + 1.75, z, 2.0, .8, 2.04); for (const a of [-1.7, 1.7]) put3('dark', x + a, y + .42, z, .8, .8, 2.06); } }
hall(1105, 1, 42, 60, 9, 16); hall(1230, 1, 55, 40, 7, 14); hall(1375, 1, 22, 46, 7.5, 12); hall(1450, 1, 26, 30, 10, 12); hall(1725, 1, 10, 52, 8, 12); hall(1800, 1, 14, 34, 6, 12, 'conc'); hall(1915, 0, 6, 26, 9.5, 11, 'conc'); hall(4405, 1, 5, 34, 7, 10, 'conc'); hall(4300, 1, 4, 14, 8, 8, 'conc'); hall(5300, 1, 24, 40, 7, 14); hall(2790, 1, 5, 4, 3, 3); hall(2585, 0, 3, 5, 3, 3); hall(4000, 1, 5, 4, 3, 3); hall(2700, 1, 3.6, 3.5, 2.7, 2.7, 'navyb');
const tower = (s, sd, d, h = 11) => { const q = spotH(s, sd, d); for (const a of [-1.4, 1.4]) for (const b of [-1.4, 1.4]) put3('steelp', q.x + a, q.y + h / 2, q.z + b, .14, h, .14); for (let y = 2; y < h; y += 2.4) { put3('steelp', q.x, q.y + y, q.z + 1.4, 3.2, .09, .09, 0, .6); put3('steelp', q.x, q.y + y, q.z - 1.4, 3.2, .09, .09, 0, -.6); put3('steelp', q.x + 1.4, q.y + y, q.z, .09, .09, 3.2, 0, 0, .6); } put3('dark', q.x, q.y + h * .62, q.z, 3.2, .16, 3.2); put3('dark', q.x, q.y + h, q.z, 3.4, .16, 3.4); };
tower(1790, 1, 6); tower(2205, 1, 20); tower(2300, 0, 14, 8); tower(2420, 0, 12, 8); tower(4960, 1, 8, 13); tower(5030, 1, 20, 9); tower(5120, 1, 9); tower(3100, 0, 12);
{ // the roof over the main stand, the posts that carry it, and the screens on top of the pits
  for (let x = 248; x > -88; x -= 14) { const X = x - 7; put3('roofk', X, 19.4, 50.2, 14.05, .45, 19, 0, 0, .07); put3('dark', X, 19.15, 40.8, 14.05, 1.1, .35); put3('steelp', x, 9.6, 57.2, .5, 19.2, .5); put3('steelp', x, 18.6, 50.4, .3, .5, 17.5, 0, 0, .07); put3('steelp', x, 16.2, 54.2, .25, .25, 7.6, 0, 0, .85); }
  put3('steelp', -92, 9.6, 57.2, .5, 19.2, .5); put3('dark', 0, 9.8, 57.6, .1, .1, .1);
  for (const x of [72, 34]) { put3('dark', x, 14.2, 2.2, 7.6, 4.4, .7, 0); put3('steelp', x - 2.4, 11.8, 2.2, .3, 2, .3); put3('steelp', x + 2.4, 11.8, 2.2, .3, 2, .3); }
  for (const x of [290, 175, -120, -230, -300]) for (const [z, q] of [[37.2, -1]]) { put3('pole', x, 5.6, z, .16, 11.2, .16); put3('pole', x, 11.2, z - 1.1, .1, .1, 2.4); put3('white', x, 11.15, z - 2.2, .9, .14, .34); } }
// the tall panels on poles behind the stand on the way into the Dunlop curve
for (let s = 1470; s < 1625; s += 15.5) { const q = spotH(s, 0, bnk[0][iAt(s)] * 1.55 + 5); put3('panel', q.x, q.y + 6.6, q.z, 13.4, 6.2, .3, q.r); for (const e of [-4.6, 0, 4.6]) put3('steelp', q.x + Math.cos(q.r) * e, q.y + 1.8, q.z - Math.sin(q.r) * e, .3, 7.6, .3); }
// boards over and beside the road
const signs = []; const sign = (x, y, z, ry, w, h, bg, fg, tx) => { const t = cvs(1024, Math.max(64, Math.round(1024 * h / w)), (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; let z1 = H * .72; do { c.font = `700 ${z1}px ${DF}`; z1 *= .95; } while (c.measureText(tx).width > W * .86); c.fillText(tx, W / 2, H * .54); }), o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), std({ map: t, roughness: .5 })); o.position.set(x, y, z); o.rotation.y = ry; world.add(o); signs.push(o); };
const facing = i => { const t = tn[i]; return Math.atan2(-t[0], -t[1]); };
const gantry = (s, bg, fg, tx) => { const i = iAt(s), a = SEC[0][i][4][0] + .7, b = SEC[1][i][4][0] + .7, A = pt(i, 0, a, 0), B = pt(i, 1, b, 0), m = [(A[0] + B[0]) / 2, 0, (A[2] + B[2]) / 2], r = facing(i), y = hz[i]; for (const q of [A, B]) put3('steelp', q[0], y + 3.6, q[2], .5, 7.2, .5, r); put3('dark', m[0] + tn[i][0] * .5, y + 7, m[2] + tn[i][1] * .5, a + b + .6, 1.9, .8, r); sign(m[0] - .0 * tn[i][0], y + 7, m[2], r, a + b, 1.75, bg, fg, tx); };
gantry(4445, '#17244f', '#e9edf6', 'SUZUKA     SUZUKA     SUZUKA     SUZUKA'); gantry(5318, '#6d1836', '#f3e9ec', 'SUZUKA CIRCUIT');
for (const [s, sd, t] of [[560, 0, '100'], [610, 0, '50'], [2205, 0, '100'], [2245, 0, '50'], [2370, 1, '50'], [2765, 1, '100'], [2812, 1, '50'], [3690, 1, '100'], [4850, 0, '100'], [5262, 0, '100'], [5305, 0, '50']]) { const i = iAt(s), p = pt(i, sd, SEC[sd][i][4][0] - 1.4, 0); sign(p[0], p[1] + 1.05, p[2], facing(i) + (sd ? -.25 : .25), 1.9, 1.05, '#5aa7dc', '#ffffff', t); put3('steelp', p[0] + tn[i][0] * .08, p[1] + .4, p[2] + tn[i][1] * .08, .1, .9, .1); }
// tall flags along the tops of the banks
{ const c = ['flagr', 'flagw', 'flagk']; let k = 0; for (const [a, b, sd, st] of [[2870, 3010, 1, 13], [3010, 3200, 1, 24], [3620, 3960, 1, 15], [2570, 2700, 1, 18], [4490, 4700, 1, 17], [900, 1030, 0, 16], [5530, 5640, 0, 14], [2120, 2200, 1, 18]]) for (let s = a; s < b; s += st) { const i = iAt(s), A = SEC[sd][i], p = pt(i, sd, A[8][0] - 3, 0), y = hz[i] + A[7][1]; put3('steelp', p[0], y + 3, p[2], .09, 6, .09); const r = Math.atan2(-tn[i][1], tn[i][0]); put3(c[k++ % 3], p[0] + Math.cos(r) * .5, y + 4.4, p[2] - Math.sin(r) * .5, .95, 3, .05, r); } }
// orange tyre stack on the inside of the last corner, and marshals' stacks where a fence begins
for (const [s, sd, d] of [[5600, 1, -1], [2128, 0, -.6], [1880, 0, -.6], [2262, 0, -.7]]) { const q = spot(s, sd, d); put3('tyreo', q.x, q.y + .65, q.z, 3.6, 1.3, 1.6, q.r); }
{ // the bridge that carries the back straight over the road below
  const i = xU, t = tn[i], c = c3(i), r = Math.atan2(-t[1], t[0]), W1 = wl(i) + wr(i) + 5, y = c[1]; const pit = Math.atan2(hz[i + 3] - hz[i - 3], cs[i + 3] - cs[i - 3]); if (TEST) console.log('BRIDGE pitch', pit.toFixed(4), [-4, -2, 0, 2, 4].map(k => (hz[i + k] - hz[i] - Math.tan(pit) * (cs[i + k] - cs[i])).toFixed(2)).join()); put3('conc', c[0], y - .98, c[2], 42, 1.35, W1 - .1, r, pit);
  for (const g of [-1, 1]) { const ex = c[0] - t[1] * g * (W1 / 2), ez = c[2] + t[0] * g * (W1 / 2); put3('bridgeb', ex, y - .2, ez, 42, 2.6, .35, r, pit); sign(ex - t[1] * g * .22, y - .2, ez + t[0] * g * .22, r + (g > 0 ? 0 : Math.PI), 40, 2.4, '#2a93d5', '#ffffff', 'SUZUKA CIRCUIT'); for (const e of [-15.5, 15.5]) put3('conc', c[0] + t[0] * e, y - 5.4, c[2] + t[1] * e, 2.4, 9.4, W1 - .3, r); for (let k = -19; k <= 19; k += 3.8) put3('post', ex + t[0] * k, y + 2, ez + t[1] * k, .1, 3.4, .1); } }
await Y();
if (TEST) for (const sd of [0, 1]) { let run = null; for (let i = 0; i <= N; i++) { let d = 0; if (i < N && open(sd, i)) for (let k = 1; k < 6; k++) { const q = SEC[sd][i][k], p = pt(i, sd, q[0], 0); d = Math.max(d, hAt(p[0], p[2]) - hz[i] - q[1]); } if (d > .05) { run ||= [i, 0]; run[1] = Math.max(run[1], d); run[2] = i; } else if (run) { console.log('HILL', sd ? 'right' : 'left', Math.round(cs[run[0]]), Math.round(cs[run[2]]), run[1].toFixed(1)); run = null; } } }
if (TEST) for (const sd of [0, 1]) { let run = null; for (let i = 0; i <= N; i++) { let d = null; if (i < N && open(sd, i)) for (let k = 5; k < 10 && !d; k++) for (const f of [0, .5]) { const A = SEC[sd][i], e = lerp(A[k][0], A[Math.max(5, k - 1)][0], f), y = hz[i] + lerp(A[k][1], A[Math.max(5, k - 1)][1], f), p = pt(i, sd, e, 0); for (let j = 0; j < N; j++) { const w = Math.max(wl(j), wr(j)) + 3; if (Math.min(Math.abs(i - j), N - Math.abs(i - j)) > 6 && (xy[j * 2] - p[0]) ** 2 + (-xy[j * 2 + 1] - p[2]) ** 2 < w * w && y > hz[j] - .05) { d = j; break; } } } if (d) { run ||= [i, d]; run[2] = i; run[3] = d; } else if (run) { console.log('HILL over road: bank', sd ? 'right' : 'left', Math.round(cs[run[0]]), Math.round(cs[run[2]]), 'covers', Math.round(cs[run[1]]), Math.round(cs[run[3]])); run = null; } } }
if (TEST) { const m = new V3(), rq = new THREE.Quaternion(), sc2 = new V3(), v = new V3(); for (const k in boxes) for (const M of boxes[k]) { M.decompose(m, rq, sc2); let bad = null; for (let a = -4; a <= 4 && !bad; a++) for (const b of [-1, 0, 1]) for (const e of [-1, 0, 1]) { v.set(a / 8, b / 2, e / 2).applyMatrix4(M); for (let j = 0; j < N; j++) { const dx = xy[j * 2] - v.x, dz = -xy[j * 2 + 1] - v.z; if (dx * dx + dz * dz < 25) { const t = tn[j], c = c3(j), lat = (v.x - c[0]) * -t[1] + (v.z - c[2]) * t[0]; if (lat < wr(j) + .3 && lat > -wl(j) - .3 && v.y > c[1] + .02 && v.y < c[1] + 4) { bad = j; break; } } else if (dx * dx + dz * dz < 200) { const t = tn[j], c = c3(j), along = (v.x - c[0]) * t[0] + (v.z - c[2]) * t[1], lat = (v.x - c[0]) * -t[1] + (v.z - c[2]) * t[0]; if (Math.abs(along) < 3 && lat < wr(j) + .3 && lat > -wl(j) - .3 && v.y > c[1] + .02 && v.y < c[1] + 4) { bad = j; break; } } } if (bad) break; } if (bad) console.log('ONROAD', k, 'at', Math.round(cs[bad]), sc2.toArray().map(q => +q.toFixed(1)).join('x')); } }
const bm = { roofk: [.075, .078, .085, .7], post: [.13, .14, .15, .5], pole: [.30, .31, .32, .5], white: [.62, .62, .60, .6], dark: [.045, .05, .055, .6], yel: [.70, .43, .015, .45], steelp: [.33, .34, .35, .5], wood: [.13, .095, .065, .9], glass: [.05, .07, .09, .2], conc: [.34, .335, .32, .85], panel: [.16, .18, .20, .6], navyb: [.02, .10, .36, .5], flagr: [.55, .015, .015, .8], flagw: [.74, .73, .70, .8], flagk: [.025, .025, .03, .8], tyreo: [.60, .16, .03, .7], bridgeb: [.03, .27, .55, .55] };
for (const k in boxes) { const L = boxes[k], [r, g, b, ro] = bm[k], m = std({ color: C(r, g, b), roughness: ro }), Q = {}; L.forEach(q => { const e = q.elements; (Q[Math.round(e[12] / 320) + '_' + Math.round(e[14] / 320)] ||= []).push(q); }); for (const z in Q) { const o = new THREE.InstancedMesh(ub, m, Q[z].length); Q[z].forEach((q, i) => o.setMatrixAt(i, q)); o.computeBoundingSphere(); o.castShadow = k !== 'post'; o.receiveShadow = true; world.add(o); } }
/* ---------- trees: planted where the recording shows them ---------- */
await Y();
{
  const near = [], far = [], KC = { f: [[.055, .085, .028], [.075, .10, .030], [.045, .07, .030], [.12, .12, .03]], a: [[.095, .085, .028], [.125, .092, .032], [.055, .072, .024], [.085, .062, .038], [.145, .118, .032]], b: [[.80, .56, .60], [.86, .64, .67], [.06, .09, .03], [.78, .52, .58]] };
  const clear = (x, z, r) => { if (x > -370 && x < 370 && z > -60 && z < 82) return false; for (let i = 0; i < N; i += 3) if ((xy[i * 2] - x) ** 2 + (xy[i * 2 + 1] + z) ** 2 < r * r) return false; return true; };
  for (const sd of [0, 1]) for (let i = 0; i < N; i++) { const q = secAt(sd, cs[i]), k = q[8]; if (!open(sd, i) || k === 'n' || Math.abs(i - xU) < 14) continue; const n = q[7] ? 2 : 3; for (let m = 0; m < n; m++) { const A = SEC[sd][i], dense = k === 'a' && !q[7] && q[2] < 9, o = dense ? lerp(A[5][0] + 1.5, A[8][0] + 14, rnd()) : A[8][0] + rr(-1, 24), p = pt(i, sd, o, 0), w = half[sd](i); if (!clear(p[0], p[2], Math.min(o - 1, w + q[2] + 4))) continue; let y = hAt(p[0], p[2]); for (let e = 4; e < 9; e++) if (o >= A[e][0] && o < A[e + 1][0]) y = hz[i] + lerp(A[e][1], A[e + 1][1], (o - A[e][0]) / Math.max(.01, A[e + 1][0] - A[e][0])); const c = KC[k][rnd() * KC[k].length | 0]; near.push([M4(p[0] + rr(-1.5, 1.5), y - .3, p[2] + rr(-1.5, 1.5), rnd() * 6.3, dense ? rr(2.2, 4.2) : k === 'b' && c[0] > .5 ? rr(2.6, 3.8) : rr(3, 5)), c]); } }
  // woods on the hillside behind the pits and behind the main stand
  { const seat = (x, z) => x > -45 && x < 128 && z > -58 && z < 60 || z > -13 && z < 64, road = (x, z) => { for (let i = 0; i < N; i += 2) if ((xy[i * 2] - x) ** 2 + (xy[i * 2 + 1] + z) ** 2 < 34 * 34) return true; return false; }; for (const [x0, x1, z0, z1, n, gap] of [[-330, 330, -118, -14, 420, .42], [-330, 330, 66, 128, 170, .38]]) for (let k = 0; k < n; k++) { const x = rr(x0, x1), z = rr(z0, z1), c0 = Math.sin(x * .045 + 1) + Math.sin(z * .07 + x * .02); if (c0 < -gap || seat(x, z) || road(x, z) || Math.hypot(x + 134, z - 66) < 40) continue; const c = KC[rnd() < .6 ? 'f' : 'a'][rnd() * 4 | 0]; near.push([M4(x, hAt(x, z) - .3, z, rnd() * 6.3, rr(3.6, 6.4)), c]); } }
  for (let k = 0; k < 14000 && far.length < 3000; k++) { const x = rr(tx0 + 60, tx0 + (nx - 6) * tst), z = -rr(ty0 + 60, ty0 + (ny - 6) * tst); let d = 1e9; for (let i = 0; i < N; i += 8) d = Math.min(d, (xy[i * 2] - x) ** 2 + (xy[i * 2 + 1] + z) ** 2); d = Math.sqrt(d); if (d < 85 || (x > -420 && x < 420 && z > -110 && z < 130) || rnd() > .25 + Math.min(d, 300) / 400) continue; const c = KC[rnd() < .72 ? 'f' : 'a'][rnd() * 4 | 0]; far.push([M4(x, hAt(x, z) - .4, z, rnd() * 6.3, rr(3.6, 6.6)), c]); }
  await Y();
  const leafM = through(std({ map: tLf, color: C(1, 1, 1), roughness: .8, alphaTest: .42, side: 2 }), '1.1,1.0,.55', .9); leafM.alphaToCoverage = true; chain(leafM, s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <color_fragment>', 'float lu=dot(diffuseColor.rgb,vec3(.3,.6,.1));diffuseColor.rgb=vec3(clamp(lu*5.5,.35,1.5));\n#include <color_fragment>'); }, 'leafday');
  const crown = (n, size, sd) => { const P = [], Nn = [], Uv = [], Ix = [], q = new THREE.Quaternion(), a = new V3(), c = new V3(), v = new V3(); let z = sd; const f = () => (z = (z * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, t = i * 2.39996, w = Math.sqrt(1 - y * y), rr0 = .50 + .34 * f(); c.set(Math.cos(t) * w * rr0 * 1.05, 1.62 + y * rr0 * .92, Math.sin(t) * w * rr0 * 1.05); a.set(f() - .5, (f() - .5) * .8, f() - .5).normalize(); q.setFromUnitVectors(new V3(0, 0, 1), a); const r = f() * 6.3, m = size * (.8 + .45 * f()); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, y1], k) => { v.set((x * Math.cos(r) - y1 * Math.sin(r)) * m * .5, (x * Math.sin(r) + y1 * Math.cos(r)) * m * .5, 0).applyQuaternion(q).add(c); P.push(v.x, v.y, v.z); v.y -= 1.45; v.normalize(); Nn.push(v.x, v.y, v.z); Uv.push(x * .5 + .5, y1 * .5 + .5); }); const b = i * 4; Ix.push(b, b + 1, b + 2, b, b + 2, b + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(Uv, 2)); g.setIndex(Ix); return g; };
  const trunk = new THREE.CylinderGeometry(.045, .085, 1.5, 6).translate(0, .75, 0), barkM = std({ color: C(.10, .078, .055), roughness: .95 }), G0 = crown(56, .82, 11), G1 = crown(12, 1.6, 5), Q = {};
  near.forEach(a => { const e = a[0].elements; (Q[Math.round(e[12] / 190) + '_' + Math.round(e[14] / 190)] ||= []).push(a); });
  for (const q in Q) for (const [ge, ma] of [[G0, leafM], [trunk, barkM]]) { const L = Q[q], o = new THREE.InstancedMesh(ge, ma, L.length); L.forEach((a, i) => { o.setMatrixAt(i, a[0]); if (ma === leafM) o.setColorAt(i, C(...a[1].map(v => v * rr(.8, 1.2)))); }); o.computeBoundingSphere(); world.add(o); }
  const o = new THREE.InstancedMesh(G1, leafM, far.length); far.forEach((a, i) => { o.setMatrixAt(i, a[0]); o.setColorAt(i, C(...a[1])); }); o.frustumCulled = false; world.add(o); world.userData.far = o; world.userData.nT = [near.length, far.length];
}
{ const [pg, pp, pu] = PADD[0]; for (let i = 0; i < pp.count; i++) { const x = pp.getX(i) + 44, z = pp.getZ(i) - 33.4; pp.setXYZ(i, x, Math.max(.012, hAt(x, z) + .07), z); pu.setXY(i, x, 60 + z); } pg.computeVertexNormals(); const o = new THREE.Mesh(pg, mRoad); o.receiveShadow = true; world.add(o); }
await Y();
/* ---------- pit building, garages, crew ---------- */
await Y();
const gx = i => (10 - i) * 7.2 + 3.6, pit = pack('pit', { refl: true, cast: true }); world.add(pit);
{ // the old stand, wall and fence on the far side, the thin wire and the long lines go: the lap's own pieces stand there now
  const cutT = (o, f) => { const p = o.geometry.attributes.position, ix = o.geometry.index, A = [], B = []; for (let i = 0; i < ix.count; i += 3) { const v = [0, 1, 2].map(k => ix.getX(i + k)), X = v.map(k => p.getX(k)), Y = v.map(k => p.getY(k)), Z = v.map(k => p.getZ(k)); (f(X, Y, Z) ? B : A).push(...v); } return [A, B]; };
  for (const o of [...pit.children]) { const n = o.material.name; if (!o.geometry.index) continue; if (n === 'wire') { pit.remove(o); continue; }
    if (['conc', 'stp', 'red', 'alu', 'wall'].includes(n)) o.geometry.setIndex(cutT(o, (X, Y, Z) => (Math.min(...Z) + Math.max(...Z)) / 2 > 30.9)[0]);
    if (n === 'paintw') { o.geometry.setIndex(cutT(o, X => Math.max(...X) - Math.min(...X) > 60)[0]); } if (n === 'paintw' || n === 'painty') { o.position.y = .03; }
    if (n === 'wall') { const [a, b] = cutT(o, (X, Y) => Math.min(...Y) > 8.3), g = o.geometry.clone(); o.geometry.setIndex(a); g.setIndex(b); o.material = std({ color: C(.40, .41, .42), roughness: .72, normalMap: con, normalScale: N2(.15) }); const t = new THREE.Mesh(g, std({ color: C(.075, .078, .085), roughness: .7 })); t.castShadow = t.receiveShadow = true; t.layers.enable(RL); pit.add(t); } } }
// the garages are rebuilt below as clean studios, so clear out everything the pit model has inside them
// garage 7 changed project: take its old raised letters off the wall and paint the new name in the same place
await Y();
pit.children.forEach(o => { if (o.material.name !== 'white') return; const p = o.geometry.attributes.position, ix = o.geometry.index, out = [], hit = v => { const x = p.getX(v), y = p.getY(v), z = p.getZ(v); return x > 28.9 && x < 35.9 && y > 3.5 && y < 4.6 && z > .54 && z < .6; }; for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i), b = ix.getX(i + 1), c = ix.getX(i + 2); if (!(hit(a) && hit(b) && hit(c))) out.push(a, b, c); } o.geometry.setIndex(out); });
await Y();
{ const c = document.createElement('canvas'); c.width = 1360; c.height = 200; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.font = '700 176px Onest,sans-serif'; x.fillText('7', 14, 108); x.fillRect(196, 14, 5, 172); let z = 128; const T = GARAGES[6].n.toUpperCase(); x.font = `700 ${z}px Onest,sans-serif`; while (x.measureText(T).width > 1120) x.font = `700 ${--z}px Onest,sans-serif`; x.fillText(T, 232, 108); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; const m = std({ color: C(.52, .50, .47), map: t, transparent: true, roughness: .35, depthWrite: false }), o = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 1.0), m); o.position.set(gx(6), 4.05, .575); world.add(o); }
// one dark floor plate ran under all eleven at exactly the height of the new floors, which made the two flicker through each other
await Y();
pit.children.filter(o => o.material.name === 'gfloor').forEach(o => pit.remove(o));
await Y();
pit.children.forEach(o => { const p = o.geometry.attributes.position, ix = o.geometry.index; if (!ix) return; const inside = v => { const x = p.getX(v), y = p.getY(v), z = p.getZ(v), c = Math.abs(((x - 3.6) % 7.2 + 7.2 + 3.6) % 7.2 - 3.6); return x > -.2 && x < 79.4 && z < -.45 && z > -10.95 && y < 3.36 && c < 3.42; }, out = []; for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i), b = ix.getX(i + 1), c = ix.getX(i + 2); if (!(inside(a) && inside(b) && inside(c))) out.push(a, b, c); } if (out.length < ix.count) o.geometry.setIndex(out); });
// keep the apron clear: no spare nose stands or barriers in front of the openings, and the tool trolley sits clear of the pillar
await Y();
pit.children.forEach(o => { if (!/^(fas\d+|steel)$/.test(o.material.name) || !o.geometry.index) return; const p = o.geometry.attributes.position, ix = o.geometry.index, hit = v => { const x = p.getX(v), y = p.getY(v), z = p.getZ(v), c = ((x - 3.6) % 7.2 + 10.8) % 7.2 - 3.6; return x > 0 && x < 79.2 && y < 1.6 && z > .3 && z < 1.9 && c > 1.2 && c < 2.15; }, out = []; for (let i = 0; i < ix.count; i += 3) { const t = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)]; if (!t.every(hit)) out.push(...t); } if (out.length < ix.count) o.geometry.setIndex(out); });
delete W.inst.BAR; W.inst.TRO.forEach(a => { a[3] += .45; });
await Y();
for (const k in W.inst) W.inst[k] = W.inst[k].filter(a => !(a[7] > .45 && a[7] < 10.9 && a[3] > -.2 && a[3] < 79.4));
await Y();
pit.children.forEach(o => { if (['wire', 'painty', 'paintw', 'gfloor', 'apron'].includes(o.material.name)) o.castShadow = false; if (['wire', 'gfloor', 'apron', 'steel', 'panel'].includes(o.material.name)) o.layers.disable(RL); });
await Y();
for (const k in W.inst) { await Y(); world.add(inst('i_' + k, W.inst[k].map(a => { const m = new THREE.Matrix4().set(...a, 0, 0, 0, 1), c = new THREE.Matrix4().set(1, 0, 0, 0, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 1); return c.clone().multiply(m).multiply(c.clone().invert()); }), { cast: true })); }
await Y();
{
  GARAGES.forEach((g, i) => { const P = [[], [], []]; [[-3.25, -1.9, .5]].forEach(([dx, dy, a], k) => P[(i + k) % 3].push(M4(gx(i) + dx + rr(-.12, .12), 0, -dy, a + rr(-.4, .4), rr(.96, 1.04)))); P.forEach((m, q) => { if (!m.length) return; const o = inst('crew' + q, m, { cast: true, colors: m.map(() => COL[i]), tint: ['team0', 'capacc'] }); o.userData.x = gx(i); sets.push(o); world.add(o); }); });
}
// names stay on the building only: on the overhead arms the number and the name ran into each other
await Y();
for (let k = 0; k < 11; k++) for (const e of W['i_BM' + k]) if (e.m === 'white' && GC[e.k]) { const g = GC[e.k], p = g.attributes.position, ix = g.index, out = []; for (let i = 0; i < ix.count; i += 3) { const t = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)]; if (!t.every(v => Math.abs(p.getX(v)) > .127)) out.push(...t); } g.setIndex(out); }
await Y();
{ // the pit building closed on every side, from the ground up to the roof
  const wm = std({ color: C(.40, .41, .42), roughness: .72, normalMap: con, normalScale: N2(.15) }), gm = std({ color: C(.035, .05, .065), roughness: .12, metalness: .3 }), tm = std({ color: C(.10, .105, .115), roughness: .6 }), dm = std({ color: C(.16, .17, .18), roughness: .55 }), PB = [], add = (g, m, x, y, z) => { PB.push([g.translate(x, y, z), m]); }, bx = (w, h, d, x, y, z, m = wm) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z);
  for (const [x, s] of [[80.75, 1], [-1.95, -1]]) { const sh = new THREE.Shape(); [[11.1, -.3], [-.55, -.3], [-.55, 11.0], [11.1, 9.78]].forEach((p, i) => i ? sh.lineTo(...p) : sh.moveTo(...p)); add(new THREE.ExtrudeGeometry(sh, { depth: .4, bevelEnabled: false }).rotateY(Math.PI / 2), wm, x - .2, 0, 0); const f = x + s * .24; bx(.12, .32, 11.7, f, 3.95, -5.27, tm); bx(.12, .22, 11.7, f, 8.75, -5.27, tm); bx(.08, 1.7, 9.6, f, 6.5, -5.4, gm); for (let k = 0; k < 6; k++) bx(.12, 1.7, .12, f + s * .02, 6.5, -10.2 + k * 1.92, tm); bx(.08, 2.3, 1.2, f, 1.15, -8.2, dm); bx(.08, 1.1, 4.2, f, 2.2, -3.6, gm); }
  bx(82.7, 10.0, .4, 39.4, 4.7, -11.15); for (const y of [1.95, 6.5]) { bx(79, 1.5, .1, 39.4, y, -11.4, gm); for (let k = 0; k < 27; k++) bx(.16, 1.5, .14, k * 3.04, y, -11.42, tm); } bx(82.8, .32, .14, 39.4, 3.95, -11.4, tm); mergeM(PB).forEach(o => { o.castShadow = o.material === wm; o.layers.enable(RL); world.add(o); });  }
// roller doors, one per garage
const ribs = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const x = c.getContext('2d'); for (let y = 0; y < 256; y++) { const v = 150 + 70 * Math.sin(y / 256 * Math.PI * 2 * 16); x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(0, y, 4, 1); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = 1000; return t; })();
await Y();
const doors = GARAGES.map((g, i) => { const o = new THREE.Mesh(new THREE.BoxGeometry(6.74, 3.3, .06).translate(0, -1.65, 0), std({ color: C(.44, .42, .39), roughness: .5, metalness: .4, bumpMap: ribs, bumpScale: 6, map: ribs })); o.position.set(gx(i), 3.34, -.24); o.layers.enable(RL); o.castShadow = true; world.add(o); o.userData.k = 1; return o; });
function makeRoom(col, i, open) {
  const grp = new THREE.Group(), base = new THREE.Color(col), suit = shade6(base);
  const sg = new RoundedBoxGeometry(6.66, 3.32, 14.2, 10, 1.15); sg.translate(0, 1.672, -3.6); { const q = sg.attributes.position, ix = sg.index, o = [], N = ix ? ix.count : q.count, at = k => ix ? ix.getX(k) : k; for (let k = 0; k < N; k += 3) { const t = [at(k), at(k + 1), at(k + 2)]; if (!t.every(v => q.getZ(v) > -.44)) o.push(...t); } sg.setIndex(o); }
  grp.add(new THREE.Mesh(sg, new THREE.ShaderMaterial({ side: 1, uniforms: { c: { value: base } }, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 p;uniform vec3 c;void main(){if(p.z>-.36)discard;float d=length((p-vec3(-.3,1.75,-9.5))*vec3(.30,.42,.16));float g=exp(-d*d*1.5);float fl=smoothstep(.9,.0,p.y);vec3 a=mix(c*.62,c*1.75+vec3(.05),g);a=mix(a,c*(1.05+.35*g),fl*.75);a*=mix(.72,1.,smoothstep(-.6,-4.,p.z));gl_FragColor=vec4(a,mix(1.,.4,smoothstep(.0122,.0160,p.y)));}` })));
  if (open) { // a free-standing room needs an outside: a rounded casing in the same colour
    const rr2 = (q, w, y0, y1, r) => { q.moveTo(-w + r, y0); q.lineTo(w - r, y0); q.quadraticCurveTo(w, y0, w, y0 + r); q.lineTo(w, y1 - r); q.quadraticCurveTo(w, y1, w - r, y1); q.lineTo(-w + r, y1); q.quadraticCurveTo(-w, y1, -w, y1 - r); q.lineTo(-w, y0 + r); q.quadraticCurveTo(-w, y0, -w + r, y0); };
    const sh = new THREE.Shape(), ho = new THREE.Path(); rr2(sh, 3.56, -.25, 3.56, 1.3); rr2(ho, 3.36, -.02, 3.36, 1.13); sh.holes.push(ho); const c = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 10.6, bevelEnabled: false, curveSegments: 20 }).translate(0, 0, -10.95), std({ color: base.clone().multiplyScalar(.8), roughness: .55 })); c.castShadow = true; c.layers.enable(RL); grp.add(c); grp.children[0].layers.enable(RL);
  }
  if (!open) { // the opening: a flat frame that closes the gap between the square bay and the curved room
    const sh = new THREE.Shape([[-3.6, 0], [3.6, 0], [3.6, 3.36], [-3.6, 3.36]].map(q => new THREE.Vector2(...q))), ho = new THREE.Path(), w = 3.32, y0 = .014, y1 = 3.32, R1 = 1.15; ho.moveTo(-w + R1, y0); ho.lineTo(w - R1, y0); ho.absarc(w - R1, y0 + R1, R1, -Math.PI / 2, 0); ho.lineTo(w, y1 - R1); ho.absarc(w - R1, y1 - R1, R1, 0, Math.PI / 2); ho.lineTo(-w + R1, y1); ho.absarc(-w + R1, y1 - R1, R1, Math.PI / 2, Math.PI); ho.lineTo(-w, y0 + R1); ho.absarc(-w + R1, y0 + R1, R1, Math.PI, Math.PI * 1.5); sh.holes.push(ho);
    const f = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .05, bevelEnabled: false, curveSegments: 24 }).translate(0, 0, -.40), std({ color: base.clone().multiplyScalar(.55), roughness: .5 })); f.receiveShadow = true; f.layers.enable(RL); grp.add(f);
  }
  if (!open && VID[i]?.real) { world.add(grp); return { grp, hero: null, crew: [], col }; }
  const blob = (x, z, w, d, o) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: BLOB, color: base.clone().multiplyScalar(.10), transparent: true, opacity: o, depthWrite: false, fog: false })); q.rotation.x = -Math.PI / 2; q.position.set(x, .024, z); grp.add(q); }; blob(.15, -5.15, 4.6, 4.0, .85); W.place[i].forEach(([k, x, y, z]) => { if (z < .1 && Math.hypot(x, y) > 1.3) blob(x + .05, -5.05 - y - .03, .62, .55, .8); });
  const hero = model('hero' + i); hero.position.set(0, .02, -5.05);
  const crew = W.place[i].map(([k, x, y, z, a], q) => { const w = worker(k, suit); w.position.set(x, z, -y); w.rotation.y = -a * Math.PI / 180; Object.assign(w.userData, { a: w.rotation.y, y: z, f: q * 1.7 }); hero.add(w); return w; });
  grp.add(hero); world.add(grp); return { grp, hero, crew, col };
}
/* a glass screen in the middle of a garage: the crew work on it while the project video plays inside.
   The video is a normal web video behind the 3D picture; the screen is a window onto it, so it stays sharp and the crew can stand in front. */
const VID = Object.fromEntries([...Array(11).keys()].map(i => [i, { real: 1, sw: 3.12, bot: .84, z: -.96, dist: 5.51 }]));
const rrect = (q, w, h, r) => { q.moveTo(-w + r, -h); q.lineTo(w - r, -h); q.absarc(w - r, -h + r, r, -Math.PI / 2, 0); q.lineTo(w, h - r); q.absarc(w - r, h - r, r, 0, Math.PI / 2); q.lineTo(-w + r, h); q.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI); q.lineTo(-w, -h + r); q.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5); return q; };
function glassScreen(r, i, o) {
  const w = o.sw / 2, h = w * 9 / 16, b = .10, g = new THREE.Group(), base = new THREE.Color(r.col), disc = std({ color: r.col }); if (!o.real) { disc.copy(r.hero.children[0].material); disc.vertexColors = false; } g.position.set(0, o.bot + h + b, o.z); const add = (geo, m, y = 0, z = 0) => { const q = new THREE.Mesh(geo, m); q.position.set(0, y, z); g.add(q); return q; };
  const fs = rrect(new THREE.Shape(), w + b, h + b, .155); fs.holes.push(rrect(new THREE.Path(), w, h, .095));
  // the same glass as the cards: tinted, see-through, light along the top edge
  const fr = add(new THREE.ExtrudeGeometry(fs, { depth: .05, bevelEnabled: true, bevelSize: .010, bevelThickness: .012, bevelSegments: 4, curveSegments: 24 }), new THREE.ShaderMaterial({ transparent: true, depthWrite: true, uniforms: { c: { value: base }, H: { value: new THREE.Vector4(w + b, h + b, .155, b) } }, vertexShader: 'varying vec3 p,n;void main(){p=position;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 p,n;uniform vec3 c;uniform vec4 H;void main(){vec2 q=abs(p.xy)-H.xy+H.z;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-H.z;float w=fwidth(d)+.0015,o=smoothstep(-.012-w,-.004,d),i=smoothstep(-H.w+.012+w,-H.w+.004,d),t=smoothstep(-1.,1.,p.y/H.y*.8-p.x/H.x*.45);vec3 k=mix(c*.34+vec3(.012,.012,.022),vec3(1.),.05+.13*t);float s=1.-smoothstep(.3,.9,abs(n.z));k=mix(k,vec3(1.),(o*(.34+.5*t)+i*.18)*.9);k=mix(k,c*1.1+vec3(.25),s*.5);gl_FragColor=vec4(k,${o.real ? '1.+0.' : '.66+.3'}*max(o,i));}` })); fr.castShadow = true; fr.renderOrder = 3;
  const back = add(new THREE.ShapeGeometry(rrect(new THREE.Shape(), w + .01, h + .01, .1), 20), std({ color: base.clone().multiplyScalar(.35), roughness: .5, side: 2 }), 0, -.012); back.castShadow = true;
  const sg = new THREE.ShapeGeometry(rrect(new THREE.Shape(), w + .004, h + .004, .097), 20), P = sg.attributes.position, uv = sg.attributes.uv; for (let k = 0; k < P.count; k++) uv.setXY(k, P.getX(k) / w / 2 + .5, P.getY(k) / h / 2 + .5);
  const pt = new THREE.Texture(); pt.colorSpace = THREE.SRGBColorSpace; const need = () => { if (r.pt) return; r.pt = 1; IL.load('p_' + GARAGES[i].m + '.jpg' + VER, im => { pt.image = im; pt.needsUpdate = true; }, undefined, () => { r.pt = 0; }); }; r.need = need; const sm = new THREE.ShaderMaterial({ blending: THREE.NoBlending, uniforms: { m: { value: pt }, on: { value: 0 } }, vertexShader: QV.replace('gl_Position=vec4(position.xy,0.,1.);', 'gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);'), fragmentShader: 'varying vec2 u;uniform sampler2D m;uniform float on;void main(){float s=smoothstep(.16,0.,abs(u.x*.9+u.y*.42-.36))*.010+smoothstep(.05,0.,abs(u.x*.9+u.y*.42-.56))*.008;gl_FragColor=on>.5?vec4(vec3(s),-15.):vec4(texture2D(m,u).rgb*1.15,1.);}' }); add(sg, sm, 0, .012); if (o.real) { const q = add(sg, new THREE.MeshBasicMaterial({ map: pt, color: C(.9, .9, .9), fog: false }), 0, .014); q.layers.set(RL); g.children.forEach(k => k.layers.enable(RL)); q.layers.set(RL); sm.userData = q; }
  if (!o.real) { const steel = std({ color: base.clone().lerp(new THREE.Color(.75, .85, 1.1), .62), roughness: .38, metalness: 0 }); for (const x of [-.55, .55]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.042, .042, o.bot + .5, 24), steel), f = new THREE.Mesh(new THREE.CylinderGeometry(.16, .19, .05, 36), steel); p.position.set(x, (o.bot + .5) / 2 + .16, o.z - .07); f.position.set(x, .185, o.z - .07); for (const q of [p, f]) { q.castShadow = q.receiveShadow = true; r.hero.add(q); } } }
  if (!o.real) { const names = W['hero' + i].map(e => e.m); r.hero.children.slice(0, names.length).forEach((q, k) => { if (o.drop.includes(names[k])) q.visible = q.castShadow = false; }); r.hero.children.filter(q => q.isMesh && !q.visible).forEach(q => r.hero.remove(q));
  o.crew.forEach(([x, y, z, a, box], k) => { const c = r.crew[k]; c.position.x = x; if (y != null) c.position.y = y; c.position.z = z; c.rotation.y = -a * Math.PI / 180; c.userData.a = c.rotation.y; c.userData.y = c.position.y; if (box) { const q = new THREE.Mesh(new RoundedBoxGeometry(.50, box, .46, 5, .05), disc); q.position.set(x, .16 + box / 2, z); q.castShadow = q.receiveShadow = true; r.hero.add(q); } }); }
  r.hero.add(g); r.vid = { g, w, h, b, bot: o.bot, sm, dist: o.dist || 4.86, max: o.real ? .97 : 1.16 };
}
/* a working race garage: modelled at real size, its light ray traced beforehand and stored in three pictures */
const GEXP = 1.06;
function traces(w, h) { // the monitors: moving lines only, no words or numbers
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const W4 = w / 4, H2 = h / 2, col = ['#7fc4ff', '#ffffff', '#ffb547', '#66e0a3'];
  const draw = s => { x.fillStyle = '#0a1226'; x.fillRect(0, 0, w, h); for (let k = 0; k < 8; k++) { const ox = k % 4 * W4, oy = (k >> 2) * H2; x.save(); x.beginPath(); x.rect(ox + 1, oy + 1, W4 - 2, H2 - 2); x.clip(); x.fillStyle = k % 3 ? '#0c1730' : '#10204a'; x.fillRect(ox, oy, W4, H2); x.strokeStyle = 'rgba(140,170,230,.16)'; x.lineWidth = 1; for (let q = 1; q < 6; q++) { x.beginPath(); x.moveTo(ox, oy + q * H2 / 6); x.lineTo(ox + W4, oy + q * H2 / 6); x.stroke(); }
    if (k % 4 === 3) { for (let q = 0; q < 9; q++) { const v = (.35 + .3 * Math.sin(s * .9 + q * 1.3 + k) + .2 * Math.sin(s * 2.1 + q * 2.7)) * H2 * .8; x.fillStyle = col[q % 2]; x.fillRect(ox + W4 * (.08 + q * .096), oy + H2 * .92 - v, W4 * .06, v); } }
    else for (let l = 0; l < 3; l++) { x.strokeStyle = col[(l + k) % 4]; x.lineWidth = 2.4; x.beginPath(); for (let q = 0; q <= 60; q++) { const u = q / 60 * 9 + s * (1 + k * .13), y = Math.sin(u * 1.1 + l * 2 + k) * .5 + Math.sin(u * 2.7 + l) * .3 + Math.sin(u * 6.1 + k * 3) * .12; x[q ? 'lineTo' : 'moveTo'](ox + W4 * q / 60, oy + H2 * (.24 + l * .27 + y * .13)); } x.stroke(); } x.restore(); } t.needsUpdate = true; };
  draw(0); return { t, draw };
}
let SG = null; const teamPaint = (m, T) => { const old = m.onBeforeCompile; m.onBeforeCompile = (s, R) => { old && old(s, R); s.uniforms.uT = { value: T }; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uT;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{vec3 e=totalEmissiveRadiance;float k=max(0.,e.b-max(e.r,e.g));totalEmissiveRadiance=vec3(e.r,e.g,e.b-k)+uT*k;}'); }; const ck = m.customProgramCacheKey(); m.customProgramCacheKey = () => ck + 'paint'; return m; };
function realGarage(r, i) {
  r.grp.clear(); r.hero = new THREE.Group(); r.hero.position.set(0, .02, -5.05); r.grp.add(r.hero); r.real = 1; const base = new THREE.Color(r.col), suit = shade6(base).multiplyScalar(i === 6 ? .72 : 1.05), g = new THREE.Group(); g.scale.setScalar(.6); g.position.set(0, .016, -5.05); r.grp.add(g);
  { const sh = new THREE.Shape([[-3.6, 0], [3.6, 0], [3.6, 3.36], [-3.6, 3.36]].map(q => new THREE.Vector2(...q))); sh.holes.push(new THREE.Path([[-3.42, .001], [3.42, .001], [3.42, 3.21], [-3.42, 3.21]].map(q => new THREE.Vector2(...q)))); const f = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .05, bevelEnabled: false }).translate(0, 0, -.44), std({ color: base.clone().multiplyScalar(.55), roughness: .5 })); f.receiveShadow = true; f.layers.enable(RL); r.grp.add(f); }
  const mx = Math.max(base.r, base.g, base.b), T = i === 6 ? null : base.clone().multiplyScalar(1.25 / mx), pt = m => T ? teamPaint(m, T) : m;
  const first = !SG; if (first) { SG = {};
  const GE = {}, bright = { e_tube: 9, e_soft: 3.6, e_rim: 2.6 }, tint = { e_tube: [1, .97, .92], e_soft: [.97, .98, 1], e_rim: [.55, .75, 1] }, LMx = { floor: tGF, shell: tGS, kit: tGK }, tr = traces(1024, 448), tmp = new THREE.Scene(), eg = new THREE.Group(); tmp.background = C(.26, .23, .21); eg.position.y = -1.2; tmp.add(eg);
  for (const e of W.g) { const q = geo(e); q.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(e.b, e.uv, e.nv * 2), 2, true)); GE[e.m] = q; const m = bright[e.m] ? new THREE.MeshBasicMaterial({ color: C(...tint[e.m].map(v => v * bright[e.m])), fog: false }) : new THREE.MeshBasicMaterial({ map: LMx[e.m] || tr.t, color: C(GEXP, GEXP, GEXP), fog: false }); eg.add(new THREE.Mesh(q, m)); }
  { const d = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 2.9), new THREE.MeshBasicMaterial({ color: C(.8, .82, .86), side: 2 })); d.position.set(0, 3.06, -1.6); eg.add(d); }
  const pm = new THREE.PMREMGenerator(R), env = pm.fromScene(tmp, .012, .1, 60).texture; pm.dispose();
  const lit = (map, o) => std({ color: 0, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: GEXP, envMap: env, envMapIntensity: 1, roughness: .34, metalness: 0, fog: false, ...o });
  const fl = lit(tGF, { roughness: .9, envMapIntensity: 0 }); fl.onBeforeCompile = s => { Object.assign(s.uniforms, { uRe: U.refl, uRM: U.reflM }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying vec4 vR;uniform mat4 uRM;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;vR=uRM*vec4(vW,1.);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying vec4 vR;uniform sampler2D uRe;').replace('#include <opaque_fragment>', `{vec3 vd=normalize(cameraPosition-vW);float fr=.055+.75*pow(1.-max(vd.y,0.),4.);vec2 b=vR.xy/vR.w;vec3 rc=vec3(0.);float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.5);for(int i=0;i<12;i++){float f=float(i)+j;vec2 q=vec2(cos(f*2.4),sin(f*2.4)*2.4)*sqrt(f/12.)*.0085;rc+=min(texture2D(uRe,b+q).rgb,vec3(6.));}outgoingLight=mix(totalEmissiveRadiance,rc/12.,clamp(fr,0.,.8));}\n#include <opaque_fragment>`); }; fl.customProgramCacheKey = () => 'gfl';
  Object.assign(SG, { GE, bright, tint, tr, env, lit, fl, MC: {}, last: 0 }); }
  const { GE, bright, tint, tr, env, lit, fl, MC } = SG;
  for (const e of W.g) { const q = GE[e.m], m = e.m === 'floor' ? fl : e.m === 'shell' ? pt(lit(tGS, { roughness: .42, envMapIntensity: .55 })) : e.m === 'kit' ? pt(lit(tGK, { roughness: .30, envMapIntensity: .75 })) : e.m === 'e_rim' && T ? new THREE.MeshBasicMaterial({ color: T.clone().lerp(C(1, 1, 1), .35).multiplyScalar(bright.e_rim), fog: false }) : SG['m' + e.m] ||= e.m === 'scr' ? new THREE.MeshBasicMaterial({ map: tr.t, color: C(1.25, 1.25, 1.25), fog: false }) : new THREE.MeshBasicMaterial({ color: C(...tint[e.m].map(v => v * bright[e.m])), fog: false }), o = new THREE.Mesh(q, m); o.receiveShadow = e.m !== 'floor'; if (e.m !== 'floor') o.layers.enable(RL); g.add(o); if (e.m !== 'floor' && e.m !== 'shell' && e.m !== 'e_tube') (r.far ||= []).push(o); }
  // your car, dry and clean, lit by this room
  const mg = (n, c) => { const k = n + (c ? c.getHexString() : ''); if (MC[k]) return MC[k]; const m = mat(n).clone(); m.envMap = env; m.envMapIntensity = 1; if (c) m.color.copy(c); return MC[k] = m; }, pk = (n, skip = []) => { const p = pack(n, { refl: true, cast: true, map: mg }); p.children.filter((q, k) => skip.includes(W[n][k].m)).forEach(q => p.remove(q)); return p; };
  let cr = SG.car && SG.car.clone(); if (!cr) { cr = SG.car = new THREE.Group(); cr.add(carKit(pk('car', ['rain', 'tcam']))); const sw = pk('sw', ['sleeve', 'suitb']); sw.position.set(.36, .60, 0); cr.add(sw); [[1.62, .80, 'wf', .352], [1.62, -.80, 'wf', .352], [-1.72, .765, 'wr', .36], [-1.72, -.765, 'wr', .36]].forEach(([x, y, n, q]) => { const m = tyreF1(n); if (y < 0) m.rotation.y = Math.PI; m.position.set(x, q, -y); cr.add(m); }); cr.rotation.y = -Math.PI / 3; cr.position.set(0, 0, .12); } const bd = r.body = new THREE.Group(); g.add(bd); bd.add(cr);
  r.crew = W.crewAt.map(([k, x, z, a], q) => { const w = new THREE.Group(); for (const e of W['w_k_' + k]) { const o = new THREE.Mesh(GC[e.k] ||= geo(e), mg(e.m, e.m === 'team0' || e.m === 'capacc' ? suit : null)); o.castShadow = o.receiveShadow = true; o.layers.enable(RL); w.add(o); } w.position.set(x, 0, z); w.rotation.y = a * Math.PI / 180; Object.assign(w.userData, { k: 'k_' + k, a: w.rotation.y, y: 0, f: q * 1.7 }); bd.add(w); return w; });
  r.tick = t => { if (Math.abs(t - SG.last) > .12) { SG.last = t; tr.draw(t); } };
}
const ROOMS = []; for (let i = 0; i < GARAGES.length; i++) { const r = makeRoom(GARAGES[i].c, i); r.grp.position.x = gx(i); r.grp.userData.x = gx(i); sets.push(r.grp); ROOMS.push(r); if (VID[i]) { if (VID[i].real) realGarage(r, i); glassScreen(r, i, VID[i]); } await Y(); }
// three more rooms outside the garages, each facing back towards the car
await Y();
const PAV = Object.fromEntries([['certs', 11, ROOMC.certs, -46, -2.3, 1.6]].map(([k, i, c, x, z, sc]) => { const r = makeRoom(c, i, true); r.grp.rotation.y = Math.PI / 2; r.grp.scale.setScalar(sc); r.grp.position.set(x, 0, z); r.grp.visible = k === 'certs'; r.grp.updateMatrixWorld(true); r.sc = sc; return [k, r]; }));
await Y();
/* the finish: a real podium on the pit wall side of the straight */
await Y();
const podium = new THREE.Group(); {
  podium.add(model('hero12')); const lab = (w, h, x, y, z, draw, k = .5) => { const m = screen(Math.round(w * 260), Math.round(h * 260), draw, 0); m.color = C(1, 1, 1); m.map = m.emissiveMap; m.emissiveIntensity = k * .3; m.roughness = .5; const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.receiveShadow = true; podium.add(o); };
  [[0, 2.3, .78, 1.33, 1, 'winner'], [-2.42, 2.26, .46, 1.18, 2, 'stander'], [2.42, 2.26, .24, 1.07, 3, 'stander']].forEach(([x, w, h, y, n, who]) => {
    lab(w, h, x, y, .875, (c, W, H) => { c.fillStyle = '#f7f4ef'; c.fillRect(0, 0, W, H); c.fillStyle = '#b0141c'; c.textAlign = 'center'; c.font = `600 ${Math.round(H * 1.02)}px ${DF}`; c.fillText(String(n), W / 2, H * .87); });
    const top = [1.90, 1.58, 1.34][n - 1], p = pack(who, { cast: true }); p.position.set(x, top, .1); p.rotation.y = (n - 1) * (n === 2 ? .18 : -.12); podium.add(p); p.children.filter(o => o.material.name === 'helmetm').forEach(o => p.remove(o)); const hl = pack('helmet', { cast: true }); hl.scale.setScalar(1.13); hl.rotation.y = -Math.PI / 2; hl.position.set(W.head[0], W.head[1] - .13, W.head[2] - .012); p.add(hl); const cup = model('hero15'), q = n === 1 ? .36 : .27; cup.scale.setScalar(q); cup.position.set(x + (n === 3 ? .72 : -.74), top - .16 * q, .42); podium.add(cup);
  });
  lab(10, 3.8, 0, 3.15, -1.29, (c, W, H) => { c.fillStyle = '#f7f4ef'; c.fillRect(0, 0, W, H); c.fillStyle = '#b0141c'; c.fillRect(0, 0, W, H * .30); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = `600 ${Math.round(H * .2)}px ${DF}`; c.fillText('Justin S Sharon', W / 2, H * .222); for (let i = 0; i < 40; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#17130f' : '#f7f4ef'; c.fillRect(i * W / 40, H * .30 + j * W / 40, W / 40 + 1, W / 40 + 1); } });
  podium.position.set(52, 0, 12.7); podium.visible = false; world.add(podium);
}
await Y();
/* contact: a giant letter at the trackside, in front of the wheel */
await Y();
const CONTACT = (() => {
  const grp = new THREE.Group(), hero = model('hero13'), suit = shade6(new THREE.Color(ROOMC.end)); hero.position.y = -.16; const crew = W.place[13].map(([k, x, y, z, a], q) => { const w = worker(k, suit); w.position.set(x, z < .3 ? .16 : z, -y); w.rotation.y = -a * Math.PI / 180; Object.assign(w.userData, { a: w.rotation.y, y: w.position.y, f: q * 1.7 }); hero.add(w); return w; });
  grp.add(hero); grp.scale.setScalar(2); grp.position.set(-73.1, 0, 28.9); grp.rotation.y = Math.atan2(11.6, -4.2); grp.visible = false; world.add(grp); return { grp, hero, crew, sc: 2 };
})();
const inLight = new THREE.SpotLight(0xffe2c4, 0, 26, .78, .7, 1.7); inLight.castShadow = true; inLight.shadow.mapSize.set(1024, 1024); inLight.shadow.bias = -.0008; inLight.shadow.camera.near = .2; world.add(inLight, inLight.target);
await Y();
/* tower of certificates */
await Y();
{
  const t = pack('tower', { refl: true, cast: true }); t.position.set(-46, 0, 10.9); world.add(t);
  const a = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 14.4), screen(600, 2880, (x, w, h) => { x.fillStyle = '#08090c'; x.fillRect(0, 0, w, h); const s = h / 13; CERTS.forEach((c, i) => { const y = i * s; x.fillStyle = i % 2 ? '#14161c' : '#0c0d12'; x.fillRect(0, y + 4, w, s - 8); x.fillStyle = '#d3131b'; x.fillRect(0, y + 4, 12, s - 8); x.fillStyle = '#fff'; x.font = `600 56px ${DF}`; const L = wrap(x, c[0], w - 90); L.forEach((l, k) => x.fillText(l, 44, y + 74 + k * 58)); x.fillStyle = '#ffb46a'; x.font = `500 36px ${TF}`; x.fillText(c[1], 44, y + s - 30); }); }, 1.6)); a.rotation.y = Math.PI / 2; a.position.set(-46 + .79, 12.9, 10.9); a.layers.enable(RL); world.add(a);
  const b = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 4), screen(740, 800, (x, w, h) => { x.fillStyle = '#d3131b'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = `600 178px ${DF}`; x.fillText('Justin', 60, 330); x.font = `500 74px ${TF}`; x.fillText('13 certificates', 64, 450); for (let i = 0; i < 10; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) x.fillRect(i * 74, 640 + j * 74, 74, 74); }, 1.3)); b.rotation.y = Math.PI / 2; b.position.set(-46 + 1.13, 22.3, 10.9); b.layers.enable(RL); world.add(b);
}
await Y();
/* grandstand crowd */
await Y();
{
  const g1 = new THREE.CapsuleGeometry(.2, .38, 1, 5).translate(0, .3, 0), g2 = new THREE.IcosahedronGeometry(.125, 0).translate(0, .82, 0), M = [], cols = [[.45, .01, .02], [.5, .03, .03], [.55, .55, .55], [.03, .03, .04], [.6, .26, .02], [.03, .08, .3], [.05, .3, .3], [.4, .02, .03]];
  for (let r = 0; r < 0; r++) for (let x = -69; x < 229; x += .74) if (rnd() < .8) M.push([x + rr(-.1, .1), 1.7 + r * .47 + (rnd() < .2 ? .3 : 0), 36.5 + r * .85]);
  const mk = (g, cf) => { const m = std({ color: 0xffffff, roughness: .85 }); m.onBeforeCompile = s => { s.uniforms.uTi = U.t; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTi;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat ph=instanceMatrix[3].x*1.7+instanceMatrix[3].z*2.3;transformed.y+=max(0.,sin(uTi*5.+ph))*.10*step(.55,fract(ph*.37));'); }; const B = {}; M.forEach((p, i) => (B[Math.floor(p[0] / 40)] ||= []).push(i)); for (const k in B) { const o = new THREE.InstancedMesh(g, m, B[k].length); B[k].forEach((i, j) => { o.setMatrixAt(j, M4(...M[i], Math.PI, 1)); o.setColorAt(j, cf(i)); }); o.computeBoundingSphere(); world.add(o); } };
  mk(g1, i => C(...cols[(i * 7 + (i >> 3)) % 8])); mk(g2, i => C(...[[.32, .19, .12], [.42, .27, .19], [.2, .11, .07]][i % 3]));
}
await Y();
/* start gantry with five red lights */
const lamps = [];
await Y();
{
  const G = new THREE.Group(), k = mat('black'), b = (w, h, d, x, y, z, m = k) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.layers.enable(RL); G.add(o); return o; };
  for (const z of [10.6, 29.4]) { for (const a of [-.35, .35]) for (const c of [-.35, .35]) b(.1, 7.4, .1, a, 3.7, z + c); for (let y = 0; y < 8; y++) { const o = b(.05, 1.15, .05, .35, .5 + y * .92, z); o.rotation.x = y % 2 ? .65 : -.65; } }
  b(.8, 1.5, 19.6, 0, 7.4, 20, mat('sign')); b(.35, .7, 7.4, .5, 5.85, 20);
  for (let i = 0; i < 5; i++) for (const y of [6.02, 5.68]) { const m = emi(1, .02, .015, 0), o = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .06, 24).rotateZ(Math.PI / 2), m); o.position.set(.7, y, 20 + (i - 2) * 1.3); o.layers.enable(RL); G.add(o); (lamps[4 - i] ||= []).push(m); }
  const s = new THREE.Mesh(new THREE.PlaneGeometry(18.6, 1.3), screen(2232, 156, (x, w, h) => { { const q = x.createLinearGradient(0, 0, w, 0); q.addColorStop(.42, '#1c8a4c'); q.addColorStop(.58, '#1c62b4'); x.fillStyle = q; } x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = `600 122px ${DF}`; x.textAlign = 'center'; x.fillText('Welcome to my lap', w / 2, 120); }, .8)); s.rotation.y = Math.PI / 2; s.position.set(.42, 7.4, 20); s.layers.enable(RL); G.add(s);
  G.position.x = 212; world.add(G);
  const L = new THREE.Mesh(new THREE.PlaneGeometry(.2, 3).rotateX(-Math.PI / 2), mat('paintw')); L.position.set(258.2, .015, 20); world.add(L);
}
await Y();
await Y();
/* ferris wheel */
const fw = new THREE.Group(), fwS = new THREE.Group(), pods = []; {
  fw.add(pack('fwA', { cast: false })); fwS.add(pack('fwB')); fwS.position.y = 29; fw.add(fwS);
  const pc = [C(.5, .012, .014), C(.8, .8, .8), C(.02, .09, .35)]; const pg = W.fwG.map(e => [e, geo(e)]);
  const mk = pg.map(([e, g]) => { const o = new THREE.InstancedMesh(g, e.m === 'gpod' ? paint(C(1, 1, 1), { metalness: 0 }) : mat(e.m), 30); if (e.m === 'gpod') for (let i = 0; i < 30; i++) o.setColorAt(i, pc[i % 3]); o.frustumCulled = false; fw.add(o); return o; });
  const bulbs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.16, 0), emi(1, .62, .28, 5), 72); for (let i = 0; i < 72; i++) bulbs.setMatrixAt(i, M4(25 * Math.cos(i / 72 * 6.283), 25 * Math.sin(i / 72 * 6.283), i % 2 ? 1.75 : -1.75)); fwS.add(bulbs);
  fw.position.set(-134, 0, 66); fw.rotation.y = -1.08; world.add(fw);
  fw.userData.turn = a => { fwS.rotation.z = a; for (let i = 0; i < 30; i++) { const q = a + (i + .5) / 30 * 6.2832; const m = M4(25.3 * Math.cos(q), 29 + 25.3 * Math.sin(q), 0); mk.forEach(o => o.setMatrixAt(i, m)); } mk.forEach(o => o.instanceMatrix.needsUpdate = true); };
}
await Y();
/* ---------- skill walls you drive through ---------- */
const S0 = 700, walls = [], blocks = [], filler = new THREE.InstancedMesh(new THREE.BoxGeometry(1.9, .62, .62), std({ color: 0xffffff, roughness: .55, normalMap: con, normalScale: N2(.3) }), 160); filler.castShadow = true; filler.layers.enable(RL); filler.frustumCulled = false; world.add(filler); let fc = 0;

await Y();
/* ---------- path the car follows ---------- */
const PTS = []; {
  const q = (x, z) => PTS.push([x, 0, z]), z1 = 20, z2 = 7.1;
  for (let x = 262; x > -125; x -= 2) q(x, x > 212 ? z1 : lerp(z1, z2, ease(212 - x, 0, 56)));
  for (let x = -125; x > -218; x -= 2) q(x, lerp(z2, z1, ease(-125 - x, 0, 90)));
  let i = 0; while (c3(i)[0] > -221) i++; const i0 = i; for (; i < N; i++) { const c = c3(i); if (i > N / 2 && Math.abs(c[2] - 20) < 1.5 && c[0] < 300 && c[0] > 0) break; PTS.push(c); }
  for (let x = PTS[PTS.length - 1][0] - 4; x > 36; x -= 4) q(x, z1);
}
await Y();
const PC = new THREE.CatmullRomCurve3(PTS.map(p => new V3(...p)), false, 'centripetal'); PC.arcLengthDivisions = PTS.length * 4;
await Y();
const PL = PC.getLength(), SMP = Math.ceil(PL / 1), pP = new Float32Array((SMP + 1) * 3); { const v = new V3(), le = PC.getLengths(), n = PC.arcLengthDivisions; let k = 0; for (let i = 0; i <= SMP; i++) { const t = i / SMP * PL; while (k < n - 1 && le[k + 1] < t) k++; const u = (k + (t - le[k]) / Math.max(1e-6, le[k + 1] - le[k])) / n; PC.getPoint(Math.min(1, u), v); pP.set([v.x, v.y, v.z], i * 3); } }
function at(s, d = 0, o = {}) {
  s = clamp(s, 0, PL - 1.01); const f = s / PL * SMP, i = Math.min(SMP - 1, f | 0), t = f - i, a = Math.max(0, i - 3), b = Math.min(SMP, i + 4), g = k => lerp(pP[i * 3 + k], pP[i * 3 + 3 + k], t);
  let tx = pP[b * 3] - pP[a * 3], ty = pP[b * 3 + 1] - pP[a * 3 + 1], tz = pP[b * 3 + 2] - pP[a * 3 + 2], l = Math.hypot(tx, tz); tx /= l; tz /= l; ty /= l;
  o.x = g(0) - tz * d; o.y = g(1); o.z = g(2) + tx * d; o.tx = tx; o.tz = tz; o.ty = ty; return o;
}
const sOfX = x => { let i = 0; while (i < SMP && pP[i * 3] > x) i++; return i / SMP * PL; };
const GS = GARAGES.map((g, i) => sOfX(gx(i))), sTower = sOfX(-22), sCert = sOfX(-37), sPitEnd = sOfX(-62), sFin = (() => { let i = SMP; while (pP[i * 3] < 59.5) i--; return i / SMP * PL; })();
const sSk = SKILLS.map((k, i) => sPitEnd + 640 + i * 230), sFly = sSk[4] + 170, sLand = PL - 620;
await Y();
{ // build the walls
  const o = {}, bg = new THREE.BoxGeometry(2.9, .74, .7); bg.clearGroups(); bg.addGroup(0, 24, 0); bg.addGroup(24, 12, 1);
  SKILLS.forEach(([name, list], w) => {
    const s = sSk[w]; at(s, 0, o); const yaw = Math.atan2(-o.tz, o.tx), cells = []; let k = 0;
    for (let r = 0; r < Math.ceil(list.length / 3); r++) { const n = Math.min(3, list.length - r * 3); for (let c = 0; c < n; c++) cells.push([(c - (n - 1) / 2) * 3.0, .39 + r * .78, list[k++]]); }
    const add = (mesh, d, h, extra) => { at(s, d, o); const b = { w, s, d, p: new V3(o.x, o.y + h, o.z), q: new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), yaw - Math.PI / 2), v: new V3(), a: new V3(), live: 0, mesh, ...extra }; b.p0 = b.p.clone(); b.q0 = b.q.clone(); blocks.push(b); };
    cells.forEach(([d, h, t], i) => { const red = (i + w) % 2, m = screen(580, 148, (x, W, H) => { x.fillStyle = red ? '#b10f17' : '#efebe6'; x.fillRect(0, 0, W, H); x.fillStyle = red ? '#fff' : '#17130f'; let z = 56; x.font = `600 ${z}px ${DF}`; while (x.measureText(t).width > W - 50) x.font = `600 ${--z}px ${DF}`; x.textAlign = 'center'; x.fillText(t, W / 2, H / 2 + z * .35); }, .42); m.color = C(.85, .85, .85); m.map = m.emissiveMap; m.emissiveIntensity = .16; m.roughness = .5; const pl = std({ color: red ? C(.35, .01, .015) : C(.6, .58, .55), roughness: .5 }); const q = new THREE.Mesh(bg, [pl, m]); q.castShadow = true; q.layers.enable(RL); world.add(q); add(q, d, h, {}); });
    for (const sd of [-1, 1]) for (let r = 0; r < 4; r++) for (let c = 0; c < (r < 2 ? 2 : 1); c++) { filler.setColorAt(fc, (fc % 3) ? C(.6, .58, .55) : C(.4, .012, .016)); add(null, sd * (5.75 + c * 1.95), .32 + r * .63, { i: fc++ }); }
  
  }); filler.count = fc;
}
const m4 = new THREE.Matrix4(), one = new V3(1, 1, 1), tq = new THREE.Quaternion();
function poseBlocks() { for (const b of blocks) if (b.mesh) { b.mesh.position.copy(b.p); b.mesh.quaternion.copy(b.q); } else filler.setMatrixAt(b.i, m4.compose(b.p, b.q, one)); filler.instanceMatrix.needsUpdate = true; } poseBlocks();

await Y();
const ARM = await pArm; const car = makeCar(); world.add(car.g); { const sh = car.show; car.show = (a, b) => { car.msg = b === 'km/h' ? null : [a, b]; sh(a, b); }; } car.ob = makeOnboard(car.body, (() => { const L = []; car.body.traverse(o => { if (!o.isMesh) return; const n = o.material.name; if (n === 'ecm') L.push([o, (x, y) => x > -1.3 && y > .6]); else if (n === 'black') L.push([o, (x, y, z) => x > -.6 && x < .2 && y > .72 && z < .25]); }); return [L, car.sw, car.tor]; })());
const tail = new THREE.PointLight(0xff2010, 0, 9, 2); tail.position.set(-2.8, .4, 0); tail.layers.enable(RL); inLight.layers.enable(RL); car.g.add(tail);

await Y();
/* ---------- GPU particles: born on the CPU, moved entirely in the vertex shader ---------- */
function particles(n, add, frag, grow, grav, drag, scene = world) {
  const g = new THREE.BufferGeometry(), a = new Float32Array(n * 3), b = new Float32Array(n * 4), c = new Float32Array(n * 4); c.fill(-1e3); g.setAttribute('position', new THREE.BufferAttribute(a, 3).setUsage(35048)); g.setAttribute('vel', new THREE.BufferAttribute(b, 4).setUsage(35048)); g.setAttribute('inf', new THREE.BufferAttribute(c, 4).setUsage(35048));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { t: U.t, h: { value: 800 }, fc: { value: FOG } },
    vertexShader: `attribute vec4 vel,inf;uniform float t,h;varying float k,rn;void main(){float a=t-inf.x;k=a/inf.y;rn=inf.w;vec3 p=position;if(k<0.||k>1.){gl_Position=vec4(9.,9.,9.,1.);return;}float D=${drag.toFixed(2)};p+=vel.xyz*(1.-exp(-a*D))/D;p.y=max(p.y-(${grav.toFixed(2)})*a*a*.5,position.y-inf.w*0.-1.2);p+=vec3(sin(t*1.3+inf.w*40.),0.,cos(t*1.1+inf.w*31.))*.12*a;vec4 q=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=min(inf.z*(1.+k*${grow.toFixed(2)})*h/max(-q.z,.3)*projectionMatrix[1][1]*.5,420.);}`,
    fragmentShader: `varying float k,rn;uniform vec3 fc;void main(){vec2 u=gl_PointCoord*2.-1.;float r=dot(u,u);if(r>1.)discard;${frag}}` });
  const o = new THREE.Points(g, m); o.frustumCulled = false; scene.add(o); let i = 0;
  return { o, m, emit(x, y, z, vx, vy, vz, life, size) { a.set([x, y, z], i * 3); b.set([vx, vy, vz, 0], i * 4); c.set([U.t.value, life, size, Math.random()], i * 4); i = (i + 1) % n; g.attributes.position.needsUpdate = g.attributes.vel.needsUpdate = g.attributes.inf.needsUpdate = true; } };
}
await Y();
const mist = particles(1400, false, 'float a=(1.-r)*(1.-r)*sin(k*3.1416)*.16;gl_FragColor=vec4(mix(fc,vec3(1.,.82,.68),.35)*1.25,a);', 5, -.25, 1.1);
const spark = particles(900, true, 'float a=(1.-r)*(1.-k);gl_FragColor=vec4(vec3(7.,2.6,.7)*a,a);', 0, 9, .5);
const dust = particles(500, false, 'float a=(1.-r)*(1.-k)*.42;gl_FragColor=vec4(mix(vec3(.55,.48,.44),vec3(.5,.08,.07),step(.6,rn)),a);', 3, .6, 2.2);
const conf = particles(900, false, 'if(abs(u.x)>.75||abs(u.y)>.5+.4*sin(k*40.+rn*9.))discard;vec3 c=rn<.4?vec3(.75,.03,.04):rn<.75?vec3(.9,.88,.85):vec3(.95,.55,.08);gl_FragColor=vec4(c,1.);', 0, .55, .7);
await Y();
{ // motes hanging in the evening air, wrapped around the camera
  const n = 900, p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = rnd() * 40; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: U.t }, vertexShader: 'uniform float t;varying float a;void main(){vec3 p=mod(position+vec3(sin(t*.3+position.y),-t*.25,cos(t*.27+position.x))-cameraPosition,40.)-20.+cameraPosition;vec4 q=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;a=smoothstep(20.,8.,-q.z)*smoothstep(.4,2.,-q.z);gl_PointSize=clamp(26./max(-q.z,.4),1.,5.);}', fragmentShader: 'varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.74,.5)*(1.-smoothstep(.2,1.,r))*a*.30,1.);}' });
  const o = new THREE.Points(g, m); o.frustumCulled = false; o.visible = false;
}
await Y();
/* glowing line that draws the circuit from the air */
await Y();
const trace = ribbon(i => -13, i => 13, 2.5, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, side: 2, uniforms: { a: { value: 0 }, e: { value: 0 } }, vertexShader: 'varying float s,o;void main(){s=uv.x;o=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float s,o;uniform float a,e;void main(){float on=smoothstep(e+30.,e,s),w=1.-abs(o)/13.;w=smoothstep(0.,.35,w);vec3 c=mix(vec3(1.,.9,.85)*.55,vec3(3.4,.10,.08),on);c+=vec3(6.,2.,1.)*exp(-abs(s-e)*.02)*on;gl_FragColor=vec4(c,w*a*(on*.6+.4));}' }), () => true); trace.renderOrder = 20; trace.visible = false; trace.frustumCulled = false;

const sOfX150 = sOfX(165), curvAt = s => { at(s, 0, o2); const a = o2.tx, b = o2.tz; at(s + 8, 0, o2); return a * o2.tz - b * o2.tx; };

/* ---------- upload everything to the graphics card a little at a time, then open the track ---------- */
sun.shadow.autoUpdate = inLight.shadow.autoUpdate = false;
pct = 80;
async function warm() {
  const all = [], ps = [], lt = []; const dup = new Set(); world.traverse(o => { if (o.isMesh || o.isPoints) { const k = o.geometry.uuid + (o.material.uuid || ''); if (o.isInstancedMesh || !dup.has(k)) all.push(o); dup.add(k); } if (o.isLight) lt.push(o); });
  for (const o of all) { const t = R.getRenderTarget(); R.setRenderTarget(comp.renderTarget1); try { ps.push(R.compileAsync(o, cam, world)); } catch (_) {} R.setRenderTarget(t); await Y(); }
  await Promise.race([Promise.all(ps).catch(() => 0), new Promise(r => setTimeout(r, 20000))]); pct = 90;
  const W5 = 5, wc = new THREE.PerspectiveCamera(60, 1, .1, 9000); wc.position.set(40, 6, 40); wc.lookAt(40, 0, 0); wc.layers.set(W5); lt.forEach(l => l.layers.enable(W5));
  const A = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType, samples: TOUCH ? 2 : 4, depthTexture: new THREE.DepthTexture(8, 8, THREE.UnsignedIntType) }), Bt = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType });
  let tw0 = performance.now(); for (let i = 0; i < all.length;) {
    const part = [], big = clamp((performance.now() - tw0) / 25, 1, 12); tw0 = performance.now(); let n = 0; while (i < all.length && part.length < 24 * big && n < 40000 * big) { const o = all[i++]; n += o.geometry.attributes.position.count; part.push(o); }
    const fc = part.map(o => o.frustumCulled), hid = []; part.forEach(o => { o.layers.enable(W5); o.frustumCulled = false; }); world.traverse(o => { if (!o.visible) { hid.push(o); o.visible = true; } });
    sun.shadow.needsUpdate = inLight.shadow.needsUpdate = true; try { R.setRenderTarget(A); R.render(world, wc); R.setRenderTarget(Bt); R.render(world, wc); } catch (e) { console.warn(e); } R.setRenderTarget(null);
    hid.forEach(o => o.visible = false); part.forEach((o, k) => { o.layers.disable(W5); o.frustumCulled = fc[k]; }); pct = 90 + 9 * i / all.length | 0; await Y(1);
  }
  lt.forEach(l => l.layers.disable(W5)); A.depthTexture.dispose(); A.dispose(); Bt.dispose();
}
await Promise.all(wait.slice(n1)); tidy(world); if (!TEST) await warm();
{ let k = 0; const nx = () => { if (k < ROOMS.length) { ROOMS[k++].need?.(); setTimeout(nx, 700); } }; setTimeout(nx, TEST ? 0 : 1500); } ready = true; size(); snapFx = true; if (want != null) go(want); settled = true;
if (TEST) { window.CARX = car; } window.LAP = { get R() { return R; }, studio, world, at, sOfX, frame, go, sim(t, until) { dry = true; let n = 0; for (let i = 0; i < t / .033; i++) { frame(.033); n++; if (until && until()) break; } dry = false; frame(.02); R.getContext().finish(); return n; }, get s() { return { st, S, v, D, G, intro, PL, sSk, sFly, sLand, GS, info: R.info.render }; }, set(o) { if ('S' in o) S = o.S; if ('v' in o) v = o.v; if ('intro' in o) intro = introT = o.intro; if ('mx' in o) mx = sx = o.mx; if ('held' in o) held = o.held; if ('D' in o) D = o.D; if ('t' in o) U.t.value = o.t; if ('st' in o) st = o.st; if ('cockpit' in o) cockpit = o.cockpit; snapCam = !!o.snap; } };
document.body.dataset.ready = 1;