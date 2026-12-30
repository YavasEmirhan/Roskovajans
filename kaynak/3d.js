/* Roskov — 3B krom amblem ve başvuru adımlarının nesneleri.
   Derleme: npm i three@0.187.0 esbuild
   npx esbuild kaynak/3d.js --bundle --minify --format=iife --target=es2018 --outfile=assets/js/amblem3d.js */
import {
  ACESFilmicToneMapping, CapsuleGeometry, DirectionalLight, ExtrudeGeometry, Group, LatheGeometry, Mesh,
  MeshPhysicalMaterial, PMREMGenerator, PerspectiveCamera, SRGBColorSpace, Scene, Shape,
  SphereGeometry, TorusGeometry, Vector2, WebGLRenderer, MathUtils
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;

function sahneKur(canvas) {
  const r = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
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

/* Avuçtaki süzülen amblem. Duraklatılmış başlar: gölgelendiriciler arka planda derlenir, oynat(true) deyince akar */
window.RoskovAmblem = function (canvas) {
  const { r, s, krom } = sahneKur(canvas);
  r.setPixelRatio(Math.max(2, Math.min(devicePixelRatio, 3)));
  const kam = new PerspectiveCamera(30, 1, 0.1, 50);
  kam.position.set(0, 0.3, 6.6); kam.lookAt(0, 0, 0);
  const amb = amblemGrubu(krom), dis = new Group();
  dis.add(amb); dis.rotation.x = -0.12; s.add(dis);
  const boyut = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    r.setSize(w, h, false); kam.aspect = w / h; kam.updateProjectionMatrix();
  };
  new ResizeObserver(boyut).observe(canvas); boyut();
  let sure = 0, once = 0, calis = false, istek = 0;
  function ciz(simdi) {
    istek = 0;
    sure += once ? Math.min(0.05, (simdi - once) / 1000) : 0; once = simdi;
    dis.position.y = Math.sin(sure * 1.5) * 0.085;
    amb.rotation.y = 0.5 + Math.sin(sure * 0.9) * 0.38;
    amb.rotation.x = Math.sin(sure * 0.7) * 0.07;
    r.render(s, kam);
    if (calis) istek = requestAnimationFrame(ciz);
  }
  const hazir = r.compileAsync(s, kam).then(() => { if (!calis) ciz(performance.now()); once = 0; });
  return { hazir, oynat(v) { if (v === calis) return; calis = v; once = 0; if (v && !istek) istek = requestAnimationFrame(ciz); } };
};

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

/* Üç nesne tek WebGL bağlamını paylaşır; yalnızca hareket eden nesne yeniden çizilir */
window.RoskovNesneler = function (tuvaller) {
  const ana = document.createElement('canvas'), { r, s, krom } = sahneKur(ana);
  const px = 264;
  r.setPixelRatio(1); r.setSize(px, px, false);
  const kam = new PerspectiveCamera(30, 1, 0.1, 50); kam.position.set(0, 0.25, 6.4); kam.lookAt(0, 0, 0);
  const uret = [mesajBalonu, kulaklik, anahtar];
  const n = tuvaller.map((t, i) => {
    t.width = t.height = px;
    const g = uret[i](krom), kok = new Group(); kok.add(g); kok.visible = false; s.add(kok);
    return { kok, ctx: t.getContext('2d'), hedef: 0, guc: 0, sure: 0 };
  });
  function ciz(o) {
    n.forEach((x) => { x.kok.visible = x === o; });
    o.kok.rotation.set(-0.1 + Math.sin(o.sure * 0.9) * 0.08 * o.guc, -0.5 + o.guc * (0.5 + Math.sin(o.sure * 1.1) * 0.5), 0);
    o.kok.position.y = Math.sin(o.sure * 1.5) * 0.06 * o.guc;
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
      o.guc = MathUtils.damp(o.guc, o.hedef, 4, dt); o.sure += dt;
      if (!o.hedef && o.guc < 0.002) { o.guc = 0; o.sure = 0; }
      ciz(o); surer = true;
    });
    istek = surer ? requestAnimationFrame(kare) : 0;
    if (!istek) once = 0;
  }
  const sec = function (secili) {
    if (azHareket) return;
    n.forEach((o, i) => { o.hedef = i === secili ? 1 : 0; });
    if (hazir && !istek) istek = requestAnimationFrame(kare);
  };
  sec.hazir = hazirla;
  return sec;
};
