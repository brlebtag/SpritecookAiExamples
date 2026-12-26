/* Motor 2D com luz 3D. Nenhum modelo 3D aqui: só sprites com mapas.
   A câmera é ortográfica a 45 graus, então cada ponto da tela tem  y_mundo + z = -y_tela * raiz(2).
   Com a altura (z) guardada no mapa, a posição 3D do pixel sai dessa conta.
   1) cada sprite pinta cor, normal, altura e fundo num G-buffer; ganha o pixel mais alto (o mais perto da câmera);
   2) para cada luz, cada pixel anda até ela dentro do G-buffer e vê se algum pixel tapa o caminho. */
'use strict';
const W = 480, H = 270, R2 = Math.SQRT2, NL = 8, tela = document.getElementById('tela');
const gl = tela.getContext('webgl2', { antialias: false, alpha: false });
if (!gl || !gl.getExtension('EXT_color_buffer_float')) { document.getElementById('dica').textContent = 'Este navegador não tem WebGL2 com texturas float.'; throw new Error('sem webgl2'); }

const VS = `#version 300 es
uniform vec4 uR; void main(){ vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1); vec2 p=uR.xy+c*uR.zw; gl_Position=vec4(p/vec2(${W}.,${H}.)*2.-1.,0,1);}`;
const FS_G = `#version 300 es
precision highp float; uniform sampler2D tCor,tNrm,tAlt,tFun,tLuz; uniform ivec2 uDst,uSrc; uniform float uZ,uFogo,uAtras;
layout(location=0) out vec4 oCor; layout(location=1) out vec4 oNrm; layout(location=2) out vec4 oPos;
void main(){ ivec2 p=ivec2(gl_FragCoord.xy)-uDst+uSrc; vec4 c=texelFetch(tCor,p,0); if(c.a<.5) discard;
 float z=texelFetch(tAlt,p,0).r*127.5+uZ; vec4 l=texelFetch(tLuz,p,0);
 oCor=vec4(c.rgb, uFogo>.5?1.:max(l.r,max(l.g,l.b))*l.a);
 oNrm=uFogo>.5?vec4(.5,.15,.85,1):vec4(texelFetch(tNrm,p,0).rgb,1);
 oPos=vec4(z, uFogo>.5?0.:texelFetch(tFun,p,0).r*127.5,0,1); gl_FragDepth=1.-clamp((z+10.-uAtras)/220.,0.,1.);}`;
