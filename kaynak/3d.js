/* Roskov — açılıştaki kamera uçuşu, 3B krom amblem ve nesneler.
   Derleme: npm i three@0.187.0 esbuild
   npx esbuild kaynak/3d.js --bundle --minify --format=iife --target=es2018 --outfile=assets/js/amblem3d.js */
import {
  ACESFilmicToneMapping, BufferAttribute, BufferGeometry, CapsuleGeometry, ConeGeometry, CylinderGeometry, DirectionalLight,
  ExtrudeGeometry, Fog, Group, LatheGeometry, LinearFilter, MathUtils, Mesh, MeshPhysicalMaterial, PMREMGenerator,
  PerspectiveCamera, PlaneGeometry, Points, SRGBColorSpace, Scene, ShaderMaterial, Shape, SphereGeometry, TextureLoader,
  TorusGeometry, Vector2, WebGLRenderer
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;

function sahneKur(canvas, guc) {
  const r = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: guc || 'low-power' });
  r.outputColorSpace = SRGBColorSpace;
  r.toneMapping = ACESFilmicToneMapping;
  r.toneMappingExposure = 0.95;
  const s = new Scene(), pm = new PMREMGenerator(r), oda = new RoomEnvironment();
  s.environment = pm.fromScene(oda, 0.03).texture;
  oda.dispose(); pm.dispose();
  s.environmentIntensity = 0.85;
  const isik = new DirectionalLight(0xffffff, 1.6);
  isik.position.set(-3, 4, 5);
  s.add(isik);
  const krom = new MeshPhysicalMaterial({ color: 0xd9dde4, metalness: 1, roughness: 0.11, clearcoat: 0.8, clearcoatRoughness: 0.08 });
  return { r, s, krom };
}

function yaprak(boy, bosluk) {
  const y = new Shape();
  y.moveTo(boy, 0);
  y.absarc(0, 0, boy, 0, Math.PI / 2, false);
  y.absarc(boy, boy, boy, Math.PI, Math.PI * 1.5, false);
  const g = new ExtrudeGeometry(y, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.035, bevelSegments: 6, curveSegments: 64 });
  return g.translate(bosluk, bosluk, -0.08);
}
function amblemGrubu(krom) {
  const g = new Group(), geo = yaprak(1, 0.055);
  for (let i = 0; i < 4; i++) { const m = new Mesh(geo, krom); m.rotation.z = i * Math.PI / 2; g.add(m); }
  return g;
}

