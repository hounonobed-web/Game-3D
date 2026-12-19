// Modeles de voitures originaux, construits a partir de profils extrudes.
// THREE est charge par index.html.

// hood : hauteur du capot ; deck : hauteur du coffre ; cab : [bas arriere, haut arriere, haut avant, bas avant]
export const CARS = [
  { name: 'Filante S', price: 0, max: 40, acc: 15, turn: 2.1, grip: 1.5, len: 4.4, hood: 0.98, deck: 1.08, roof: 1.62, cab: [-1.45, -0.7, 0.3, 0.95] },
  { name: 'Taureau R', price: 1500, max: 45, acc: 17, turn: 1.95, grip: 1.25, len: 4.8, hood: 1.08, deck: 1.12, roof: 1.75, cab: [-1.4, -1.0, 0.45, 1.05] },
  { name: 'Guêpe 86', price: 3000, max: 39, acc: 17, turn: 2.4, grip: 1.9, len: 4.0, hood: 0.98, deck: 1.05, roof: 1.68, cab: [-1.88, -1.55, 0.2, 0.85] },
  { name: 'Samouraï RX', price: 6000, max: 48, acc: 19, turn: 2.25, grip: 1.6, len: 4.5, hood: 0.9, deck: 1.1, roof: 1.52, cab: [-1.6, -0.55, 0.15, 1.05] },
  { name: 'Dragon GT', price: 10000, max: 53, acc: 22, turn: 2.2, grip: 1.45, len: 4.7, hood: 1.02, deck: 1.14, roof: 1.62, cab: [-1.75, -0.8, 0.2, 0.9] },
  { name: 'Vortex GT-R', price: 16000, max: 57, acc: 24, turn: 2.45, grip: 1.55, len: 4.6, hood: 0.94, deck: 1.1, roof: 1.58, cab: [-1.62, -0.72, 0.22, 1.0] },
  { name: 'Tempête X', price: 22000, max: 59, acc: 25, turn: 2.55, grip: 1.42, len: 4.5, hood: 0.92, deck: 1.08, roof: 1.55, cab: [-1.58, -0.7, 0.18, 0.98] },
  { name: 'Phantom V8', price: 28000, max: 62, acc: 27, turn: 2.15, grip: 1.7, len: 4.9, hood: 1.12, deck: 1.16, roof: 1.68, cab: [-1.55, -0.82, 0.38, 1.12] },
  { name: 'Éclipse Drift', price: 36000, max: 65, acc: 29, turn: 2.65, grip: 1.48, len: 4.35, hood: 0.88, deck: 1.02, roof: 1.48, cab: [-1.6, -0.78, 0.12, 0.92] },
  { name: 'Apex RZ', price: 44000, max: 68, acc: 30, turn: 2.72, grip: 1.52, len: 4.25, hood: 0.86, deck: 1.0, roof: 1.5, cab: [-1.55, -0.74, 0.14, 0.9] },
  { name: 'Kobra 4X', price: 52000, max: 66, acc: 32, turn: 2.35, grip: 1.82, len: 4.85, hood: 1.08, deck: 1.12, roof: 1.72, cab: [-1.62, -0.86, 0.3, 1.05] },
  { name: 'Raptor S', price: 60000, max: 72, acc: 34, turn: 2.48, grip: 1.66, len: 4.65, hood: 0.96, deck: 1.1, roof: 1.6, cab: [-1.6, -0.75, 0.22, 1.0] },
  { name: 'Nebula XR', price: 68000, max: 74, acc: 35, turn: 2.7, grip: 1.58, len: 4.3, hood: 0.84, deck: 1.02, roof: 1.46, cab: [-1.62, -0.78, 0.1, 0.88] },
  { name: 'Titan V12', price: 76000, max: 78, acc: 37, turn: 2.05, grip: 1.72, len: 5.05, hood: 1.16, deck: 1.18, roof: 1.7, cab: [-1.5, -0.9, 0.42, 1.14] },
  { name: 'Mirage S', price: 85000, max: 76, acc: 36, turn: 2.82, grip: 1.5, len: 4.18, hood: 0.82, deck: 0.98, roof: 1.43, cab: [-1.58, -0.8, 0.08, 0.84] },
  { name: 'Bison Rally', price: 94000, max: 73, acc: 39, turn: 2.32, grip: 1.94, len: 4.72, hood: 1.12, deck: 1.13, roof: 1.78, cab: [-1.65, -0.9, 0.32, 1.1] },
  { name: 'Spectre R', price: 104000, max: 82, acc: 40, turn: 2.76, grip: 1.62, len: 4.42, hood: 0.9, deck: 1.04, roof: 1.5, cab: [-1.6, -0.72, 0.18, 0.96] },
  { name: 'Mammoth GT', price: 115000, max: 80, acc: 42, turn: 2.18, grip: 1.88, len: 5.12, hood: 1.2, deck: 1.2, roof: 1.82, cab: [-1.55, -0.96, 0.38, 1.16] },
  { name: 'Astra One', price: 127000, max: 86, acc: 43, turn: 2.92, grip: 1.66, len: 4.24, hood: 0.86, deck: 1.0, roof: 1.47, cab: [-1.6, -0.76, 0.12, 0.9] },
  { name: 'Inferno X', price: 140000, max: 90, acc: 46, turn: 2.68, grip: 1.78, len: 4.58, hood: 0.98, deck: 1.12, roof: 1.57, cab: [-1.62, -0.82, 0.24, 1.02] }
];