const FS_L = `#version 300 es
precision highp float; uniform sampler2D gCor,gNrm,gPos; uniform vec4 uL[${NL}]; uniform vec4 uC[${NL}]; uniform int uN,uModo; uniform vec3 uSol,uSolC,uAmb; uniform bool uSombra;
out vec4 o; const float R2=1.41421356; const ivec2 LIM=ivec2(${W - 1},${H - 1});
vec2 tela(vec3 p){ return vec2(p.x,-(p.y+p.z)/R2); }
vec3 mundo(ivec2 q){ float z=texelFetch(gPos,q,0).r; return vec3(float(q.x)+.5,-(float(q.y)+.5)*R2-z,z); }
// anda de A até B um pixel por vez; r0: perto da luz nada tapa (a chama fica dentro do próprio objeto)
float livre(vec3 A,vec3 B,float r0){ vec2 a=tela(A),b=tela(B),d=b-a; float n=ceil(max(abs(d.x),abs(d.y))); float D=distance(A,B);
 n=clamp(n,1.,420.);
 for(float i=1.;i<n;i++){ float t=i/n; if((1.-t)*D<r0) break; ivec2 q=ivec2(floor(a+d*t)); if(any(lessThan(q,ivec2(0)))||any(greaterThan(q,LIM))) break;
  vec2 g=texelFetch(gPos,q,0).rg; float z=mix(A.z,B.z,t), dz=g.r-z; if(dz>.8&&dz<g.g+.8) return 0.; }
 return 1.; }
float bayer(ivec2 p){ int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5); return (float(m[(p.y&3)*4+(p.x&3)])+.5)/16.; }
vec3 ilumina(vec3 P,vec3 N,ivec2 q){ vec3 A=P+N*1.6; float by=bayer(q);
 float ao=0.; for(int i=0;i<12;i++){ float a=float(i)*2.4,r=1.5+float(i)*.9; ivec2 k=clamp(q+ivec2(round(vec2(cos(a),sin(a))*r)),ivec2(0),LIM);
  vec3 v=mundo(k)-P; float d=length(v)+.01; ao+=max(0.,dot(N,v)/d-.15)*smoothstep(26.,4.,d); } ao=clamp(1.-ao/5.,.25,1.);
 vec3 s=uAmb*ao*(.75+.25*N.z);
 float nl=dot(N,uSol); if(nl>0.&&dot(uSolC,vec3(1))>0.){ float k=uSombra?livre(A,A+uSol*(max(125.-A.z,0.)/uSol.z),0.):1.; s+=uSolC*floor(nl*k*28.+by)/28.; }
 for(int i=0;i<uN;i++){ vec3 v=uL[i].xyz-P; float d=length(v),r=uC[i].a; if(d>r) continue; float n=dot(N,v/d); if(n<=0.) continue;
  float f=1.-d/r; f=f*f*(1.+3.*f)*.5; float I=n*f; I=floor(I*24.+by)/24.; if(I<=0.) continue;
  if(uSombra) I*=livre(A,uL[i].xyz,uL[i].w); s+=uC[i].rgb*I; }
 return s; }
void main(){ ivec2 q=ivec2(gl_FragCoord.x,${H - 1}-int(gl_FragCoord.y)); int m=uModo; 
 if(m==6){ float f=(float(q.x)+float(q.y)*.18-24.)/${W}.*5.; m=int[5](1,2,3,4,0)[int(clamp(floor(f),0.,4.))]; if(f>0.&&f<4.05&&fract(f)<.012&&f>.9){ o=vec4(1,.8,.5,1); return; } }
 vec4 c=texelFetch(gCor,q,0); vec3 N=normalize(texelFetch(gNrm,q,0).xyz*2.-1.); vec2 g=texelFetch(gPos,q,0).rg;
 if(m==1){ o=vec4(c.rgb,1); return; }
 if(m==2){ vec3 v=vec3(N.x,(N.y+N.z)/R2,(N.z-N.y)/R2); o=vec4(v*.5+.5,1); return; }
 if(m==3){ o=vec4(vec3(pow(g.r/115.,.7)),1); return; }
 if(m==4){ o=vec4(vec3(g.g/34.),1); return; }
 vec3 P=mundo(q), alb=m==5?vec3(.6):pow(c.rgb,vec3(2.2)); vec3 col=alb*ilumina(P,N,q); if(m!=5) col+=alb*c.a*1.25;
 for(int i=0;i<uN;i++){ float d=distance(vec2(q)+.5,tela(uL[i].xyz)); col+=uC[i].rgb*(.10*exp(-d*d/420.)+.02*exp(-d*d/3200.)); if(uL[i].w==0.) col+=uC[i].rgb*2.*exp(-d*d/3.); }
 col=col*(1.+col*.12)/(1.+col*.62); col=pow(col,vec3(1./2.2)); col=floor(col*40.+bayer(q))/40.; o=vec4(col,1); }`;

function prog(v, f) { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const c = {}; return { p, u: n => c[n] ??= gl.getUniformLocation(p, n) }; }
const pG = prog(VS, FS_G), pL = prog(VS, FS_L);
function textura(fmt, fonte, w, h, tipo) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  if (fonte) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, fonte); else gl.texImage2D(gl.TEXTURE_2D, 0, fmt, w, h, 0, gl.RGBA, tipo, null); return t; }
const alvos = [textura(gl.RGBA8, null, W, H, gl.UNSIGNED_BYTE), textura(gl.RGBA8, null, W, H, gl.UNSIGNED_BYTE), textura(gl.RGBA16F, null, W, H, gl.HALF_FLOAT)];
const fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
alvos.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0));
const zb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, zb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, zb);
gl.drawBuffers([0, 1, 2].map(i => gl.COLOR_ATTACHMENT0 + i));
gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);

// --- a cena: x, y do pé de cada peça na tela; ox, oy: onde fica o pé dentro da imagem; r: raio que barra o personagem
const PE = { coluna: [16, 84, 15], toco: [16, 40, 15], barril: [14, 34, 13], braseiro: [14, 34, 12], cristal: [18, 42, 14], caixote: [14, 40, 17], pilar: [12, 95, 0], bandeira: [13, 66, 0], chao: [0, 0, 0], parede: [0, 0, 0] };
const CENA = [['chao', 0, 0], ['parede', 0, 0], ['pilar', 60, 100], ['pilar', 240, 100], ['pilar', 420, 100], ['bandeira', 110, 86], ['bandeira', 370, 86],
  ['coluna', 118, 165], ['coluna', 362, 165], ['braseiro', 178, 118], ['braseiro', 302, 118], ['cristal', 240, 187], ['caixote', 28, 142], ['caixote', 48, 168], ['barril', 82, 128], ['barril', 440, 140], ['barril', 456, 162], ['toco', 72, 236], ['toco', 412, 236]];
const FOGOS = [[178, 118], [302, 118]];