/* Adım nesneleri */
function mesajBalonu(krom) {
  const g = new Group(), y = new Shape(), w = 1.12, h = 0.78, k = 0.42;
  y.moveTo(-w + k, -h);
  y.lineTo(-w + 0.3, -h - 0.42);
  y.lineTo(-w + 1.0, -h);
  y.lineTo(w - k, -h); y.absarc(w - k, -h + k, k, -Math.PI / 2, 0, false);
  y.lineTo(w, h - k); y.absarc(w - k, h - k, k, 0, Math.PI / 2, false);
  y.lineTo(-w + k, h); y.absarc(-w + k, h - k, k, Math.PI / 2, Math.PI, false);
  y.lineTo(-w, -h + k); y.absarc(-w + k, -h + k, k, Math.PI, Math.PI * 1.5, false);
  const geo = new ExtrudeGeometry(y, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.09, bevelSize: 0.07, bevelSegments: 8, curveSegments: 32 });
  g.add(new Mesh(geo.translate(0, 0.12, -0.15), krom));
  for (let i = -1; i < 2; i++) { const t = new Mesh(new SphereGeometry(0.15, 32, 24), krom); t.position.set(i * 0.5, 0.12, 0.26); g.add(t); }
  return g;
}
function kulaklik(krom) {
  const g = new Group();
  const bant = new Mesh(new TorusGeometry(1, 0.1, 24, 96, Math.PI), krom);
  bant.scale.z = 1.9; bant.position.y = 0.05; g.add(bant);
  const p = [[0, -0.2], [0.34, -0.2], [0.46, -0.13], [0.5, 0], [0.46, 0.13], [0.34, 0.2], [0.26, 0.2], [0.2, 0.15], [0, 0.15]].map((a) => new Vector2(a[0], a[1]));
  const kap = new LatheGeometry(p, 64);
  kap.computeVertexNormals();
  [-1, 1].forEach((yon) => {
    const k = new Mesh(kap, krom);
    k.rotation.z = yon * -Math.PI / 2; k.position.set(yon * 0.98, -0.32, 0); k.scale.set(1, 1, 0.92); g.add(k);
  });
  const kol = new Mesh(new TorusGeometry(0.72, 0.035, 16, 64, Math.PI * 0.5), krom);
  kol.position.set(-0.3, -0.45, 0.3); kol.rotation.z = Math.PI; g.add(kol);
  const mik = new Mesh(new CapsuleGeometry(0.085, 0.16, 8, 24), krom);
  mik.rotation.z = Math.PI / 2; mik.position.set(-0.24, -1.17, 0.3); g.add(mik);
  g.position.y = 0.1;
  return g;
}
function anahtar(krom) {
  const g = new Group(), bas = amblemGrubu(krom);
  bas.scale.setScalar(0.6); bas.position.y = 0.72; g.add(bas);
  const sap = new Mesh(new CapsuleGeometry(0.105, 1.35, 12, 32), krom); sap.position.y = -0.66; g.add(sap);
  [[-1.18, 0.4], [-0.88, 0.28]].forEach((d) => {
    const dis = new Mesh(new CapsuleGeometry(0.085, d[1], 8, 24), krom);
    dis.rotation.z = Math.PI / 2; dis.position.set(0.1 + d[1] / 2, d[0], 0); g.add(dis);
  });
  g.rotation.z = -0.5;
  const dis = new Group(); dis.add(g);
  return dis;
}

/* Uçuşta geçilen ek nesneler */
function kalp3(krom) {
  const y = new Shape();
  y.moveTo(0, -1); y.bezierCurveTo(-0.5, -0.55, -1.15, -0.1, -1.15, 0.42);
  y.bezierCurveTo(-1.15, 0.82, -0.86, 1.02, -0.58, 1.02); y.bezierCurveTo(-0.3, 1.02, -0.1, 0.86, 0, 0.62);
  y.bezierCurveTo(0.1, 0.86, 0.3, 1.02, 0.58, 1.02); y.bezierCurveTo(0.86, 1.02, 1.15, 0.82, 1.15, 0.42);
  y.bezierCurveTo(1.15, -0.1, 0.5, -0.55, 0, -1);
  const g = new ExtrudeGeometry(y, { depth: 0.24, bevelEnabled: true, bevelThickness: 0.2, bevelSize: 0.16, bevelSegments: 10, curveSegments: 28 });
  const k = new Group(); k.add(new Mesh(g.translate(0, 0, -0.12), krom)); return k;
}
function elmas3(krom) {
  const duz = krom.clone(); duz.flatShading = true;
  const k = new Group(), ust = new Mesh(new CylinderGeometry(0.62, 1.1, 0.42, 8), duz), alt = new Mesh(new ConeGeometry(1.1, 1.25, 8), duz);
  ust.position.y = 0.55; alt.rotation.x = Math.PI; alt.position.y = -0.285; k.add(ust, alt); return k;
}

/* Kamera uçuşu.
   Birim pikseldir: z = 0 düzlemi, kamera başlangıçtayken ekranla bire bir örtüşür. Böylece el ve amblem sayfadaki
   yerlerinden kalkar, yayıncı figürü uçuşun sonunda sayfadaki yerine tam oturur. */
