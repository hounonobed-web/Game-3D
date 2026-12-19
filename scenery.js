// Original drift circuits and environments: sunset harbor, sakura pass, neon night, red desert and Titan mountain pass.
// THREE est charge par index.html.

export const THEMES = [
  { name: 'Port au couchant', sky: '#f59e72', ground: '#57534e', hill: '#7c4a5a', light: 1.7 },
  { name: 'Col des sakuras', sky: '#a5d8f3', ground: '#5c8a47', hill: '#547a63', light: 2.0 },
  { name: 'Néon de nuit', sky: '#0b1026', ground: '#171a2b', hill: '#141833', light: 0.75 },
  { name: 'Désert rouge', sky: '#f4a261', ground: '#b77945', hill: '#8f4d35', light: 1.9 },
  { name: 'Col des Titans', sky: '#172554', ground: '#334155', hill: '#0f172a', light: 0.95 },
  { name: 'Circuit urbain', sky: '#94a3b8', ground: '#3f4754', hill: '#334155', light: 1.5 },
  { name: 'Côte tropicale', sky: '#7dd3fc', ground: '#47734c', hill: '#256d65', light: 2.1 },
  { name: 'Vallée alpine', sky: '#cbd5e1', ground: '#64748b', hill: '#475569', light: 1.4 }
];
export const offset = (q, d) => ({ x: q.x - Math.sin(q.a) * d, z: q.z + Math.cos(q.a) * d });
const mat = c => new THREE.MeshLambertMaterial({ color: c });
const glow = c => new THREE.MeshBasicMaterial({ color: c });

function sign(label, bg) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, 512, 128);
  x.fillStyle = '#fff'; x.font = 'italic 900 64px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(label, 256, 68, 480);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide });
}