const tex = {}, tec = new Set(), heroi = { x: 240, y: 232, d: 2, f: 0, anda: true, auto: true, a: Math.PI / 2 };
const est = { modo: 0, sombra: true, dia: false, girar: true, sol: 0.9, mx: 205, my: 175, mz: 34, tocha: true, soltas: [], t: 0, pausa: false };
window.jogo = { est, heroi };

function sprite(n, dx, dy, sx, sy, w, h, z = 0, fogo = false) {
  gl.uniform4f(pG.u('uR'), dx, dy, w, h); gl.uniform2i(pG.u('uDst'), dx, dy); gl.uniform2i(pG.u('uSrc'), sx, sy); gl.uniform1f(pG.u('uZ'), z); gl.uniform1f(pG.u('uFogo'), fogo ? 1 : 0); gl.uniform1f(pG.u('uAtras'), n === 'chao' ? 8 : 0); // o relevo das lajes nunca cobre o pé de quem está em cima
  ['cor', 'nrm', 'alt', 'fun', 'luz'].forEach((m, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, (tex[n + '_' + m] || tex.vazio).t); });
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
const livreEm = (x, y) => x > 14 && x < W - 14 && y > 112 && y < H - 6 && !CENA.some(([n, px, py]) => { const r = PE[n][2]; if (!r) return false; const cy = n === 'caixote' ? py - 10 : py; return Math.hypot(x - px, (y - cy) * R2) < r + 8; });

function anda(dt) {
  let vx = 0, vy = 0; const t = (...k) => k.some(q => tec.has(q));
  if (t('a', 'arrowleft')) vx--; if (t('d', 'arrowright')) vx++; if (t('w', 'arrowup')) vy--; if (t('s', 'arrowdown')) vy++;
  const h = heroi;
  if (vx || vy) h.auto = false;
  if (h.auto) { h.a -= dt * .42; const nx = 240 + Math.cos(h.a) * 82, ny = 187 + Math.sin(h.a) * 44; vx = nx - h.x; vy = (ny - h.y) * R2; h.x = nx; h.y = ny; h.anda = true; }
  else { h.anda = !!(vx || vy); if (h.anda) { const k = 52 * dt / Math.hypot(vx, vy), nx = h.x + vx * k, ny = h.y + vy * k / R2; if (livreEm(nx, h.y)) h.x = nx; if (livreEm(h.x, ny)) h.y = ny; } }
  if (vx || vy) h.d = ((Math.round(Math.atan2(vx, vy) / (Math.PI / 4)) % 8) + 8) % 8;
  h.f += dt * (h.anda ? 10 : 5);
}