const DUZLEM = `varying vec2 vUv; uniform sampler2D derinlik; uniform float kabart, uzak;
void main(){ vUv = uv; vec3 p = position; float z = kabart > 0. ? texture2D(derinlik, uv).r * kabart : 0.;
p.xy *= (uzak - z) / uzak; p.z += z; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`;
window.RoskovSahne = function (canvas, resim) {
  const { r, s, krom } = sahneKur(canvas, 'high-performance');
  const ACI = 35, kam = new PerspectiveCamera(ACI, 1, 10, 20000), yukle = new TextureLoader();
  s.fog = new Fog(0x000000, 1, 2);
  const doku = (u) => new Promise((ok, no) => yukle.load(u, (t) => { t.generateMipmaps = false; t.minFilter = LinearFilter; r.initTexture(t); ok(t); }, undefined, no));
  const duzlem = (parca, u) => new ShaderMaterial({ vertexShader: DUZLEM, fragmentShader: parca, transparent: true, depthWrite: false, uniforms: Object.assign({ harita: { value: null }, derinlik: { value: null }, kabart: { value: 0 }, uzak: { value: 1 }, guc: { value: 1 } }, u) });

  // El: siyah zemini saydamdır, derinlik haritasıyla kabarır
  const elM = duzlem(`varying vec2 vUv; uniform sampler2D harita; uniform float guc;
void main(){ vec3 c = texture2D(harita, vUv).rgb; float a = smoothstep(.03, .11, max(c.r, max(c.g, c.b))); gl_FragColor = vec4(c, a * guc); }`);
  const el = new Mesh(new PlaneGeometry(1, 1, 120, 68), elM), elK = new Group(); elK.add(el); s.add(elK);
  // Figür: kenarları sayfadaki maskeyle aynı biçimde erir
  const figM = duzlem(`varying vec2 vUv; uniform sampler2D harita; uniform float guc; uniform vec2 kirp;
void main(){ vec2 t = (vUv - .5) * kirp + .5; vec3 c = texture2D(harita, t).rgb;
float m = min(1., vUv.x / .08) * min(1., (1. - vUv.x) / .16) * min(1., vUv.y / .2); gl_FragColor = vec4(c * m * guc, 1.); }`, { kirp: { value: new Vector2(1, 1) } });
  const fig = new Mesh(new PlaneGeometry(1, 1), figM); fig.renderOrder = -2; s.add(fig);

  const amb = new Group(), yaprakG = yaprak(1, 0.055), yapraklar = [];
  for (let i = 0; i < 4; i++) { const k = new Group(), m = new Mesh(yaprakG, krom); m.rotation.z = i * Math.PI / 2; k.add(m); amb.add(k); yapraklar.push(k); }
  s.add(amb);

  // Yol boyunca nesneler: [tür, açı, yarıçap, derinlik payı, boy]
  const kalip = [], kalipUret = [kalp3, mesajBalonu, elmas3, kulaklik, amblemGrubu];
  const yol = [[2, 2.5, 1, 0, 0.95], [0, -0.5, 0.95, 0.07, 0.8], [1, 3.7, 1.05, 0.16, 1], [4, 0.75, 1.1, 0.23, 0.8], [0, 1.9, 0.9, 0.31, 0.62], [3, -0.95, 1.15, 0.38, 1.05], [2, 0.15, 1, 0.46, 0.7],
    [1, 2.2, 1.2, 0.54, 0.85], [0, 4.2, 1, 0.6, 0.9], [4, 5.6, 1.05, 0.68, 0.7], [2, 1.2, 1.1, 0.75, 0.95], [0, 0.4, 1.15, 0.84, 0.7], [3, 3.4, 1.3, 0.9, 0.9], [0, 5.1, 1.1, 1, 0.75],
    [1, 0.55, 0.8, 1.13, 0.7], [2, -0.62, 0.85, 1.2, 0.75], [4, 0.05, 1.05, 1.27, 0.6], [0, 2.3, 1.15, 1.22, 0.5]]
    .map((d) => { const k = new Group(); s.add(k); return { k, d }; });

  // Toz: hızı ve derinliği hissettirir
  const TOZ = 900, konum = new Float32Array(TOZ * 3), boy = new Float32Array(TOZ);
  for (let i = 0; i < TOZ; i++) { konum[i * 3] = Math.random() * 2 - 1; konum[i * 3 + 1] = Math.random() * 2 - 1; konum[i * 3 + 2] = Math.random(); boy[i] = 0.6 + Math.random() * 1.6; }
  const tozG = new BufferGeometry(); tozG.setAttribute('position', new BufferAttribute(konum, 3)); tozG.setAttribute('boy', new BufferAttribute(boy, 1));
  const tozM = new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { olcu: { value: 1 }, D: { value: 1 }, guc: { value: 0 } },
    vertexShader: `attribute float boy; uniform float olcu, D, guc; varying float a; void main(){ vec4 m = modelViewMatrix * vec4(position, 1.); float u = -m.z;
gl_PointSize = clamp(boy * olcu * D / max(u, 1.), 1., 7. * olcu); a = guc * smoothstep(D * 3.2, D * .8, u) * smoothstep(0., D * .25, u); gl_Position = projectionMatrix * m; }`,
    fragmentShader: `varying float a; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(.9, .92, .96), a * smoothstep(.5, .1, d)); }` });
  const toz = new Points(tozG, tozM); toz.frustumCulled = false; toz.renderOrder = 1; s.add(toz);

  let D = 1, YOL = 1, W = 1, H = 1, B = null, p = 0, oran = 1, sure = 0, once = 0, istek = 0, calis = false, yavas = 0;
  const yum = MathUtils.smoothstep;
  function cozunurluk() { r.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(8e6 / (W * H))) * oran); r.setSize(W, H, true); tozM.uniforms.olcu.value = r.getPixelRatio(); }
  // b: { W, H, el, amb, fig } — ekrandaki dikdörtgenler {x, y, w, h}
  function olc(b) {
    B = b; W = b.W; H = b.H; D = H / 2 / Math.tan(MathUtils.degToRad(ACI / 2)); YOL = D * 4;
    kam.aspect = W / H; kam.near = D * 0.02; kam.far = D * 8; kam.updateProjectionMatrix(); cozunurluk();
    const X = (k) => k.x + k.w / 2 - W / 2, Y = (k) => H / 2 - k.y - k.h / 2;
    // el sağ alt köşesinden salınır
    elK.userData = { x: X(b.el) + b.el.w / 2, y: Y(b.el) - b.el.h / 2 };
    el.scale.set(b.el.w, b.el.h, 1); el.position.set(-b.el.w / 2, b.el.h / 2, 0);
    elM.uniforms.kabart.value = b.el.h * 0.16; elM.uniforms.uzak.value = D;
    amb.userData = { x: X(b.amb), y: Y(b.amb), u: b.amb.h / 3.541 };
    fig.position.set(X(b.fig), Y(b.fig), -YOL); fig.scale.set(b.fig.w, b.fig.h, 1);
    const ro = resim.oran, kb = b.fig.w / b.fig.h; figM.uniforms.kirp.value.set(Math.min(1, kb / ro), Math.min(1, ro / kb));
    const k = MathUtils.clamp(W / 1440, 0.5, 1.35), rx = Math.max(W * 0.5, 230), ry = H * 0.46;
    yol.forEach((o) => { const d = o.d; o.k.position.set(Math.cos(d[1]) * rx * d[2], Math.sin(d[1]) * ry * d[2], -D * (0.35 + d[3] * 2.5)); o.k.scale.setScalar(78 * k * d[4]); });
    toz.scale.set(W * 1.3, H * 1.2, YOL + D * 0.4); toz.position.z = -YOL;
    tozM.uniforms.D.value = D;
  }
  function ciz() {
    const e = yum(p, 0, 1) * 0.75 + p * 0.25, c = YOL * e, y = c / D, dal = Math.sin(Math.PI * e);
    kam.position.set(dal * W * 0.05, dal * H * 0.03, D - c);
    kam.rotation.set(0, dal * 0.07, Math.sin(Math.PI * 2 * e) * 0.035);
    const ac = yum(p, 0.02, 0.2); s.fog.near = D * MathUtils.lerp(1.02, 1.5, ac); s.fog.far = D * MathUtils.lerp(1.25, 4.1, ac);
    // Varışta kalan nesneler karanlığa çekilir, yerlerini yazılar alır
    const var1 = yum(p, 0.8, 0.96); s.fog.near = MathUtils.lerp(s.fog.near, 0, var1); s.fog.far = MathUtils.lerp(s.fog.far, D * 0.12, var1);

    const git = yum(y, 0.05, 0.9);
    elK.position.set(elK.userData.x + git * W * 0.12, elK.userData.y - git * H * 0.34, 0);
    elK.rotation.set(git * 0.25, -git * 0.5, Math.max(0, Math.sin(sure * 1.15)) * 0.013);
    elM.uniforms.guc.value = 1 - yum(y, 0.32, 0.6); elK.visible = y < 0.61;

    const a = amb.userData, q = yum(y, 0.08, 1), z0 = 1 - yum(y, 0, 0.5);
    amb.visible = y < 1.5; amb.scale.setScalar(a.u);
    amb.position.set(a.x + q * W * 0.03, a.y + Math.sin(sure * 1.5) * 0.085 * a.u + q * H * 0.05, 0);
    amb.rotation.set(-0.075 + Math.atan2(a.y, D) * z0 + Math.sin(sure * 0.7) * 0.07, -Math.atan2(a.x, D) * z0 + 0.5 + Math.sin(sure * 0.9) * 0.38 - q * 0.6, 0);
    yapraklar.forEach((k, i) => {
      const t = Math.PI / 4 + i * Math.PI / 2, u = q * q;
      k.position.set(Math.cos(t) * q * 1.5, Math.sin(t) * q * 1.3, (i % 2 ? 1 : -1) * u * 1.4);
      k.rotation.set(Math.sin(t) * u * 1.7, -Math.cos(t) * u * 1.9, (i % 2 ? 1 : -1) * u * 0.6);
    });

    yol.forEach((o, i) => { const u = sure * (0.35 + (i % 3) * 0.12) + i * 1.7; o.k.visible = p > 0.015 && p < 0.965 && o.k.position.z < kam.position.z; o.k.rotation.set(Math.sin(u) * 0.35, u * 0.6 + e * 3, Math.sin(u * 0.7 + i) * 0.3); });
    figM.uniforms.guc.value = yum(p, 0.16, 0.85); fig.visible = p > 0.16;
    tozM.uniforms.guc.value = yum(p, 0.02, 0.18) * (1 - yum(p, 0.86, 0.99)) * 0.8; toz.visible = p > 0.02 && p < 0.99;
    s.environmentRotation.y = e * 2.4; // yansımalar kamerayla birlikte akar
    r.render(s, kam);
  }
  function kare(simdi) {
    const dt = once ? (simdi - once) / 1000 : 0; once = simdi; sure += Math.min(0.05, dt);
    // Cihaz yetişemiyorsa çözünürlük düşer, akıcılık korunur
    if (dt > 0.024 && dt < 0.2) { if (++yavas > 24 && oran > 0.5) { oran *= 0.8; yavas = 0; cozunurluk(); } } else if (yavas) yavas -= 0.5;
    ciz(); istek = calis ? requestAnimationFrame(kare) : 0;
  }
  const hazir = Promise.all([doku(resim.el), doku(resim.derinlik), doku(resim.figur)]).then(async (t) => {
    elM.uniforms.harita.value = t[0]; elM.uniforms.derinlik.value = t[1]; figM.uniforms.harita.value = t[2];
    resim.oran = t[2].image.width / t[2].image.height; olc(B);
    // Hazırlık karelere bölünür: her karede tek bir parça üretilir, derlenir ve bir kez çizilir.
    // Böylece hemen kaydırmaya başlayan ziyaretçi takılma hissetmez, uçuşta da ilk kez karşılaşılan bir şey kalmaz.
    const sira = () => new Promise((k) => requestAnimationFrame(() => setTimeout(k, 0)));
    const parcalar = [amb, elK, fig, toz], isit = async (o) => {
      s.children.forEach((c) => { if (!c.isLight) c.visible = false; });
      o.visible = true; await r.compileAsync(o, kam, s); await sira(); r.render(s, kam); await sira();
    };
    parcalar.concat(yol.map((o) => o.k)).forEach((o) => { o.visible = false; });
    for (const o of parcalar) await isit(o);
    for (let i = 0; i < kalipUret.length; i++) {
      kalip[i] = kalipUret[i](krom); await sira();
      yol.forEach((o) => { if (o.d[0] === i) o.k.add(kalip[i].clone()); });
      await isit(yol.find((o) => o.d[0] === i).k);
    }
    ciz();
  });
  return {
    hazir, olc, D: () => D, YOL: () => YOL, ilerleme: (x) => yum(x, 0, 1) * 0.75 + x * 0.25,
    ilerle(x) { p = x; if (!calis && !istek) istek = requestAnimationFrame(kare); },
    oynat(v) { if (v === calis) return; calis = v; once = 0; if (v && !istek) istek = requestAnimationFrame(kare); }
  };
};