const gloss = c => new THREE.MeshPhysicalMaterial({
  color: c, metalness: 0.38, roughness: 0.26, clearcoat: 0.92, clearcoatRoughness: 0.16
});
const flat = c => new THREE.MeshBasicMaterial({ color: c });
function box(parent, w, h, d, m, x, y, z) {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  o.position.set(x, y, z); o.castShadow = true; parent.add(o); return o;
}
function extrude(parent, shape, depth, m) {
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.09, bevelSegments: 2, curveSegments: 10 });
  const o = new THREE.Mesh(geo, m);
  o.position.z = -depth / 2; o.castShadow = true; parent.add(o); return o;
}

export function makeCar(o) {
  const s = CARS[o.type], L = s.len, ax = L * 0.31;
  const root = new THREE.Group(), body = new THREE.Group();
  root.add(body);
  const paint = gloss(o.color), dark = gloss('#0f172a'), black = gloss('#0b0b0d'), rim = gloss(o.rim);
  const headlamp = new THREE.MeshStandardMaterial({ color: '#fff7d6', emissive: '#fbbf24', emissiveIntensity: 0.45, roughness: 0.2 });
  const brakeMaterial = new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#ff1717', emissiveIntensity: 0.35, roughness: 0.28 });
  const brakeLights = [], brakeGlowLights = [], exhaustFlames = [];

  const b = new THREE.Shape();
  b.moveTo(-L / 2, 0.34);
  for (const x of [-ax, ax]) { b.lineTo(x - 0.53, 0.34); b.absarc(x, 0.43, 0.53, Math.PI, 0, true); b.lineTo(x + 0.53, 0.34); }
  b.lineTo(L / 2 - 0.05, 0.34); b.lineTo(L / 2, 0.68); b.lineTo(L / 2 - 0.35, 0.84);
  b.lineTo(s.cab[3], s.hood); b.lineTo(s.cab[0], s.deck); b.lineTo(-L / 2, s.deck - 0.05);
  b.closePath();
  extrude(body, b, 1.66, paint);

  const [r0, r1, f1, f0] = s.cab, base = Math.min(s.hood, s.deck);
  const c = new THREE.Shape();
  c.moveTo(r0, base); c.lineTo(r1, s.roof); c.lineTo(f1, s.roof); c.lineTo(f0, base); c.closePath();
  extrude(body, c, 1.42, dark);
  // Vitrages bleutes et reflets de carrosserie pour une silhouette plus automobile.
  const glass = new THREE.Shape();
  glass.moveTo(r0 + 0.13, base + 0.13);
  glass.lineTo(r1 + 0.13, s.roof - 0.14);
  glass.lineTo(f1 - 0.13, s.roof - 0.14);
  glass.lineTo(f0 - 0.14, base + 0.13);
  glass.closePath();
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#7dd3fc', metalness: 0.18, roughness: 0.12,
    transparent: true, opacity: 0.62, side: THREE.DoubleSide
  });
  const glassGeo = new THREE.ShapeGeometry(glass);
  for (const side of [-1, 1]) {
    const pane = new THREE.Mesh(glassGeo, glassMat);
    pane.position.z = side * 0.724;
    pane.castShadow = false;
    body.add(pane);
    box(body, 0.075, s.roof - base - 0.18, 0.045, paint,
      (r1 + f1) / 2, (s.roof + base) / 2, side * 0.745);
  }
  box(body, f1 - r1 + 0.12, 0.1, 1.6, paint, (r1 + f1) / 2, s.roof + 0.05, 0);
  // Habitacle visible depuis la nouvelle caméra intérieure.
  box(body, 0.95, 0.16, 1.48, dark, 0.48, 1.02, 0);
  box(body, 0.34, 0.34, 0.16, black, 0.15, 1.22, 0);
  const steering = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.045, 8, 22), black);
  steering.rotation.y = Math.PI / 2;
  steering.position.set(0.08, 1.28, 0);
  body.add(steering);
  box(body, 0.3, 0.055, 0.055, rim, 0.08, 1.28, 0);
  box(body, 0.1, 0.52, 0.72, black, -0.62, 0.78, 0);
  for (const z of [-0.79, 0.79]) box(body, 0.1, s.roof - base, 0.05, paint, (r1 + f1) / 2 - 0.2, (s.roof + base) / 2, z);

  // Phares, feux, calandre, plaques, retroviseurs, echappements
  box(body, 0.1, 0.22, 1.1, black, L / 2 + 0.03, 0.52, 0);
  box(body, 0.3, 0.1, 1.95, black, L / 2 - 0.08, 0.32, 0);
  box(body, 0.3, 0.14, 1.9, black, -L / 2 + 0.08, 0.36, 0);
  for (const z of [-0.62, 0.62]) {
    box(body, 0.14, 0.13, 0.44, headlamp, L / 2 - 0.06, 0.72, z);
    const tail = box(body, 0.08, 0.18, 0.5, brakeMaterial, -L / 2 - 0.07, s.deck - 0.28, z); brakeLights.push(tail);
    box(body, 0.2, 0.15, 0.26, paint, f0 - 0.15, s.hood + 0.16, z * 1.7);
  }
  box(body, 0.04, 0.2, 0.5, flat('#f8fafc'), -L / 2 - 0.08, 0.6, 0);
  // Détails de carrosserie : rétroviseurs, poignées, prises d'air et diffuseur.
  for (const side of [-1, 1]) {
    box(body, 0.28, 0.11, 0.16, paint, f0 - 0.2, s.roof - 0.02, side * 0.91);
    box(body, 0.22, 0.055, 0.035, black, -0.05, 0.72, side * 0.842);
    box(body, 0.36, 0.09, 0.045, black, 0.62, s.hood + 0.13, side * 0.39);
    box(body, 0.08, 0.07, 0.07, flat('#cbd5e1'), 0.62, s.hood + 0.14, side * 0.42);
  }
  for (let i = 0; i < 5; i++) box(body, 0.08, 0.22, 0.045, black, -L / 2 - 0.12, 0.25, -0.62 + i * 0.31);
  for (const z of [-0.72, 0.72]) {
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.22), paint);
    mirror.position.set(f0 - 0.16, s.roof - 0.08, z); mirror.castShadow = true; body.add(mirror);
    const glassMirror = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.11, 0.16), flat('#bae6fd'));
    glassMirror.position.set(f0 - 0.16, s.roof - 0.08, z + Math.sign(z) * 0.1); body.add(glassMirror);
  }
  for (const z of [-0.6, -0.36]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.35, 10), gloss('#9ca3af'));
    pipe.rotation.z = Math.PI / 2; pipe.position.set(-L / 2 - 0.08, 0.36, z); body.add(pipe);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.58, 9), new THREE.MeshBasicMaterial({ color: '#fb923c', transparent: true, opacity: 0.9 }));
    flame.rotation.z = Math.PI / 2; flame.position.set(-L / 2 - 0.42, 0.36, z); flame.visible = false; body.add(flame);
    const core = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.34, 8), new THREE.MeshBasicMaterial({ color: '#fef08a', transparent: true, opacity: 0.95 }));
    core.rotation.z = Math.PI / 2; core.position.set(-L / 2 - 0.45, 0.36, z); core.visible = false; body.add(core);
    exhaustFlames.push({ flame, core });
  }

  if (o.livery === 1) {
    const white = gloss(o.color === '#f1f5f9' ? '#111827' : '#f8fafc');
    for (const z of [-0.26, 0.26]) {
      box(body, f1 - r1 + 0.1, 0.02, 0.22, white, (r1 + f1) / 2, s.roof + 0.11, z);
      const hood = box(body, L / 2 - 0.35 - f0, 0.02, 0.22, white, (f0 + L / 2 - 0.35) / 2, (s.hood + 0.84) / 2 + 0.085, z);
      hood.rotation.z = Math.atan2(0.84 - s.hood, L / 2 - 0.35 - f0);
    }
  }
  if (o.livery === 2) for (const z of [-0.93, 0.93]) {
    box(body, L * 0.3, 0.14, 0.02, flat('#f8fafc'), -0.1, 0.68, z);
    box(body, L * 0.24, 0.07, 0.02, flat('#f97316'), 0.15, 0.54, z);
  }

  if (o.wide) {
    for (const x of [-ax, ax]) for (const z of [-0.94, 0.94]) {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.11, 8, 14, Math.PI), paint);
      arch.position.set(x, 0.43, z); body.add(arch);
    }
    for (const z of [-0.95, 0.95]) box(body, ax * 2 - 1.15, 0.16, 0.2, black, 0, 0.33, z);
    box(body, 0.4, 0.06, 2.2, black, L / 2 - 0.05, 0.25, 0);
  }
  if (o.wing === 1) box(body, 0.4, 0.12, 1.7, paint, -L / 2 + 0.18, s.deck + 0.08, 0);
  if (o.wing === 2) {
    box(body, 0.6, 0.08, 2.15, black, -L / 2 + 0.1, s.deck + 0.55, 0);
    for (const z of [-1.08, 1.08]) box(body, 0.66, 0.3, 0.06, paint, -L / 2 + 0.1, s.deck + 0.55, z);
    for (const z of [-0.6, 0.6]) box(body, 0.14, 0.55, 0.09, black, -L / 2 + 0.2, s.deck + 0.27, z);
  }

  const wheels = [], half = o.wide ? 1.05 : 0.93;
  for (const x of [ax, -ax]) for (const side of [1, -1]) {
    const pivot = new THREE.Group(), roll = new THREE.Group();
    pivot.position.set(x, 0.43, side * half);
    pivot.rotation.x = side * -0.06;
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.32, 22), black);
    tire.rotation.x = Math.PI / 2; tire.castShadow = true; roll.add(tire);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.035, 8, 22), rim);
    lip.position.z = side * 0.17; roll.add(lip);
    for (let i = 0; i < 6; i++) {
      const spoke = box(roll, 0.07, 0.28, 0.04, rim, 0, 0, side * 0.17);
      spoke.geometry.translate(0, 0.13, 0); spoke.rotation.z = i * Math.PI / 3;
    }
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.12, 20), gloss('#a1a1aa'));
    disc.rotation.x = Math.PI / 2; disc.position.z = side * 0.11; roll.add(disc);
    const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.25, 0.13), flat('#f97316'));
    caliper.position.set(0.16, 0.03, side * 0.14); roll.add(caliper);
    for (let bolt = 0; bolt < 5; bolt++) {
      const angle = bolt * Math.PI * 2 / 5;
      const stud = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), flat('#e5e7eb'));
      stud.position.set(Math.cos(angle) * 0.19, Math.sin(angle) * 0.19, side * 0.19); roll.add(stud);
    }
    pivot.add(roll); root.add(pivot);
    wheels.push({ pivot, roll, front: x > 0, baseY: pivot.position.y, phase: wheels.length * Math.PI / 2 });
  }
  for (const z of [-0.58, 0.58]) {
    const glow = new THREE.PointLight('#ff2020', 0, 7, 2);
    glow.position.set(-L / 2 - 0.12, s.deck - 0.24, z);
    root.add(glow); brakeGlowLights.push(glow);
  }
  const headlights = [];
  for (const z of [-0.58, 0.58]) {
    const target = new THREE.Object3D();
    target.position.set(L / 2 + 22, 0.22, z);
    root.add(target);
    const beam = new THREE.SpotLight('#fff0bf', 0, 48, Math.PI / 7, 0.58, 2);
    beam.position.set(L / 2 - 0.02, 0.72, z);
    beam.target = target;
    beam.castShadow = false;
    root.add(beam);
    headlights.push(beam);
  }
  root.userData = { wheels, body, headlights, brakeLights, brakeGlowLights, exhaustFlames };
  return root;
}