function quadro(dt) {
  const T = est.t += dt; anda(dt); if (est.dia && est.girar) est.sol += dt * .25;
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, W, H); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.useProgram(pG.p);
  ['tCor', 'tNrm', 'tAlt', 'tFun', 'tLuz'].forEach((u, i) => gl.uniform1i(pG.u(u), i));
  gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 1]); gl.clearBufferfv(gl.COLOR, 1, [.5, .5, 1, 1]); gl.clearBufferfv(gl.COLOR, 2, [0, 0, 0, 1]); gl.clearBufferfv(gl.DEPTH, 0, [1]);
  for (const [n, x, y] of CENA) { const [ox, oy] = PE[n], i = tex[n + '_cor']; sprite(n, x - ox, y - oy, 0, 0, i.w, i.h); }
  const B = HEROI, h = heroi, l = h.anda ? Math.floor(h.f) % B.andar : B.andar + Math.floor(h.f) % B.parado, hx = Math.round(h.x), hy = Math.round(h.y);
  sprite('heroi', hx - B.cel / 2, hy - B.pe, h.d * B.cel, l * B.cel, B.cel, B.cel);
  const luzes = [], tr = s => 1 + .09 * Math.sin(T * 11 + s) + .06 * Math.sin(T * 23 + s * 3);
  FOGOS.forEach(([x, y], i) => { const z = 28, q = Math.floor(T * 11 + i * 3) % B.fogo; sprite('fogo', x - 16, y - 34 - 20, q * 32, 0, 32, 40, z, true); luzes.push([x + Math.sin(T * 9 + i) * .8, -y * R2, z + 13, 9, 2.6 * tr(i), 1.15 * tr(i), .34, 190]); });
  luzes.push([240, -187 * R2, 26, 17, .25, .85, 1.35, 130 + 6 * Math.sin(T * 1.7)]);
  const p = B.lanterna[l][h.d]; luzes.push([hx + p[0], -hy * R2 + p[1], p[2], 5, 1.9 * tr(5), 1.25 * tr(5), .55, 125]);
  if (est.tocha) luzes.push([est.mx, -est.my * R2 - est.mz, est.mz, 0, 2.3, 1.9, 1.4, 210]);
  for (const s of est.soltas) luzes.push(s);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.disable(gl.DEPTH_TEST); gl.useProgram(pL.p);
  gl.uniform4f(pL.u('uR'), 0, 0, W, H); alvos.forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(pL.u(['gCor', 'gNrm', 'gPos'][i]), i); });
  const k = luzes.slice(0, NL), f = est.dia ? .55 : 1; gl.uniform1i(pL.u('uN'), k.length);
  gl.uniform4fv(pL.u('uL'), k.flatMap(a => a.slice(0, 4))); gl.uniform4fv(pL.u('uC'), k.flatMap(a => [a[4] * f, a[5] * f, a[6] * f, a[7]]));
  const v = est.dia ? [Math.sin(est.sol) * .75, -.55 - .2 * Math.cos(est.sol), .62] : [-.55, -.45, .7], m = Math.hypot(...v);
  gl.uniform3f(pL.u('uSol'), v[0] / m, v[1] / m, v[2] / m); gl.uniform3f(pL.u('uSolC'), ...(est.dia ? [2.3, 2.05, 1.6] : [.10, .16, .34])); gl.uniform3f(pL.u('uAmb'), ...(est.dia ? [.42, .5, .68] : [.035, .042, .085]));
  gl.uniform1i(pL.u('uModo'), est.modo); gl.uniform1i(pL.u('uSombra'), est.sombra ? 1 : 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
window.jogo.quadro = quadro;

// --- controles
const nav = document.getElementById('modos'), bts = [];
const bt = (txt, on, f) => { const b = document.createElement('button'); b.textContent = txt; b.onclick = () => { f(); pinta(); b.blur(); }; nav.append(b); bts.push([b, on]); };
const pinta = () => bts.forEach(([b, on]) => b.setAttribute('aria-pressed', on()));
['Resultado', 'Cor', 'Normal', 'Altura', 'Fundo', 'Só a luz', 'Comparar'].forEach((n, i) => bt(n, () => est.modo === i, () => est.modo = i));
nav.append(Object.assign(document.createElement('span'), { className: 'sep' }));
bt('Sombras', () => est.sombra, () => est.sombra = !est.sombra); bt('Dia', () => est.dia, () => est.dia = !est.dia);
bt('Tocha', () => est.tocha, () => est.tocha = !est.tocha); bt('Andar sozinho', () => heroi.auto, () => heroi.auto = !heroi.auto); pinta();
const lugar = e => { const r = tela.getBoundingClientRect(); est.mx = (e.clientX - r.left) / r.width * W; est.my = (e.clientY - r.top) / r.height * H; };
tela.addEventListener('pointermove', lugar);
tela.addEventListener('pointerdown', e => { lugar(e); const c = [[2, .5, .9], [.5, 1.9, .7], [.7, .8, 2.4]][est.soltas.length % 3]; est.soltas.push([est.mx, -est.my * R2 - est.mz, est.mz, 0, ...c, 150]); if (est.soltas.length > 3) est.soltas = []; });
tela.addEventListener('wheel', e => { e.preventDefault(); est.mz = Math.max(4, Math.min(110, est.mz - Math.sign(e.deltaY) * 4)); }, { passive: false });
addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (k.startsWith('arrow')) e.preventDefault(); tec.add(k); setTimeout(pinta, 50); });
addEventListener('keyup', e => tec.delete(e.key.toLowerCase())); addEventListener('blur', () => tec.clear());
const ajusta = () => { const s = Math.min(innerWidth / W, (innerHeight - 110) / H), k = s >= 1 ? Math.floor(s * devicePixelRatio) / devicePixelRatio : s; tela.style.width = W * k + 'px'; tela.style.height = H * k + 'px'; }; addEventListener('resize', ajusta); ajusta();

(async () => {
  await Promise.all(Object.entries(MAPAS).map(async ([n, s]) => { const i = new Image(); i.src = s; await i.decode(); tex[n] = { t: textura(0, i), w: i.width, h: i.height }; }));
  tex.vazio = { t: textura(gl.RGBA8, null, 1, 1, gl.UNSIGNED_BYTE) };
  let u = performance.now(), n = 0, s = u; const fps = document.getElementById('fps');
  const laco = t => { if (!est.pausa) quadro(Math.min(.05, Math.max(0, t - u) / 1000)); u = t; n++; if (t - s > 1000) { fps.textContent = '· ' + Math.round(n * 1000 / (t - s)) + ' fps'; n = 0; s = t; } requestAnimationFrame(laco); };
  requestAnimationFrame(laco); window.jogo.pronto = true;
})();
