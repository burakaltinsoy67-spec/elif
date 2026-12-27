// Cerisier 3D du site d'Elif : tout est généré ici, sans modèle ni image externe.
import * as THREE from 'three';

const toile = document.getElementById('arbre');
const recit = document.querySelector('.recit');
const ailes = document.querySelector('.ailes');
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const petit = matchMedia('(max-width: 760px)').matches;

// Hasard reproductible : l'arbre est le même à chaque visite.
let graine = 20;
const h = () => {
  graine = (graine + 0x6d2b79f5) | 0;
  let t = Math.imul(graine ^ (graine >>> 15), 1 | graine);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const entre = (a, b) => a + (b - a) * h();
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const bosse = (x, y, z) =>
  Math.sin(x * 2.1 + z * 1.3) * Math.cos(y * 2.4 - x) * 0.5 +
  Math.sin(x * 5.2 - y * 3.1) * Math.cos(z * 4.7 + y) * 0.3 +
  Math.sin(x * 11 + y * 9) * Math.cos(z * 12 - x * 3) * 0.2;

function demarrer() {
  const rendu = new THREE.WebGLRenderer({ canvas: toile, alpha: true, antialias: true, powerPreference: 'high-performance' });
  rendu.setPixelRatio(Math.min(devicePixelRatio, petit ? 1.75 : 2));
  rendu.shadowMap.enabled = true;
  rendu.shadowMap.type = THREE.PCFShadowMap;
  rendu.shadowMap.autoUpdate = false;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, 1, 1, 80);

  scene.add(new THREE.HemisphereLight(0xfff6ff, 0xb9a0cc, 2.1));
  const soleil = new THREE.DirectionalLight(0xfff0e2, 2.7);
  soleil.position.set(-5, 10, 6);
  soleil.castShadow = true;
  soleil.shadow.mapSize.set(2048, 2048);
  Object.assign(soleil.shadow.camera, { left: -4, right: 4, top: 5, bottom: -4, near: 1, far: 25 });
  soleil.shadow.bias = -0.0008;
  soleil.shadow.normalBias = 0.03;
  soleil.shadow.radius = 4;
  scene.add(soleil);
  const contre = new THREE.DirectionalLight(0xd9b8ff, 1.3);
  contre.position.set(5, 3, -6);
  scene.add(contre);

  /* ---------- Bois ---------- */
  const pos = [], nor = [], col = [], idx = [];
  const clair = new THREE.Color('#a9795a'), sombre = new THREE.Color('#4a2c25'), c = new THREE.Color();

  function tube(points, r0, r1, pas = 24, cotes = 9, rugueux = 0.16) {
    const courbe = new THREE.CatmullRomCurve3(points);
    const rep = courbe.computeFrenetFrames(pas, false);
    const debut = pos.length / 3;
    const p = V(0, 0, 0), n = V(0, 0, 0);
    for (let i = 0; i <= pas; i++) {
      const t = i / pas;
      courbe.getPointAt(t, p);
      const r = r0 + (r1 - r0) * Math.pow(t, 0.8);
      for (let j = 0; j <= cotes; j++) {
        const a = (j / cotes) * Math.PI * 2;
        n.copy(rep.normals[i]).multiplyScalar(Math.cos(a)).addScaledVector(rep.binormals[i], Math.sin(a));
        const strie = Math.sin(a * 4 + t * 7) * 0.5 + bosse(p.x * 3 + n.x, p.y * 3, p.z * 3 + n.z);
        const rr = r * (1 + strie * rugueux);
        pos.push(p.x + n.x * rr, p.y + n.y * rr, p.z + n.z * rr);
        nor.push(n.x, n.y, n.z);
        c.copy(sombre).lerp(clair, THREE.MathUtils.clamp(0.5 + strie * 0.55, 0, 1));
        col.push(c.r, c.g, c.b);
      }
    }
    const l = cotes + 1;
    for (let i = 0; i < pas; i++) for (let j = 0; j < cotes; j++) {
      const a = debut + i * l + j, b = a + l;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
    return courbe;
  }

  // Tronc torsadé : plusieurs brins s'enroulent autour d'un axe courbe.
  function torsade(axe, brins, ecart0, ecart1, r0, r1, tours, phase) {
    for (let b = 0; b < brins; b++) {
      const pts = [];
      for (let i = 0; i <= 12; i++) {
        const t = i / 12, p = axe.getPointAt(t);
        const a = phase + (b / brins) * Math.PI * 2 + t * tours * Math.PI * 2;
        const e = ecart0 + (ecart1 - ecart0) * t;
        pts.push(V(p.x + Math.cos(a) * e, p.y, p.z + Math.sin(a) * e));
      }
      tube(pts, r0, r1, 44, 10);
    }
  }
  const axeT = new THREE.CatmullRomCurve3([V(-0.12, -0.1, 0), V(-0.16, 0.35, 0.03), V(0.1, 0.8, 0), V(0.04, 1.25, -0.02)]);
  const axeG = new THREE.CatmullRomCurve3([V(0.04, 1.15, 0), V(-0.22, 1.55, 0.06), V(-0.72, 1.9, 0.1), V(-1.05, 2.4, 0.05)]);
  const axeD = new THREE.CatmullRomCurve3([V(0.04, 1.15, 0), V(0.34, 1.5, -0.04), V(0.62, 2.05, 0.02), V(1.12, 2.45, -0.05)]);
  const axeH = new THREE.CatmullRomCurve3([V(0.34, 1.5, -0.04), V(0.2, 2.0, -0.18), V(0.12, 2.5, -0.1), V(-0.05, 3.0, 0)]);
  torsade(axeT, 5, 0.17, 0.11, 0.165, 0.115, 0.75, 0.4);
  torsade(axeG, 3, 0.075, 0.03, 0.105, 0.05, 0.8, 1);
  torsade(axeD, 3, 0.08, 0.03, 0.11, 0.05, -0.8, 2);
  torsade(axeH, 2, 0.045, 0.02, 0.075, 0.035, 0.8, 0);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + entre(-0.2, 0.2), l = entre(0.55, 0.95);
    const x = Math.cos(a), z = Math.sin(a);
    tube([V(-0.12 + x * 0.1, 0.42, z * 0.1), V(-0.12 + x * 0.27, 0.16, z * 0.27), V(-0.12 + x * l * 0.7, 0.07, z * l * 0.7), V(-0.12 + x * l * 1.1, -0.12, z * l * 1.1)], 0.1, 0.03, 16, 8);
  }

  /* ---------- Feuillage : des nuages de fleurs portés par les branches ---------- */
  const noeuds = [];
  for (const a of [axeG, axeD, axeH]) for (let i = 4; i <= 12; i++) noeuds.push(a.getPointAt(i / 12));
  const nuages = [];
  const N = 40;
  for (let i = 0; i < N; i++) {
    const rad = Math.sqrt((i + 0.5) / N), a = i * 2.39996;
    const y = 2.72 + 1.35 * Math.sqrt(1 - rad * rad * 0.97) - (rad > 0.85 ? entre(0.05, 0.3) : 0);
    nuages.push({ p: V(rad * 2.1 * Math.cos(a) + entre(-0.12, 0.12), y + entre(-0.1, 0.1), rad * 1.65 * Math.sin(a)), r: entre(0.42, 0.6) });
  }
  for (const n of nuages) {
    let pres = noeuds[0];
    for (const q of noeuds) if (q.distanceToSquared(n.p) + Math.max(0, q.y - n.p.y) * 3 < pres.distanceToSquared(n.p) + Math.max(0, pres.y - n.p.y) * 3) pres = q;
    const m = pres.clone().lerp(n.p, 0.5).add(V(entre(-0.12, 0.12), entre(-0.16, 0.04), entre(-0.12, 0.12)));
    tube([pres, m, n.p], 0.045, 0.012, 12, 6, 0.1);
    for (let k = 0; k < 2; k++) tube([m, m.clone().lerp(n.p, 0.5).add(V(entre(-0.2, 0.2), entre(-0.05, 0.1), entre(-0.2, 0.2))), n.p.clone().add(V(entre(-0.4, 0.4), entre(-0.3, 0.1), entre(-0.4, 0.4)))], 0.02, 0.006, 8, 5, 0.1);
  }

  const bois = new THREE.BufferGeometry();
  bois.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  bois.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  bois.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  bois.setIndex(idx);
  bois.computeVertexNormals();
  const mBois = new THREE.Mesh(bois, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }));
  mBois.castShadow = mBois.receiveShadow = true;
  scene.add(mBois);

  // Un pétale en forme de cœur, légèrement creusé.
  function petale(P, C, rot, incl) {
    const contour = [[0, 0, 0], [-0.3, 0.4, 0.1], [-0.36, 0.72, 0.2], [-0.16, 1, 0.3], [0, 0.9, 0.24], [0.16, 1, 0.3], [0.36, 0.72, 0.2], [0.3, 0.4, 0.1]];
    const coeur = [0, 0.58, 0.07];
    const place = ([x, l, y]) => [Math.cos(rot) * l - Math.sin(rot) * x, y * incl, Math.sin(rot) * l + Math.cos(rot) * x];
    const teinte = ([, l]) => (l < 0.1 ? [0.86, 0.42, 0.62] : l < 0.6 ? [1, 0.88, 0.95] : [1, 1, 1]);
    for (let i = 0; i < 8; i++) for (const s of [coeur, contour[(i + 1) % 8], contour[i]]) { P.push(...place(s)); C.push(...teinte(s)); }
  }
  function fleur() {
    const P = [], C = [], n = [];
    for (let i = 0; i < 5; i++) petale(P, C, (i / 5) * Math.PI * 2, 1.5);
    for (let i = 0; i < P.length; i += 3) { const v = V(-P[i] * 0.45, 1, -P[i + 2] * 0.45).normalize(); n.push(v.x, v.y, v.z); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
    return g;
  }
  const temps = { value: 0 }, eclosion = { value: calme ? 2 : 0 };
  const matFleur = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0xffc9e6, emissiveIntensity: 0.16 });
  matFleur.onBeforeCompile = (s) => {
    s.uniforms.uT = temps; s.uniforms.uE = eclosion;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 aVie; uniform float uT; uniform float uE;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float ouv = clamp((uE - aVie.x) * 3.2, 0., 1.);
        ouv = 1. - pow(1. - ouv, 3.);
        transformed *= ouv;
        transformed.xz += vec2(sin(uT * 1.3 + aVie.y), cos(uT * 1.1 + aVie.y * 1.7)) * .13 * ouv;`);
    // Même éclairage des deux côtés du pétale : le feuillage reste lumineux.
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal *= faceDirection;');
  };
  const nb = petit ? 5200 : 8800;
  const geoFleur = fleur();
  const vie = new Float32Array(nb * 2);
  const fleurs = new THREE.InstancedMesh(geoFleur, matFleur, nb);
  const teintes = ['#ffffff', '#fff0f8', '#ffe0f0', '#ffc9e3', '#f6b3d6', '#ecd9ff'].map((x) => new THREE.Color(x));
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), haut = V(0, 1, 0), e = V(0, 0, 0), d = V(0, 0, 0);
  for (let i = 0; i < nb; i++) {
    const n = nuages[Math.floor(h() * N)];
    const u = entre(-1, 1), a = h() * Math.PI * 2, s = Math.sqrt(1 - u * u);
    d.set(s * Math.cos(a), u, s * Math.sin(a));
    const prof = 1 - Math.pow(h(), 2.2) * 0.55;
    const p = n.p.clone().addScaledVector(d, n.r * prof * (1 + bosse(d.x * 2 + n.p.x, d.y * 2, d.z * 2) * 0.22));
    p.y -= Math.max(0, -d.y) * -0.12;
    d.add(V(p.x * 0.18, 0.25, p.z * 0.2)).add(V(entre(-0.5, 0.5), entre(-0.4, 0.4), entre(-0.5, 0.5))).normalize();
    Q.setFromUnitVectors(haut, d).multiply(Q2.setFromAxisAngle(haut, h() * 6.28));
    const t = entre(0.062, 0.108);
    M.compose(p, Q, e.set(t, t, t));
    fleurs.setMatrixAt(i, M);
    const bas = THREE.MathUtils.clamp((3.3 - p.y) / 1.3, 0, 1);
    c.copy(teintes[Math.min(5, Math.floor(h() * 4 + bas * 2))]).multiplyScalar(0.8 + 0.2 * prof);
    fleurs.setColorAt(i, c);
    vie[i * 2] = p.distanceTo(V(0, 1.8, 0)) / 3.4 + entre(0, 0.25);
    vie[i * 2 + 1] = h() * 6.28;
  }
  geoFleur.setAttribute('aVie', new THREE.InstancedBufferAttribute(vie, 2));
  fleurs.castShadow = fleurs.receiveShadow = true;
  fleurs.frustumCulled = false;
  scene.add(fleurs);

  /* ---------- Îlot ---------- */
  const ilot = new THREE.IcosahedronGeometry(1, petit ? 24 : 36);
  const P = ilot.attributes.position, coul = [];
  const mousse = ['#7f8f4e', '#a3a85c', '#5d7044'].map((x) => new THREE.Color(x)), roche = [new THREE.Color('#8f7d80'), new THREE.Color('#43333c')];
  const surf = (x, z) => 0.02 + 0.12 * bosse(x * 1.6 + 4, 1, z * 1.6) - 0.16 * (x * x + z * z) / 1.7;
  for (let i = 0; i < P.count; i++) {
    let x = P.getX(i), y = P.getY(i), z = P.getZ(i);
    const b = bosse(x * 1.7, y * 1.7, z * 1.7), fin = bosse(x * 5, y * 4, z * 5);
    if (y > 0) {
      const k = 1.42 * (1 + b * 0.09);
      x *= k; z *= k * 0.85;
      y = y * 0.12 + surf(x, z) + fin * 0.03;
      c.copy(mousse[0]).lerp(fin > 0 ? mousse[1] : mousse[2], Math.min(1, Math.abs(fin) * 2.2));
    } else {
      const k = 1.42 * (1 + b * 0.09) * Math.pow(1 + y * 0.86, 0.35);
      const strates = Math.abs(Math.sin(y * 13 + b * 5)) * 0.07;
      x *= k + strates + fin * 0.09; z *= (k + strates + fin * 0.09) * 0.85;
      y = y * 1.25 + surf(x, z) * (1 + y) + b * 0.16 * -y;
      c.copy(roche[1]).lerp(roche[0], THREE.MathUtils.clamp(0.45 + fin * 0.9 + strates * 4, 0, 1));
      if (y > -0.22 + b * 0.25) c.lerp(mousse[2], 0.75);
    }
    P.setXYZ(i, x, y, z);
    coul.push(c.r, c.g, c.b);
  }
  ilot.setAttribute('color', new THREE.Float32BufferAttribute(coul, 3));
  ilot.computeVertexNormals();
  const mIlot = new THREE.Mesh(ilot, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }));
  mIlot.castShadow = mIlot.receiveShadow = true;
  scene.add(mIlot);

  // Touffes de mousse et petites fleurs tombées
  const nt = petit ? 900 : 1600;
  const touffes = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial(), nt);
  for (let i = 0; i < nt; i++) {
    const a = h() * 6.28, r = Math.sqrt(h()) * 1.4, x = Math.cos(a) * r, z = Math.sin(a) * r * 0.85, t = entre(0.012, 0.05);
    M.compose(V(x, surf(x, z) + 0.12 * Math.sqrt(Math.max(0, 1 - (r / 1.42) ** 2)) + t * 0.1, z), Q.setFromAxisAngle(V(h(), h(), h()).normalize(), h() * 6), e.set(t, t * 0.8, t));
    touffes.setMatrixAt(i, M);
    touffes.setColorAt(i, h() > 0.9 ? teintes[3] : c.copy(mousse[Math.floor(h() * 3)]).multiplyScalar(entre(0.8, 1.25)));
  }
  touffes.receiveShadow = true;
  scene.add(touffes);

  // Racines suspendues
  pos.length = nor.length = col.length = idx.length = 0;
  clair.set('#efe2ea'); sombre.set('#a58c98');
  for (let i = 0; i < 46; i++) {
    const a = h() * 6.28, r = entre(0.35, 1.2), x = Math.cos(a) * r, z = Math.sin(a) * r * 0.85, y = -1.15 + r * 0.72, l = entre(0.4, 1.35);
    tube([V(x, y, z), V(x + entre(-0.08, 0.08), y - l * 0.4, z), V(x + entre(-0.14, 0.14), y - l * 0.7, z), V(x + entre(-0.1, 0.1), y - l, z)], entre(0.01, 0.022), 0.003, 14, 5, 0.1);
  }
  const rac = new THREE.BufferGeometry();
  rac.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  rac.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  rac.setIndex(idx);
  rac.computeVertexNormals();
  scene.add(new THREE.Mesh(rac, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })));

  /* ---------- Pétales qui tombent ---------- */
  const np = petit ? 46 : 90;
  const gp = new THREE.BufferGeometry(), pp = [], pc = [];
  petale(pp, pc, 0, 1);
  gp.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3));
  gp.computeVertexNormals();
  const volants = new THREE.InstancedMesh(gp, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, emissive: 0xffb9dc, emissiveIntensity: 0.25 }), np);
  volants.frustumCulled = false;
  const vol = [];
  const relance = (o, neuf) => {
    const n = nuages[Math.floor(h() * N)].p;
    o.p.copy(n).add(V(entre(-0.5, 0.5), entre(-0.4, 0.3), entre(-0.2, 0.9)));
    if (neuf) { o.p.y -= h() * 5; o.p.x += entre(-1.5, 1.5); }
    o.v.set(entre(-0.12, 0.3), entre(-0.5, -0.25), entre(-0.05, 0.15));
  };
  for (let i = 0; i < np; i++) {
    const o = { p: V(0, 0, 0), v: V(0, 0, 0), f: h() * 6.28, t: entre(0.06, 0.1) };
    relance(o, true);
    vol.push(o);
    volants.setColorAt(i, teintes[1 + Math.floor(h() * 4)]);
  }
  scene.add(volants);
  const eul = new THREE.Euler();
  function vole(dt, t) {
    vol.forEach((o, i) => {
      o.v.y += (-0.38 - o.v.y) * dt * 1.2;
      o.v.x += (0.1 - o.v.x) * dt * 0.8;
      o.p.addScaledVector(o.v, dt);
      o.p.x += Math.sin(t * 1.4 + o.f) * dt * 0.28;
      if (o.p.y < -3.6) relance(o);
      const s = o.t * Math.min(1, eclosion.value);
      M.compose(o.p, Q.setFromEuler(eul.set(t * 0.9 + o.f, t * 0.6 + o.f * 2, Math.sin(t + o.f))), e.set(s, s, s));
      volants.setMatrixAt(i, M);
    });
    volants.instanceMatrix.needsUpdate = true;
  }

  /* ---------- Cadre, geste, boucle ---------- */
  let hautVue = 9, centre = 2.6;
  function cadre() {
    const l = toile.clientWidth, H = toile.clientHeight;
    if (!l || !H) return;
    rendu.setSize(l, H, false);
    camera.aspect = l / H;
    // On garde toujours l'arbre entier en largeur, avec la place du titre au-dessus.
    if (l <= 760) {
      // Téléphone : l'arbre tient entre le titre et le texte du bas.
      hautVue = Math.max(5.7 / camera.aspect, (6.1 * H) / Math.max(200, H - 405));
      centre = -1.55 + hautVue * (0.5 - 210 / H);
    } else {
      hautVue = Math.max(8.7, 5.5 / camera.aspect);
      centre = 4.5 - hautVue * 0.19;
    }
    camera.updateProjectionMatrix();
  }
  let visX = 0, visY = 0, sx = 0, sy = 0;
  addEventListener('pointermove', (ev) => { visX = ev.clientX / innerWidth - 0.5; visY = ev.clientY / innerHeight - 0.5; }, { passive: true });
  recit.addEventListener('click', (ev) => {
    if (calme || ev.target.closest('a')) return;
    vol.forEach((o, i) => { if (i % 2) { relance(o); o.v.set(entre(-1.4, 1.6), entre(0.1, 1.3), entre(0, 1)); } });
  });

  // Le défilement raconte l'histoire : arbre entier, racines, tronc, puis fleurs.
  const lire = () => THREE.MathUtils.clamp((scrollY - recit.offsetTop) / innerHeight, 0, 3);
  let etape = lire();
  function plans() {
    const r = camera.aspect, tel = toile.clientWidth <= 760;
    const v = (y, H, l, dx, angle) => ({ y, H: tel ? Math.max(H, l / r) : Math.max(H, l / r / 0.56), dx: tel ? 0 : dx, dy: tel ? 0.2 : 0, angle });
    return [
      { y: centre, H: hautVue, dx: 0, dy: 0, angle: 0.12 },
      v(-0.75, 4.4, 3.3, 0.22, 0.6),
      v(1.05, 3.3, 1.9, -0.2, 1.15),
      v(3.2, 5.6, 5.2, 0.22, 1.9),
    ];
  }
  function image(t) {
    const p = plans(), i = Math.min(2, Math.floor(etape)), k = THREE.MathUtils.smootherstep(etape - i, 0.1, 0.9);
    const m = (cle) => p[i][cle] + (p[i + 1][cle] - p[i][cle]) * k;
    const a = m('angle') + (calme ? 0 : Math.sin(t * 0.22) * 0.14) + sx * 0.5;
    const dist = m('H') / 2 / Math.tan(THREE.MathUtils.degToRad(12));
    const y = m('y') + (calme ? 0 : Math.sin(t * 0.7) * 0.05);
    const l = toile.clientWidth, H = toile.clientHeight;
    camera.setViewOffset(l, H, -m('dx') * l, m('dy') * H, l, H);
    camera.position.set(Math.sin(a) * dist, y + dist * 0.045 + sy * 0.8, Math.cos(a) * dist);
    camera.lookAt(0, y, 0);
    const loin = Math.min(1, etape);
    ailes.style.opacity = Math.max(0, 1 - loin * 1.8);
    toile.style.setProperty('--m', 78 - loin * 24 + '%');
    rendu.render(scene, camera);
  }

  cadre();
  rendu.shadowMap.needsUpdate = true;
  vole(0, 0);
  image(0);
  recit.classList.add('pret');

  let visible = true, avant = 0, t = 0;
  function boucle(ms) {
    if (!visible || document.hidden) { avant = 0; return; }
    const dt = avant ? Math.min(0.05, (ms - avant) / 1000) : 0.016;
    avant = ms; t += dt;
    temps.value = t;
    eclosion.value = Math.min(2, t * 0.62);
    sx += (visX - sx) * dt * 2.5; sy += (visY - sy) * dt * 2.5;
    etape += (lire() - etape) * Math.min(1, dt * 7);
    vole(dt, t);
    image(t);
    requestAnimationFrame(boucle);
  }
  const lance = () => { if (!calme && !avant) requestAnimationFrame(boucle); };
  new IntersectionObserver(([x]) => { const v = x.isIntersecting; if (v && !visible) { visible = true; lance(); } visible = v; }).observe(toile);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) lance(); });
  new ResizeObserver(() => { cadre(); image(t); }).observe(toile);
  if (calme) addEventListener('scroll', () => { if (visible) { etape = lire(); image(0); } }, { passive: true });
  lance();
}

try {
  demarrer();
} catch (err) {
  // Sans 3D (vieux téléphone), l'image fixe de l'arbre prend le relais.
  console.warn('Arbre 3D indisponible', err);
  recit.classList.add('sans3d');
}