/* Adım nesneleri ve sayfa sonundaki amblem tek WebGL bağlamını paylaşır; yalnızca hareket eden nesne yeniden çizilir */
window.RoskovNesneler = function (tuvaller) {
  const ana = document.createElement('canvas'), { r, s, krom } = sahneKur(ana);
  const px = 264;
  r.setPixelRatio(1); r.setSize(px, px, false);
  const kam = new PerspectiveCamera(30, 1, 0.1, 50); kam.position.set(0, 0.25, 6.4); kam.lookAt(0, 0, 0);
  const uret = [mesajBalonu, kulaklik, anahtar, amblemGrubu];
  const n = tuvaller.map((t, i) => {
    t.width = t.height = px;
    const g = uret[i](krom), kok = new Group(); kok.add(g); kok.visible = false; s.add(kok);
    return { kok, ctx: t.getContext('2d'), hedef: 0, guc: 0, sure: 0, yaprak: i === 3 ? g.children : null, acHedef: 0, ac: 0 };
  });
  function ciz(o) {
    n.forEach((x) => { x.kok.visible = x === o; });
    o.kok.rotation.set(-0.1 + Math.sin(o.sure * 0.9) * 0.08 * o.guc, -0.5 + o.guc * (0.5 + Math.sin(o.sure * 1.1) * 0.5), 0);
    o.kok.position.y = Math.sin(o.sure * 1.5) * 0.06 * o.guc;
    if (o.yaprak) o.yaprak.forEach((y, i) => { const t = Math.PI / 4 + i * Math.PI / 2; y.position.set(Math.cos(t) * o.ac * 0.42, Math.sin(t) * o.ac * 0.42, 0); y.rotation.y = o.ac * 0.5; });
    r.render(s, kam);
    o.ctx.clearRect(0, 0, px, px); o.ctx.drawImage(ana, 0, 0);
  }
  const kare1 = () => new Promise((t) => requestAnimationFrame(t));
  n.forEach((x) => { x.kok.visible = true; });
  let hazir = false;
  const hazirla = r.compileAsync(s, kam).then(async () => {
    for (const o of n) { await kare1(); ciz(o); }
    hazir = true; if (n.some((o) => o.hedef) && !istek) istek = requestAnimationFrame(kare);
  });
  let istek = 0, once = 0;
  function kare(simdi) {
    const dt = once ? Math.min(0.05, (simdi - once) / 1000) : 0.016; once = simdi;
    let surer = false;
    n.forEach((o) => {
      if (!o.hedef && o.guc < 0.002) return;
      o.guc = MathUtils.damp(o.guc, o.hedef, 4, dt); o.ac = MathUtils.damp(o.ac, o.acHedef, 7, dt); o.sure += dt;
      if (!o.hedef && o.guc < 0.002) { o.guc = 0; o.sure = 0; }
      ciz(o); surer = true;
    });
    istek = surer ? requestAnimationFrame(kare) : 0;
    if (!istek) once = 0;
  }
  const sec = function (secili, acik) {
    if (azHareket) return;
    n.forEach((o, i) => { o.hedef = i === secili ? 1 : 0; o.acHedef = acik && i === secili ? 1 : 0; });
    if (hazir && !istek) istek = requestAnimationFrame(kare);
  };
  sec.hazir = hazirla;
  return sec;
};