export function buildScenery(world, path, half, theme) {
  const T = THEMES[theme], n = path.length;
  const clear = (v, m) => path.every(q => (q.x - v.x) ** 2 + (q.z - v.z) ** 2 > m * m);
  const add = (geo, m, x, y, z, ry = 0) => {
    const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = ry; world.add(o); return o;
  };
  const ribbon = (from, to, y, colorAt) => {
    const pos = [], col = [], nor = [], c = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const q = path[i], r = path[(i + 1) % n];
      const a = offset(q, from), b = offset(q, to), d = offset(r, from), e = offset(r, to);
      c.set(colorAt(i));
      for (const v of [a, b, d, b, e, d]) { pos.push(v.x, y, v.z); col.push(c.r, c.g, c.b); nor.push(0, 1, 0); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    mesh.receiveShadow = true; world.add(mesh);
  };
  const ground = add(new THREE.PlaneGeometry(1200, 1200), mat(T.ground), 0, -0.05, 0);
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  ribbon(-half - 2.5, half + 2.5, 0.0, () => '#8b8578');
  ribbon(-half, half, 0.02, i => (i * 7) % 11 < 4 ? '#55555e' : '#52525b');
  ribbon(-half * 0.5, half * 0.15, 0.03, () => '#47474f');
  ribbon(-0.12, 0.12, 0.04, i => i % 6 < 3 ? '#e4e4e7' : '#4b4b53');
  for (const s of [-1, 1]) {
    ribbon(s * (half - 0.35), s * (half - 0.2), 0.045, () => '#f4f4f5');
    ribbon(s * half, s * (half + 1.1), 0.05, i => i % 4 < 2 ? '#dc2626' : '#f8fafc');
  }

  // Revêtement asphalte procédural : grain, micro-taches et usure intégrés à la texture.
  const asphaltCanvas = document.createElement('canvas');
  asphaltCanvas.width = asphaltCanvas.height = 512;
  const ac = asphaltCanvas.getContext('2d'), pixels = ac.createImageData(512, 512);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const n0 = Math.random() * 34, n1 = Math.random() > 0.985 ? 34 : 0;
    const v = 48 + n0 + n1;
    pixels.data[i] = v * 0.92; pixels.data[i + 1] = v * 0.94; pixels.data[i + 2] = v; pixels.data[i + 3] = 255;
  }
  ac.putImageData(pixels, 0, 0);
  for (let i = 0; i < 900; i++) {
    const x = Math.random() * 512, y = Math.random() * 512, r = Math.random() * 1.8 + 0.3;
    ac.fillStyle = Math.random() > 0.5 ? 'rgba(8,8,12,.24)' : 'rgba(210,210,220,.12)';
    ac.beginPath(); ac.arc(x, y, r, 0, Math.PI * 2); ac.fill();
  }
  const asphaltMap = new THREE.CanvasTexture(asphaltCanvas);
  asphaltMap.colorSpace = THREE.SRGBColorSpace;
  asphaltMap.wrapS = asphaltMap.wrapT = THREE.RepeatWrapping;
  asphaltMap.repeat.set(1, 10);
  const roadPositions = [], roadUvs = [], roadIndices = [];
  for (let i = 0; i < n; i++) {
    const q = path[i], r = path[(i + 1) % n], a = offset(q, -half), b = offset(q, half), c = offset(r, -half), d = offset(r, half);
    const base = roadPositions.length / 3;
    roadPositions.push(a.x, 0.031, a.z, b.x, 0.031, b.z, c.x, 0.031, c.z, d.x, 0.031, d.z);
    roadUvs.push(0, i / n * 10, 1, i / n * 10, 0, (i + 1) / n * 10, 1, (i + 1) / n * 10);
    roadIndices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
  }
  const roadGeo = new THREE.BufferGeometry();
  roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(roadPositions, 3));
  roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(roadUvs, 2));
  roadGeo.setIndex(roadIndices); roadGeo.computeVertexNormals();
  const roadSurface = new THREE.Mesh(roadGeo, new THREE.MeshStandardMaterial({ map: asphaltMap, roughness: 0.94, metalness: 0.02 }));
  roadSurface.receiveShadow = true; world.add(roadSurface); world.userData.roadSurface = roadSurface;

  // Rochers et buissons instanciés pour donner de la profondeur aux bas-côtés.
  const rockGeo = new THREE.DodecahedronGeometry(1, 0);
  const rockMat = mat(theme === 3 ? '#9a5b43' : theme === 4 ? '#64748b' : '#77756d');
  const rocks = new THREE.InstancedMesh(rockGeo, rockMat, 180), dummy = new THREE.Object3D();
  let rockCount = 0;
  for (let i = 0; i < n; i += 5) for (const side of [-1, 1]) {
    const q = path[i], v = offset(q, side * (half + 7 + ((i * 17) % 19)));
    if (!clear(v, half + 4)) continue;
    const scale = 0.45 + ((i * 13) % 100) / 100 * 1.2;
    dummy.position.set(v.x, scale * 0.48, v.z);
    dummy.rotation.set((i % 7) * 0.08, i * 0.31, (i % 5) * 0.12);
    dummy.scale.set(scale * 1.25, scale * 0.72, scale);
    dummy.updateMatrix(); rocks.setMatrixAt(rockCount++, dummy.matrix);
  }
  rocks.count = rockCount; rocks.castShadow = true; rocks.receiveShadow = true; world.add(rocks);

  // Glissieres et poteaux instancies
  const spots = [];
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const a = offset(path[i], s * (half + 2.2)), r = path[(i + 1) % n], b = offset(r, s * (half + 2.2));
    if (clear({ x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }, half + 1.6)) spots.push([a, b]);
  }
  const rail = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.35, 0.14), mat('#d4d4d8'), spots.length);
  const post = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.9, 0.16), mat('#52525b'), spots.length);
  const d = new THREE.Object3D();
  spots.forEach(([a, b], i) => {
    d.position.set((a.x + b.x) / 2, 0.75, (a.z + b.z) / 2); d.rotation.set(0, -Math.atan2(b.z - a.z, b.x - a.x), 0);
    d.scale.set(Math.hypot(b.x - a.x, b.z - a.z) + 0.1, 1, 1); d.updateMatrix(); rail.setMatrixAt(i, d.matrix);
    d.position.set(a.x, 0.45, a.z); d.scale.set(1, 1, 1); d.updateMatrix(); post.setMatrixAt(i, d.matrix);
  });
  world.add(rail, post);

  const leaf = mat(theme === 1 ? '#f9a8d4' : theme === 2 ? '#14532d' : theme === 3 ? '#c08457' : theme === 4 ? '#64748b' : '#3f6212');
  const trunk = mat('#5b4630'), crown = new THREE.IcosahedronGeometry(2.3, 0), stem = new THREE.CylinderGeometry(0.28, 0.42, 2.4, 6);
  const boxGeo = new THREE.BoxGeometry(9, 3.2, 3.4), paints = ['#b45309', '#1d4ed8', '#b91c1c', '#0f766e'].map(mat);
  path.forEach((q, i) => {
    if (i % 6 !== 0) return;
    for (const s of [-1, 1]) {
      const v = offset(q, s * (half + 9 + (i * 13 % 15)));
      if (!clear(v, half + 7)) continue;
      if (theme === 0 && i % 18 === 0) {
        add(boxGeo, paints[(i / 6) % 4 | 0], v.x, 1.6, v.z, -q.a);
        if (i % 36 === 0) add(boxGeo, paints[(i / 6 + 1) % 4 | 0], v.x, 4.85, v.z, -q.a);
      } else { add(stem, trunk, v.x, 1.2, v.z); add(crown, leaf, v.x, 3.7, v.z, i); }
    }
  });

  // Lampadaires
  const pole = new THREE.CylinderGeometry(0.12, 0.16, 7, 6), lamp = new THREE.SphereGeometry(0.45, 8, 6);
  const poleMat = mat('#3f3f46'), lampMat = glow(theme === 2 ? '#67e8f9' : '#fef3c7');
  for (let i = 0; i < n; i += 18) {
    const v = offset(path[i], (i % 36 ? 1 : -1) * (half + 3.4));
    if (!clear(v, half + 2.5)) continue;
    add(pole, poleMat, v.x, 3.5, v.z); add(lamp, lampMat, v.x, 7.1, v.z);
  }

  // Panneaux publicitaires inventes
  const ads = [sign('KOJO TIRES', '#dc2626'), sign('LOME GARAGE', '#166534'), sign('TURBO AYA', '#1d4ed8'), sign('DRIFT KING', '#7c3aed')];
  const board = new THREE.PlaneGeometry(9, 2.25);
  for (let i = 12, k = 0; i < n; i += 34, k++) {
    const v = offset(path[i], (k % 2 ? 1 : -1) * (half + 5));
    if (clear(v, half + 3.5)) add(board, ads[k % 4], v.x, 2.4, v.z, -path[i].a);
  }

  const arch = new THREE.Group(), gate = path[2], white = mat('#e5e7eb');
  arch.position.set(gate.x, 0, gate.z); arch.rotation.y = -gate.a;
  for (const z of [-half - 1.6, half + 1.6]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.6, 7.5, 0.6), white); p.position.set(0, 3.75, z); arch.add(p);
  }
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(half * 2 + 3.8, 1.8), sign('START', '#111827'));
  banner.rotation.y = -Math.PI / 2; banner.position.y = 7; arch.add(banner);
  world.add(arch);

  // Tribunes de course avec sièges colorés instanciés autour de la ligne de départ.
  const seatGeo = new THREE.BoxGeometry(1.05, 0.72, 0.72);
  const seatMat = new THREE.MeshStandardMaterial({ roughness: 0.78, metalness: 0.04 });
  const seatColors = ['#dc2626', '#2563eb', '#f8fafc', '#f59e0b', '#16a34a'];
  for (const side of [-1, 1]) {
    const q = offset(gate, side * (half + 25));
    const stand = new THREE.Group(); stand.position.set(q.x, 0, q.z); stand.rotation.y = -gate.a;
    const base = new THREE.Mesh(new THREE.BoxGeometry(27, 3.8, 9), mat('#475569'));
    base.position.set(0, 1.9, 0); base.castShadow = true; base.receiveShadow = true; stand.add(base);
    const seats = new THREE.InstancedMesh(seatGeo, seatMat, 70), seatDummy = new THREE.Object3D();
    let seatIndex = 0;
    for (let row = 0; row < 5; row++) for (let col = 0; col < 14; col++) {
      seatDummy.position.set(-11.5 + col * 1.75, 3.6 + row * 0.76, -3.1 + row * 0.48);
      seatDummy.rotation.x = -0.08; seatDummy.updateMatrix(); seats.setMatrixAt(seatIndex, seatDummy.matrix);
      seats.setColorAt(seatIndex, new THREE.Color(seatColors[(row * 3 + col * 7 + (side > 0 ? 2 : 0)) % seatColors.length]));
      seatIndex++;
    }
    seats.instanceMatrix.needsUpdate = true; seats.castShadow = true; stand.add(seats);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(29, 0.55, 10), mat(theme === 2 ? '#172554' : '#1e293b'));
    canopy.position.set(0, 8.1, 0.3); canopy.castShadow = true; stand.add(canopy);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.5, 5.4, 0.5), mat('#94a3b8'));
    for (const x of [-13, 13]) { const p = beam.clone(); p.position.set(x, 5.2, 0.3); stand.add(p); }
    world.add(stand);
  }

  // Montagnes ou immeubles a l'horizon
  const cx = path.reduce((a, q) => a + q.x, 0) / n, cz = path.reduce((a, q) => a + q.z, 0) / n;
  const hill = mat(T.hill), lights = glow('#f472b6');
  for (let i = 0; i < 30; i++) {
    const a = i / 30 * Math.PI * 2, r = 230 + (i * 37 % 50), h = 25 + (i * 53 % 40);
    const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
    if (!clear({ x, z }, 45)) continue;
    if (theme === 2) {
      add(new THREE.BoxGeometry(18, h, 18), hill, x, h / 2, z);
      for (let y = 6; y < h; y += 7) add(new THREE.BoxGeometry(18.3, 0.5, 18.3), lights, x, y, z);
    } else add(new THREE.ConeGeometry(38, h, 7), hill, x, h / 2 - 1, z);
  }
}
