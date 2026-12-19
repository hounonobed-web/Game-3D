// Roi du Drift : drift 3D avec tandem, atelier, juges et classement.
// THREE est charge par index.html.
import { CARS, makeCar } from './cars.js';
import { THEMES, buildScenery, offset } from './scenery.js';

const W = 720, H = 1280, SC = 0.1;
const cv = document.getElementById('c'), hud = document.getElementById('h'), g = hud.getContext('2d');
const PAINTS = ['#e11d48', '#0ea5e9', '#facc15', '#7c3aed', '#f1f5f9', '#111827'];
const RIMS = [['Argent', '#cbd5e1'], ['Or', '#eab308'], ['Noir', '#3f3f46'], ['Rouge', '#dc2626']];
const WINGS = ['Sans', 'Becquet', 'GT'];
const LIVERIES = ['Sans', 'Bandes', 'Course'];
const SMOKES = [['Blanche', '#ffffff'], ['Rouge', '#fb7185'], ['Bleue', '#60a5fa'], ['Violette', '#c084fc']];
const UPGRADES = [
  { key: 'moteur', name: 'Moteur', steps: ['Série', 'Turbo', 'Gros turbo', 'Swap 6 cyl.'], price: 800 },
  { key: 'angle', name: 'Kit angle', steps: ['Série', '45°', '55°', '65°'], price: 600 },
  { key: 'pneus', name: 'Pneus', steps: ['Rue', 'Semi', 'Sport', 'Compétition'], price: 500 }
];
const VIEWS = [{ back: 11.5, y: 5.4 }, { back: 8, y: 3.2 }, { back: 19, y: 12 }, { back: 4.8, y: 2.35 }, { back: 0.35, y: 1.32, cockpit: true }];
const WEATHER = [
  { name: 'SEC', sky: null, fog: null, fogNear: 100, fogFar: 340, sun: 1, hemi: 1, exposure: 1.12 },
  { name: 'PLUIE', sky: '#526579', fog: '#64748b', fogNear: 24, fogFar: 190, sun: 0.62, hemi: 0.8, exposure: 0.92 },
  { name: 'BRUME', sky: '#a8b4bd', fog: '#a8b4bd', fogNear: 8, fogFar: 105, sun: 0.85, hemi: 1.1, exposure: 1.02 },
  { name: 'NUIT', sky: '#070b20', fog: '#111827', fogNear: 35, fogFar: 220, sun: 0.32, hemi: 0.5, exposure: 0.78 },
  { name: 'CYCLE', sky: '#87ceeb', fog: '#87ceeb', fogNear: 80, fogFar: 300, sun: 1, hemi: 1, exposure: 1.1, cycle: true }
];
const CYCLE_DAY = new THREE.Color('#87ceeb'), CYCLE_NIGHT = new THREE.Color('#080d22'), CYCLE_FOG_DAY = new THREE.Color('#a7c6d8'), CYCLE_FOG_NIGHT = new THREE.Color('#182238');
let cycleTime = 0;

let cfg, mode, state = 'menu';
let sel = { lang: 'fr', car: 0, color: 0, rim: 0, wing: 1, livery: 1, wide: false, fume: 0, track: 0, tandem: true, difficulty: 0, view: 0, weather: 0, manual: false, practice: false, timeTrial: false, championship: false, champRound: 0, champPoints: 0, timeTrialRecords: [], damage: 0, cash: 500, owned: [0], up: { moteur: 0, angle: 0, pneus: 0 }, best: [0, 0, 0, 0, 0], races: 0, level: 1, totalScore: 0, totalDrift: 0, achievements: [], bestRank: 'D', graphics: 1, soundOn: true };
let path = [], pathBounds = null, clips = [], car, rival, mine, other, world, smoke = [], skid, skidN = 0, skidCount = 0;
let score = 0, combo = 0, mult = 1, grace = 0, time = 0, wait = 0, flash = '', flashT = 0, top = [], near2 = false, shake = 0, nitro = 100;
let stats, result, buttons = [], last = 0, raf = 0, drag = -1, bound = false, camA = 0, spin = 0, audio = null, puffI = 0, rainMesh = null, rainDrops = [];
let tt = { elapsed: 0, lap: 1, prevIndex: 0, bestLap: 0, lastLap: 0, started: false };
const pointers = new Map(), keys = {};

const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
function applyGraphics() {
  const mode = Math.max(0, Math.min(2, Number(sel.graphics ?? 1)));
  const ratio = Math.min(window.devicePixelRatio || 1, mode === 0 ? 0.85 : mode === 1 ? 1.15 : 1.5);
  renderer.setPixelRatio(ratio);
  renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = mode !== 0;
  renderer.shadowMap.needsUpdate = true;
}
const scene = new THREE.Scene();
scene.background = new THREE.Color('#f59e72');
scene.fog = new THREE.Fog('#f59e72', 100, 340);
const camera = new THREE.PerspectiveCamera(62, W / H, 0.5, 800);
window.addEventListener('resize', () => {
  applyGraphics();
  camera.aspect = W / H;
  camera.updateProjectionMatrix();
});

// Suspend le rendu et le son en arrière-plan pour économiser batterie et ressources.
// Les pointeurs sont nettoyés afin qu'une commande tactile ne reste pas bloquée.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    cancelAnimationFrame(raf);
    raf = 0;
    pointers.clear();
    if (audio?.ctx?.state === 'running') audio.ctx.suspend().catch(() => {});
  } else if (!raf) {
    last = 0;
    if (audio && state === 'play' && sel.soundOn) audio.ctx.resume().catch(() => {});
    raf = requestAnimationFrame(frame);
  }
});
const hemi = new THREE.HemisphereLight('#e0ecff', '#4a4232', 1.6);
const sun = new THREE.DirectionalLight('#ffe2b8', 1.7);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 120 });
scene.add(hemi, sun, sun.target);
const follow = (x, z) => { sun.position.set(x + 22, 34, z + 12); sun.target.position.set(x, 0, z); };

const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, m) => Math.max(-m, Math.min(m, v));
function dispose(o) {
  if (!o) return;
  scene.remove(o);
  o.traverse(m => { m.geometry?.dispose(); m.material?.map?.dispose(); m.material?.dispose(); });
}
function buildCars() {
  dispose(mine); dispose(other);
  mine = makeCar({ type: sel.car, color: PAINTS[sel.color], rim: RIMS[sel.rim][1], wing: sel.wing, livery: sel.livery, wide: sel.wide });
  other = makeCar({ type: (sel.car + 1) % CARS.length, color: '#27272a', rim: '#f97316', wing: 2, livery: 2, wide: true });
  scene.add(mine, other);
}

function buildPath() {
  const p = cfg.tracks[sel.track].map(q => [q[0] * SC, q[1] * SC]), n = p.length;
  path = [];
  for (let i = 0; i < n; i++) {
    const a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n];
    for (let s = 0; s < 24; s++) {
      const t = s / 24;
      const f = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
      path.push({ x: f(0), z: f(1) });
    }
  }
  const len = path.length;
  path.forEach((q, i) => {
    const a = path[(i - 1 + len) % len], c = path[(i + 1) % len];
    q.a = Math.atan2(c.z - a.z, c.x - a.x);
    q.len = Math.hypot(c.x - q.x, c.z - q.z) || 0.1;
  });
  path.forEach((q, i) => q.curve = wrap(path[(i + 8) % len].a - path[(i - 8 + len) % len].a));
  // Les limites du circuit sont calculées une seule fois, pas à chaque image du HUD.
  pathBounds = path.reduce((bounds, q) => ({
    minX: Math.min(bounds.minX, q.x),
    maxX: Math.max(bounds.maxX, q.x),
    minZ: Math.min(bounds.minZ, q.z),
    maxZ: Math.max(bounds.maxZ, q.z)
  }), { minX: Infinity, maxX: -Infinity, minZ: Infinity, maxZ: -Infinity });
  pathBounds.span = Math.max(pathBounds.maxX - pathBounds.minX, pathBounds.maxZ - pathBounds.minZ, 1);
}

function buildWorld() {
  dispose(world);
  if (sel.track >= cfg.tracks.length) sel.track = 0;
  buildPath();
  world = new THREE.Group(); scene.add(world);
  const half = cfg.roadWidth * SC / 2, T = THEMES[sel.track % THEMES.length];
  buildScenery(world, path, half, sel.track % THEMES.length);
  const weather = WEATHER[sel.weather || 0] || WEATHER[0];
  dispose(rainMesh); rainMesh = null; rainDrops = [];
  if ((sel.weather || 0) === 1) {
    const positions = new Float32Array(520 * 6);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const material = new THREE.LineBasicMaterial({ color: '#bfdbfe', transparent: true, opacity: 0.58 });
    rainMesh = new THREE.LineSegments(geo, material); rainMesh.frustumCulled = false; scene.add(rainMesh);
    for (let i = 0; i < 520; i++) rainDrops.push({ x: (Math.random() - 0.5) * 58, y: Math.random() * 42, z: (Math.random() - 0.5) * 58 });
  }
  const sky = weather.sky || T.sky;
  scene.background.set(sky); scene.fog.color.set(weather.fog || sky);
  scene.fog.near = weather.fogNear; scene.fog.far = weather.fogFar;
  sun.intensity = T.light * weather.sun; hemi.intensity = T.light * 0.9 * weather.hemi;
  renderer.toneMappingExposure = weather.exposure;
  const roadSurface = world.userData.roadSurface;
  if (roadSurface?.material) { const wet = (sel.weather || 0) === 1; roadSurface.material.roughness = wet ? 0.28 : 0.94; roadSurface.material.metalness = wet ? 0.16 : 0.02; roadSurface.material.needsUpdate = true; }
  clips = [];
  const flag = new THREE.ConeGeometry(0.7, 1.6, 8);
  for (let i = 24; i < path.length - 6; i += 30) {
    if (Math.abs(path[i].curve) < 0.3) continue;
    const v = offset(path[i], (path[i].curve > 0 ? 1 : -1) * half * 0.8);
    const m = new THREE.Mesh(flag, new THREE.MeshBasicMaterial({ color: '#fb923c' }));
    m.position.set(v.x, 0.8, v.z); world.add(m);
    clips.push({ x: v.x, z: v.z, cool: 0, m });
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(1200 * 18), 3));
  sg.setDrawRange(0, 0);
  skid = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ color: '#0a0a0a', transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }));
  skid.frustumCulled = false; world.add(skid); skidN = 0; skidCount = 0;
  follow(path[0].x, path[0].z);
}

function mark(ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz);
  if (l < 0.05 || l > 3) return;
  const nx = -dz / l * 0.17, nz = dx / l * 0.17, a = skid.geometry.attributes.position;
  const q = [[ax + nx, az + nz], [ax - nx, az - nz], [bx + nx, bz + nz], [ax - nx, az - nz], [bx - nx, bz - nz], [bx + nx, bz + nz]];
  q.forEach((v, i) => a.setXYZ(skidN * 6 + i, v[0], 0.07, v[1]));
  a.needsUpdate = true;
  skidN = (skidN + 1) % 1200;
  skidCount = Math.min(1200, skidCount + 1);
  skid.geometry.setDrawRange(0, skidCount * 6);
}
function updateRain(dt) {
  if (!rainMesh || !rainDrops.length) return;
  const center = car || path[0] || { x: 0, z: 0 };
  const a = rainMesh.geometry.attributes.position;
  rainDrops.forEach((p, i) => {
    p.y -= dt * 48; p.x += dt * 5;
    if (p.y < 0) { p.y = 26 + Math.random() * 24; p.x = (Math.random() - 0.5) * 58; p.z = (Math.random() - 0.5) * 58; }
    const j = i * 6, x = center.x + p.x, z = center.z + p.z;
    a.setXYZ(i * 2, x, p.y, z); a.setXYZ(i * 2 + 1, x - 0.22, p.y + 1.25, z + 0.08);
  });
  a.needsUpdate = true;
}

function makeSmoke() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 2, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(0.6, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const map = new THREE.CanvasTexture(c);
  for (let i = 0; i < 180; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, opacity: 0 }));
    s.visible = false; scene.add(s); smoke.push({ s, t: 0 });
  }
}
function puff(x, z, color) {
  const p = smoke[puffI = (puffI + 1) % smoke.length];
  p.t = 1; p.s.visible = true; p.s.material.color.set(color);
  p.s.position.set(x + Math.random() - 0.5, 0.5, z + Math.random() - 0.5);
}

function initAudio() {
  if (audio) { audio.ctx.resume(); return; }
  try {
    const ctx = new AudioContext();
    const engine = ctx.createOscillator(), sub = ctx.createOscillator(), harmonic = ctx.createOscillator(), turbo = ctx.createOscillator();
    const eg = ctx.createGain(), lp = ctx.createBiquadFilter(), hg = ctx.createGain(), tg = ctx.createGain(), tlp = ctx.createBiquadFilter();
    engine.type = 'sawtooth'; sub.type = 'square'; harmonic.type = 'triangle'; turbo.type = 'sine';
    lp.type = 'lowpass'; lp.frequency.value = 800; eg.gain.value = 0;
    hg.gain.value = 0.0; tlp.type = 'bandpass'; tlp.frequency.value = 2400; tlp.Q.value = 2; tg.gain.value = 0;
    engine.connect(lp); sub.connect(lp); lp.connect(eg).connect(ctx.destination);
    harmonic.connect(hg).connect(ctx.destination); turbo.connect(tlp).connect(tg).connect(ctx.destination);
    engine.start(); sub.start(); harmonic.start(); turbo.start();
    const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), ng = ctx.createGain();
    noise.buffer = buf; noise.loop = true; bp.type = 'bandpass'; bp.frequency.value = 1100; bp.Q.value = 6; ng.gain.value = 0;
    noise.connect(bp).connect(ng).connect(ctx.destination); noise.start();
    audio = { ctx, engine, sub, eg, ng, harmonic, hg, turbo, tg };
  } catch (e) {}
}
function sound(rpm, on, screech, boost = false) {
  if (!audio) return;
  if (!sel.soundOn) {
    const t = audio.ctx.currentTime;
    audio.eg.gain.setTargetAtTime(0, t, 0.04);
    audio.hg.gain.setTargetAtTime(0, t, 0.04);
    audio.tg.gain.setTargetAtTime(0, t, 0.04);
    audio.ng.gain.setTargetAtTime(0, t, 0.04);
    return;
  }
  const t = audio.ctx.currentTime, f = 50 + rpm * 160;
  audio.engine.frequency.setTargetAtTime(f, t, 0.04);
  audio.sub.frequency.setTargetAtTime(f / 2, t, 0.04);
  audio.harmonic.frequency.setTargetAtTime(f * 2.01, t, 0.05);
  audio.turbo.frequency.setTargetAtTime(650 + rpm * 1900, t, 0.03);
  audio.eg.gain.setTargetAtTime(on ? 0.05 : 0, t, 0.08);
  audio.hg.gain.setTargetAtTime(on ? 0.012 + rpm * 0.012 : 0, t, 0.08);
  audio.tg.gain.setTargetAtTime(boost && on ? 0.018 : 0, t, 0.035);
  audio.ng.gain.setTargetAtTime(screech, t, 0.08);
}

function save() {
  try { window.lib.saveUserGameState?.(sel)?.catch(() => {}); } catch (e) {}
}
function say(t) { flash = t; flashT = 1.1; }

function startRace() {
  if (!sel.owned.includes(sel.car)) return;
  initAudio(); buildWorld(); buildCars();
  const a = path[0];
  car = { x: a.x, z: a.z, a: a.a, vx: 0, vz: 0, yaw: 0, slip: 0, drifting: false, wall: 0, last: null, gear: 1, rpm: 0, roll: 0, damage: sel.damage || 0 };
  rival = { u: 14, x: path[14].x, z: path[14].z, a: path[14].a, ang: 0 };
  other.visible = sel.tandem && !sel.timeTrial;
  stats = { angle: 0, speed: 0, chain: 0, drift: 0, tandem: 0 };
  camA = a.a; cycleTime = 0; score = 0; combo = 0; mult = 1; grace = 0; flashT = 0; near2 = false; shake = 0;
  time = cfg.duration * (sel.difficulty ? 0.78 : 1); wait = 3; nitro = 100; state = 'play';
  tt = { elapsed: 0, lap: 1, prevIndex: 0, bestLap: 0, lastLap: 0, started: false };
  pose(mine, car.x, car.z, car.a, 0, 0, 0); pose(other, rival.x, rival.z, rival.a, 0, 0, 0);
  save();
}
function bank() {
  if (combo > 0) {
    const gain = Math.round(combo * mult);
    stats.chain = Math.max(stats.chain, gain);
    score += gain; say('+' + gain);
    window.lib.haptics.play('tap');
  }
  combo = 0; mult = 1;
}
function lose() {
  if (combo > 0) say('COMBO PERDU');
  combo = 0; mult = 1; shake = 0.5;
  window.lib.haptics.play('thud');
}
async function finish() {
  bank();
  state = 'end';
  if (sel.timeTrial) {
    sound(0, false, 0); window.lib.haptics.stop(); window.lib.haptics.play('success');
    if (!Array.isArray(sel.timeTrialRecords)) sel.timeTrialRecords = [];
    const previous = sel.timeTrialRecords[sel.track] || 0;
    const record = !previous || tt.elapsed < previous;
    if (record) sel.timeTrialRecords[sel.track] = tt.elapsed;
    top = []; result = { rank: 'TT', marks: [], cash: 0, unlocked: [], dailyBonus: 0, championship: null, timeTrial: { record, previous, elapsed: tt.elapsed, bestLap: tt.bestLap } };
    save(); return;
  }
  sound(0, false, 0);
  window.lib.haptics.stop();
  window.lib.haptics.play('success');
  const marks = [
    ['Angle', Math.min(100, Math.round(stats.angle / 55 * 100))],
    ['Vitesse', Math.min(100, Math.round(stats.speed * 3.6 / 120 * 100))],
    ['Fluidité', Math.min(100, Math.round(stats.drift / cfg.duration * 180))]
  ];
  if (sel.tandem) marks.push(['Proximité', Math.min(100, Math.round(stats.tandem / cfg.duration * 280))]);
  const avg = marks.reduce((a, m) => a + m[1], 0) / marks.length;
  const rank = avg > 80 ? 'S' : avg > 65 ? 'A' : avg > 48 ? 'B' : avg > 30 ? 'C' : 'D';
  const unlocked = [];
  const earned = new Set(Array.isArray(sel.achievements) ? sel.achievements : []);
  const checks = [
    ['first_race', (sel.lang === 'en' ? 'First race' : 'Première course'), (sel.races || 0) >= 0, 100],
    ['drift_30', (sel.lang === 'en' ? 'Drift specialist' : 'Spécialiste du drift'), stats.drift >= 30, 180],
    ['score_5000', (sel.lang === 'en' ? 'Score hunter' : 'Chasseur de score'), score >= 5000, 250],
    ['rank_s', (sel.lang === 'en' ? 'Perfect jury' : 'Note parfaite'), rank === 'S', 400],
    ['races_10', (sel.lang === 'en' ? 'Regular driver' : 'Pilote régulier'), (sel.races || 0) + 1 >= 10, 350],
    ['rain_master', (sel.lang === 'en' ? 'Rain master' : 'Maître de la pluie'), (sel.weather || 0) === 1 && stats.drift >= 30, 450],
    ['night_driver', (sel.lang === 'en' ? 'Night driver' : 'Pilote nocturne'), (sel.weather || 0) === 3 && score >= 2500, 350],
    ['veteran_25', (sel.lang === 'en' ? 'Drift veteran' : 'Vétéran du drift'), (sel.races || 0) + 1 >= 25, 600],
    ['track_collector', (sel.lang === 'en' ? 'Track explorer' : 'Explorateur de circuits'), (sel.best || []).filter(v => v > 0).length + ((sel.best?.[sel.track] || 0) === 0 ? 1 : 0) >= 8, 700],
    ['clean_run', (sel.lang === 'en' ? 'Clean run' : 'Course propre'), (car.damage || 0) === 0, 250]
  ];
  for (const [id, label, ok, reward] of checks) if (ok && !earned.has(id)) { earned.add(id); unlocked.push({ label, reward }); }
  sel.achievements = [...earned];
  sel.totalScore = (sel.totalScore || 0) + score;
  sel.totalDrift = (sel.totalDrift || 0) + stats.drift;
  if (rank === 'S' || (rank === 'A' && sel.bestRank !== 'S')) sel.bestRank = rank;
  const achievementCash = unlocked.reduce((sum, a) => sum + a.reward, 0);
  const todayKey = new Date().toISOString().slice(0, 10);
  if (sel.dailyDate !== todayKey) sel.dailyDone = false;
  const alreadyWonDaily = sel.dailyDate === todayKey && !!sel.dailyDone;
  const dailyBonus = score >= 2500 && !alreadyWonDaily ? 300 : 0;
  sel.dailyDate = todayKey;
  if (dailyBonus) sel.dailyDone = true;
  const cash = Math.floor(score / 12) + (sel.difficulty ? 220 : 100) + (rank === 'S' ? 180 : rank === 'A' ? 90 : 0) + achievementCash + dailyBonus;
  let championship = null;
  if (sel.championship) {
    const points = ({ S: 12, A: 9, B: 7, C: 4, D: 2 })[rank] || 0;
    sel.champRound = (sel.champRound || 0) + 1;
    sel.champPoints = (sel.champPoints || 0) + points;
    championship = { round: sel.champRound, points: sel.champPoints, gained: points, completed: sel.champRound >= 5, reward: 0 };
    if (championship.completed) {
      championship.reward = 1000 + sel.champPoints * 25;
      sel.cash += championship.reward;
      sel.champRound = 0; sel.champPoints = 0;
    }
  }
  if (championship?.completed && !earned.has('champion')) {
    earned.add('champion'); unlocked.push({ label: sel.lang === 'en' ? 'Drift champion' : 'Champion de drift', reward: 750 });
    championship.reward += 750; sel.cash += 750;
  }
  sel.achievements = [...earned];
  result = { cash, marks, rank, unlocked, dailyBonus, championship };
  sel.cash += cash;
  sel.races = (sel.races || 0) + 1;
  if (!Array.isArray(sel.best)) sel.best = [0, 0, 0, 0, 0];
  while (sel.best.length < cfg.tracks.length) sel.best.push(0);
  sel.best[sel.track] = Math.max(sel.best[sel.track] || 0, score);
  sel.level = Math.max(1, 1 + Math.floor(sel.races / 5) + Math.floor((sel.totalScore || 0) / 18000));
  save();
  top = [];
  try { top = (await window.lib.addPlayerScoreToLeaderboard(score, 4)).entries || []; } catch (e) {}
}

const inside = (p, b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
function held(id) {
  const b = buttons.find(b => b.id === id);
  return !!b && [...pointers.values()].some(p => inside(p, b));
}

function follow3d(speed, dt) {
  const v = VIEWS[sel.view] || VIEWS[0];
  camA += wrap(car.a + car.slip * 0.65 - camA) * Math.min(1, dt * 3.5);
  const back = v.back + speed * 0.07;
  shake = Math.max(0, shake - dt * 2);
  camera.position.set(car.x - Math.cos(camA) * back + (Math.random() - 0.5) * shake, v.y + (Math.random() - 0.5) * shake, car.z - Math.sin(camA) * back);
  camera.lookAt(car.x + Math.cos(camA) * (v.cockpit ? 10 : 5), v.cockpit ? 1.12 : 0.8, car.z + Math.sin(camA) * (v.cockpit ? 10 : 5));
  camera.fov = v.cockpit ? 76 : 62 + speed * 0.22; camera.updateProjectionMatrix();
  follow(car.x, car.z);
}

function update(dt) {
  if (wait > 0) {
    const before = Math.ceil(wait);
    wait -= dt;
    if (Math.ceil(wait) !== before) window.lib.haptics.play('tick');
    if (wait <= 0) say('PARTEZ !');
    sound(held('gas') || keys.ArrowUp ? 0.8 : 0.1, true, 0);
    follow3d(0, dt);
    return;
  }
  cycleTime += dt;
  let daylight = 1;
  if ((sel.weather || 0) === 4) {
    daylight = (Math.sin((cycleTime / 180) * Math.PI * 2 - Math.PI / 2) + 1) / 2;
    scene.background.copy(CYCLE_NIGHT).lerp(CYCLE_DAY, daylight);
    scene.fog.color.copy(CYCLE_FOG_NIGHT).lerp(CYCLE_FOG_DAY, daylight);
    sun.intensity = 0.35 + daylight * 1.35;
    hemi.intensity = 0.55 + daylight * 1.05;
    renderer.toneMappingExposure = 0.82 + daylight * 0.3;
  }
  const nightFactor = (sel.weather || 0) === 3 ? 1 : (sel.weather || 0) === 4 ? 1 - daylight : 0;
  for (const lamp of mine.userData.headlights || []) lamp.intensity = nightFactor * 4.2;
  const s = CARS[sel.car], up = sel.up;
  const condition = Math.max(0.55, 1 - (car.damage || 0) * 0.004);
  const acc = s.acc * cfg.power * (1 + up.moteur * 0.13) * condition, max = s.max * cfg.power * (1 + up.moteur * 0.07) * condition;
  const turn = s.turn * (1 + up.angle * 0.08), weatherGrip = (sel.weather || 0) === 1 ? 0.76 : (sel.weather || 0) === 2 ? 0.9 : 1, grip = s.grip * (1 + up.pneus * 0.08) * weatherGrip, lock = 0.75 + up.angle * 0.13;
  const steer = ((held('right') || keys.ArrowRight) ? 1 : 0) - ((held('left') || keys.ArrowLeft) ? 1 : 0);
  const gas = held('gas') || keys.ArrowUp, brake = held('brake') || keys.ArrowDown, hand = held('hand') || keys[' '], boost = held('boost') || keys.Shift;
  for (const lamp of mine.userData.brakeLights || []) lamp.material.emissiveIntensity = brake ? 3.2 : 0.35;
  for (const glow of mine.userData.brakeGlowLights || []) glow.intensity = brake ? 2.8 : 0;
  const nitroActive = boost && gas && nitro > 0;
  for (const pair of mine.userData.exhaustFlames || []) { pair.flame.visible = pair.core.visible = nitroActive; if (nitroActive) { const pulse = 0.78 + Math.random() * 0.55; pair.flame.scale.setScalar(pulse); pair.core.scale.setScalar(pulse * 0.82); } }
  let fx = Math.cos(car.a), fz = Math.sin(car.a);
  let fwd = car.vx * fx + car.vz * fz, lat = -car.vx * fz + car.vz * fx;
  let speed = Math.hypot(car.vx, car.vz);
  if (hand && speed > 8) car.drifting = true;
  if (gas && steer && speed > 22) car.drifting = true;
  const slip = Math.atan2(lat, Math.abs(fwd) + 0.001);
  if (sel.manual) {
    if (keys.e && !keys._eLatch) { car.gear = Math.min(6, car.gear + 1); keys._eLatch = true; }
    if (!keys.e) keys._eLatch = false;
    if (keys.q && !keys._qLatch) { car.gear = Math.max(1, car.gear - 1); keys._qLatch = true; }
    if (!keys.q) keys._qLatch = false;
  }
  let target = steer * turn * Math.min(1, speed / 12) * (car.drifting ? 1.3 : 1) * (fwd < -1 ? -1 : 1);
  if (speed > 6) target += slip * (Math.abs(slip) > lock ? 3.8 : 0.9);
  car.yaw += (target - car.yaw) * Math.min(1, dt * 7);
  car.a += car.yaw * dt;
  fx = Math.cos(car.a); fz = Math.sin(car.a);
  fwd = car.vx * fx + car.vz * fz; lat = -car.vx * fz + car.vz * fx;
  if (gas && fwd < max) fwd += acc * dt;
  if (boost && gas && nitro > 0) { fwd += acc * 1.45 * dt; nitro = Math.max(0, nitro - 34 * dt); }
  else nitro = Math.min(100, nitro + 7 * dt);
  if (brake) fwd = Math.max(-9, fwd - 24 * dt);
  if (gas && car.drifting) fwd += Math.abs(lat) * 0.55 * dt;
  fwd -= fwd * (hand ? 0.55 : 0.22) * dt;
  lat *= Math.exp(-(hand ? 0.8 : car.drifting ? (gas ? grip : grip * 2.2) : 8) * dt);
  car.vx = fx * fwd - fz * lat; car.vz = fz * fwd + fx * lat;
  car.x += car.vx * dt; car.z += car.vz * dt;
  car.slip = Math.atan2(lat, Math.abs(fwd) + 0.001);
  speed = Math.hypot(car.vx, car.vz);
  if (!hand && Math.abs(car.slip) < 0.12) car.drifting = false;

  let best = 1e9, near = path[0], nearIndex = 0;
  for (let pi = 0; pi < path.length; pi++) {
    const q = path[pi], d = (q.x - car.x) ** 2 + (q.z - car.z) ** 2;
    if (d < best) { best = d; near = q; nearIndex = pi; }
  }
  if (sel.timeTrial) {
    if (!tt.started) { tt.started = true; tt.prevIndex = nearIndex; }
    else {
      tt.elapsed += dt;
      if (tt.prevIndex > path.length * 0.9 && nearIndex < path.length * 0.1) {
        tt.lastLap = tt.elapsed - (tt.lap > 1 ? tt.lastSplit : 0);
        tt.lastSplit = tt.elapsed;
        if (!tt.bestLap || tt.lastLap < tt.bestLap) tt.bestLap = tt.lastLap;
        tt.lap++;
        window.lib.haptics.play('success');
        if (tt.lap > 3) { finish(); return; }
        say((sel.lang === 'en' ? 'LAP ' : 'TOUR ') + (tt.lap - 1) + '/3');
      }
      tt.prevIndex = nearIndex;
    }
  }
  const dist = Math.sqrt(best), limit = cfg.roadWidth * SC / 2 + 0.8;
  car.wall -= dt;
  if (dist > limit) {
    const nx = (car.x - near.x) / dist, nz = (car.z - near.z) / dist;
    car.x = near.x + nx * limit; car.z = near.z + nz * limit;
    const out = car.vx * nx + car.vz * nz;
    if (out > 0) { car.vx -= nx * out * 1.3; car.vz -= nz * out * 1.3; }
    if (out > 7 && car.wall <= 0) { car.vx *= 0.65; car.vz *= 0.65; car.wall = 0.7; car.damage = Math.min(100, (car.damage || 0) + Math.min(24, Math.round(out * 1.2))); sel.damage = car.damage; save(); lose(); }
  }

  near2 = false;
  if (sel.tandem && !sel.timeTrial) {
    const i = Math.floor(rival.u) % path.length, q = path[i];
    const gap = Math.hypot(rival.x - car.x, rival.z - car.z);
    const pace = gap > 35 ? 13 : gap < 8 ? 28 : 22;
    rival.u = (rival.u + pace * dt / q.len) % path.length;
    const v = offset(q, clamp(q.curve, 1) * cfg.roadWidth * SC * 0.18);
    rival.x += (v.x - rival.x) * Math.min(1, dt * 5); rival.z += (v.z - rival.z) * Math.min(1, dt * 5);
    rival.ang += (clamp(q.curve * 0.9, 0.8) - rival.ang) * Math.min(1, dt * 2.5);
    rival.a = q.a + rival.ang;
    near2 = gap < 13;
    if (gap < 3.2 && car.wall <= 0) {
      const nx = (car.x - rival.x) / (gap || 1), nz = (car.z - rival.z) / (gap || 1);
      car.vx += nx * 8; car.vz += nz * 8; car.wall = 0.7; lose();
    }
    pose(other, rival.x, rival.z, rival.a, -rival.ang, pace, dt);
    if (Math.abs(rival.ang) > 0.25) puff(rival.x - Math.cos(rival.a) * 1.6, rival.z - Math.sin(rival.a) * 1.6, '#d4d4d8');
  }

  const sliding = Math.abs(car.slip) > 0.22 && speed > 10 && car.wall <= 0;
  const rear = [-1, 1].map(k => [car.x - fx * s.len * 0.31 - fz * k * 0.95, car.z - fz * s.len * 0.31 + fx * k * 0.95]);
  if (boost && gas && nitro > 0) rear.forEach(r => puff(r[0], r[1], '#38bdf8'));
  if (sliding) {
    const deg = Math.abs(car.slip) * 57.3;
    stats.angle = Math.max(stats.angle, Math.min(deg, 80)); stats.speed = Math.max(stats.speed, speed); stats.drift += dt;
    if (near2) stats.tandem += dt;
    combo += Math.abs(car.slip) * speed * dt * 12 * (near2 ? 2 : 1) * (sel.difficulty ? 1.35 : 1);
    mult = Math.min(5, mult + dt * 0.4); grace = 0.9;
    window.lib.haptics.start({ intensity: 0.3, sharpness: 0.7 });
    rear.forEach((r, k) => { puff(r[0], r[1], SMOKES[sel.fume][1]); if (car.last) mark(car.last[k][0], car.last[k][1], r[0], r[1]); });
    car.last = rear;
  } else {
    car.last = null;
    window.lib.haptics.stop();
    grace -= dt;
    if (grace <= 0) bank();
  }
  for (const c of clips) {
    c.cool -= dt;
    if (sliding && c.cool <= 0 && Math.hypot(c.x - car.x, c.z - car.z) < 4) {
      c.cool = 5; combo += 300; say('CORDE +300'); window.lib.haptics.play('tick');
    }
    c.m.visible = c.cool <= 0;
  }
  const wheel = car.drifting ? clamp(car.slip, lock) : steer * 0.45;
  car.roll += (clamp(car.yaw * speed * 0.0016, 0.09) - car.roll) * Math.min(1, dt * 6);
  mine.userData.body.rotation.x = -car.roll;
  pose(mine, car.x, car.z, car.a, wheel, fwd, dt);
  const ratio = Math.min(0.999, speed / max), prev = car.gear;
  if (!sel.manual) car.gear = 1 + Math.floor(ratio * 5);
  const gearRatio = Math.min(1, ratio * 6 / Math.max(1, car.gear));
  car.rpm = Math.min(1, 0.2 + gearRatio * 0.68 + (gas && sliding ? 0.12 : 0));
  if (car.gear > prev) window.lib.haptics.play({ intensity: 0.4, sharpness: 0.4 });
  sound(car.rpm, true, sliding ? 0.09 : 0, boost && gas && nitro > 0);
  follow3d(speed, dt);
  flashT -= dt;
  if (!sel.practice && !sel.timeTrial) { time -= dt; if (time <= 0) finish(); }
}

function pose(obj, x, z, a, wheel, v, dt) {
  obj.position.set(x, 0, z); obj.rotation.y = -a;
  const body = obj.userData.body;
  const wheels = obj.userData.wheels || [];
  if (body) {
    body.rotation.z = clamp(wheel * 0.11, 0.14);
    const suspensionPulse = wheels.length ? Math.abs(Math.sin(wheels[0].roll.rotation.z * 1.8)) : 0;
    body.position.y = 0.035 + Math.min(0.07, Math.abs(v) * 0.0012) + suspensionPulse * 0.012;
  }
  for (const w of wheels) {
    if (w.front) w.pivot.rotation.y = -wheel;
    w.roll.rotation.z -= v * dt / 0.43;
    const travel = Math.sin(w.roll.rotation.z * 1.8 + w.phase) * Math.min(0.045, Math.abs(v) * 0.0008);
    w.pivot.position.y = w.baseY + travel;
  }
}

function formatClock(seconds) { const m = Math.floor(seconds / 60), sec = seconds % 60; return String(m).padStart(2, '0') + ':' + sec.toFixed(2).padStart(5, '0'); }
function panel(x, y, w, h, color, r = 22) {
  g.fillStyle = color; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
}
const EN = {
  'ROI DU DRIFT': 'DRIFT KING', 'Record': 'Best', 'ATELIER 🔧': 'TUNING 🔧', 'RETOUR': 'BACK', 'JOUER': 'PLAY', 'REJOUER': 'RETRY', 'GARAGE': 'GARAGE',
  'Vitesse': 'Speed', 'Puissance': 'Power', 'Braquage': 'Steering', 'Tandem ✓': 'Tandem ✓', 'PAS ASSEZ': 'NOT ENOUGH',
  'Coupé Filante': 'Comet Coupe', 'Filante S': 'Comet S', 'Taureau R': 'Bull R', 'Guêpe 86': 'Wasp 86', 'Samouraï RX': 'Samurai RX', 'Dragon GT': 'Dragon GT',
  'Port au couchant': 'Sunset Harbor', 'Col des sakuras': 'Sakura Pass', 'Néon de nuit': 'Neon Night', 'Désert rouge': 'Red Desert',
  'Jantes': 'Rims', 'Aileron': 'Spoiler', 'Déco': 'Livery', 'Kit large': 'Wide kit', 'Kit large ✓': 'Wide kit ✓', 'Fumée': 'Smoke',
  'Argent': 'Silver', 'Or': 'Gold', 'Noir': 'Black', 'Rouge': 'Red', 'Sans': 'None', 'Becquet': 'Lip', 'Bandes': 'Stripes', 'Course': 'Racing',
  'Blanche': 'White', 'Bleue': 'Blue', 'Violette': 'Purple', 'Moteur': 'Engine', 'Kit angle': 'Angle kit', 'Pneus': 'Tires',
  'Solo': 'Solo', 'Classique': 'Classic', 'Expert': 'Expert', 'MAX': 'MAX', 'RÉGLAGES': 'SETTINGS',
  'Jantes': 'Rims', 'Aileron': 'Spoiler', 'Déco': 'Livery', 'Kit large': 'Wide kit', 'Fumée': 'Smoke',
  'Difficulté': 'Difficulty', 'Record': 'Best', 'Fluidité': 'Flow', 'Vitesse': 'Speed', 'Puissance': 'Power', 'Braquage': 'Steering',
  'Série': 'Stock', 'Gros turbo': 'Big turbo', 'Swap 6 cyl.': '6-cyl swap', 'Rue': 'Street', 'Compétition': 'Competition',
  'MAIN': 'E-BRAKE', 'FREIN': 'BRAKE', 'GAZ': 'GAS', 'PARTEZ !': 'GO!', 'COMBO PERDU': 'COMBO LOST', 'CORDE +300': 'CLIP +300', 'TANDEM x2': 'TANDEM x2',
  'NOTE DES JUGES': 'JUDGES SCORE', 'Angle': 'Angle', 'Fluidité': 'Flow', 'Proximité': 'Proximity',
  'Difficulté': 'Difficulty', 'Classique': 'Classic', 'Expert': 'Expert', 'Circuit': 'Track', 'BOÎTE : AUTO': 'GEARBOX: AUTO', 'BOÎTE : MANUELLE': 'GEARBOX: MANUAL', 'MODE : CARRIÈRE': 'MODE: CAREER', 'MODE : ENTRAÎNEMENT': 'MODE: PRACTICE', 'CHAMPIONNAT : OFF': 'CHAMPIONSHIP: OFF', 'CHAMPIONNAT : ON': 'CHAMPIONSHIP: ON', 'DÉGÂTS': 'DAMAGE', 'RÉPARER ': 'REPAIR ', 'Course propre': 'Clean run', 'Champion de drift': 'Drift champion', 'MÉTÉO : SEC': 'WEATHER: CLEAR', 'MÉTÉO : PLUIE': 'WEATHER: RAIN', 'MÉTÉO : BRUME': 'WEATHER: FOG', 'MÉTÉO : NUIT': 'WEATHER: NIGHT', 'MÉTÉO : JOUR/NUIT': 'WEATHER: DAY/NIGHT',
  'ACHETER ': 'BUY ', 'Record': 'Best', 'Réglages': 'Settings', 'Durée (s)': 'Duration (s)',
  'Largeur de route': 'Road width', 'Tandem': 'Tandem', 'Solo': 'Solo', 'MAX': 'MAX',
  'Moteur : ': 'Engine: ', 'Kit angle : ': 'Angle kit: ', 'Pneus : ': 'Tires: ',
  'Port au couchant': 'Sunset Harbor', 'Col des sakuras': 'Sakura Pass', 'Néon de nuit': 'Neon Night', 'Désert rouge': 'Red Desert',
  'DÉPART': 'START', 'PARTEZ !': 'GO!', 'CORDE +300': 'CLIP +300', 'COMBO PERDU': 'COMBO LOST',
  'PARTAGER': 'SHARE GAME', 'NITRO': 'NITRO', 'Vortex GT-R': 'Vortex GT-R', 'Tempête X': 'Storm X', 'Phantom V8': 'Phantom V8', 'Éclipse Drift': 'Eclipse Drift', 'Apex RZ': 'Apex RZ', 'Kobra 4X': 'Cobra 4X', 'Raptor S': 'Raptor S', 'Col des Titans': 'Titan Pass', 'NIVEAU': 'LEVEL', 'COURSES': 'RACES'
};
function tr(t) {
  if (sel.lang !== 'en') return t;
  return String(t).split(' : ').map(p => EN[p] || p.replace(/^ACHETER /, 'BUY ')).join(': ');
}
function text(t, x, y, size, color = '#fff', align = 'center') {
  t = tr(t);
  g.font = 'italic 900 ' + size + 'px system-ui, sans-serif';
  g.textAlign = align; g.textBaseline = 'middle';
  g.lineWidth = size / 8; g.strokeStyle = 'rgba(0,0,0,.7)'; g.strokeText(t, x, y);
  g.fillStyle = color; g.fillText(t, x, y);
}
function btn(id, x, y, w, h, label, color, size = 40, action = null) {
  buttons.push({ id, x, y, w, h, action });
  panel(x, y, w, h, color);
  if (label) text(label, x + w / 2, y + h / 2, size);
}
const DARK = 'rgba(15,23,42,.78)';

function control(id, x, y, w, h, kind, label, active) {
  buttons.push({ id, x, y, w, h, action: null });
  const pressed = held(id);
  const grad = g.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, pressed ? 'rgba(249,115,22,.96)' : 'rgba(30,41,59,.92)');
  grad.addColorStop(1, pressed ? 'rgba(194,65,12,.96)' : 'rgba(2,6,23,.88)');
  panel(x, y, w, h, grad, 24);
  g.strokeStyle = pressed ? '#fed7aa' : 'rgba(226,232,240,.65)';
  g.lineWidth = 5; g.strokeRect(x + 5, y + 5, w - 10, h - 10);
  g.save(); g.translate(x + w / 2, y + h / 2);
  if (kind === 'pedal') {
    g.rotate(-0.13);
    g.fillStyle = active; g.beginPath(); g.roundRect(-w*.22, -h*.34, w*.44, h*.68, 16); g.fill();
    g.strokeStyle = '#e2e8f0'; g.lineWidth = 6;
    for (let i=-2;i<=2;i++) { g.beginPath(); g.moveTo(-w*.15, i*h*.105); g.lineTo(w*.15, i*h*.105); g.stroke(); }
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-w*.1,-h*.4); g.lineTo(w*.1,-h*.4); g.lineTo(0,-h*.53); g.closePath(); g.fill();
  } else if (kind === 'wheel') {
    g.strokeStyle = '#e2e8f0'; g.lineWidth = 10; g.beginPath(); g.arc(0,0,w*.25,0,Math.PI*2); g.stroke();
    g.beginPath(); g.moveTo(0,0); g.lineTo(0,h*.23); g.moveTo(-w*.2,-h*.08); g.lineTo(0,h*.02); g.lineTo(w*.2,-h*.08); g.stroke();
    g.fillStyle='#fff'; g.font='bold 38px system-ui'; g.textAlign='center'; g.fillText(label,0,h*.43);
  } else if (kind === 'lever') {
    g.strokeStyle='#f8fafc'; g.lineWidth=12; g.lineCap='round'; g.beginPath(); g.moveTo(0,h*.28); g.lineTo(-w*.08,-h*.2); g.stroke();
    g.fillStyle=active; g.beginPath(); g.arc(-w*.08,-h*.22,w*.14,0,Math.PI*2); g.fill();
    g.fillStyle='#fff'; g.font='bold 23px system-ui'; g.textAlign='center'; g.fillText(label,0,h*.43);
  } else if (kind === 'bolt') {
    g.fillStyle='#67e8f9'; g.beginPath(); g.moveTo(w*.06,-h*.38); g.lineTo(-w*.2,h*.03); g.lineTo(-w*.02,h*.03); g.lineTo(-w*.08,h*.38); g.lineTo(w*.22,-h*.1); g.lineTo(w*.04,-h*.1); g.closePath(); g.fill();
  }
  g.restore();
}
function drawPlay() {
  panel(24, 24, 260, 90, 'rgba(0,0,0,.58)');
  text(String(score), 154, 70, 52);
  text(sel.timeTrial ? (tt.lap > 3 ? '3/3' : tt.lap + '/3') + ' • ' + formatClock(tt.elapsed) : sel.practice ? (sel.lang === 'en' ? 'FREE' : 'LIBRE') : String(Math.max(0, Math.ceil(time))), 360, 70, sel.timeTrial ? 34 : 60, !sel.practice && !sel.timeTrial && time < 10 ? '#f87171' : '#fff');
  if ((car.damage || 0) > 0) {
    text((sel.lang === 'en' ? 'DAMAGE' : 'DÉGÂTS') + ' ' + Math.round(car.damage) + '%', 160, 145, 23, '#fca5a5');
    panel(55, 165, 210, 13, '#334155', 7); panel(55, 165, 210 * car.damage / 100, 13, '#ef4444', 7);
  }
  btn('view', 40, 850, 90, 80, '🎥', DARK, 36, () => { sel.view = (sel.view + 1) % VIEWS.length; });
  if (sel.manual) {
    btn('shiftUp', 250, 850, 92, 76, '▲', '#0f766e', 42, () => { car.gear = Math.min(6, car.gear + 1); window.lib.haptics.play('tap'); });
    btn('shiftDown', 250, 935, 92, 76, '▼', '#9f1239', 42, () => { car.gear = Math.max(1, car.gear - 1); window.lib.haptics.play('tap'); });
  }
  btn('pause', 40, 750, 90, 70, 'Ⅱ', '#334155', 42, () => { state = 'pause'; sound(0, false, 0); window.lib.haptics.stop(); });
  panel(526, 1080, 170, 170, 'rgba(0,0,0,.45)');
  const bounds = pathBounds;
  const k = 140 / (bounds?.span || 1);
  const map = q => [541 + (q.x - (bounds?.minX || 0)) * k, 1095 + (q.z - (bounds?.minZ || 0)) * k];
  g.beginPath(); path.forEach(q => g.lineTo(...map(q))); g.closePath();
  g.lineWidth = 6; g.strokeStyle = '#cbd5e1'; g.stroke();
  for (const [q, col] of [[rival, sel.tandem && '#f97316'], [car, '#22d3ee']]) if (col) {
    g.beginPath(); g.arc(...map(q), 8, 0, 7); g.fillStyle = col; g.fill();
  }
  if (wait > 0) text(String(Math.ceil(wait)), W / 2, 420, 200, '#facc15');
  if (combo > 0) {
    text(Math.round(combo) + '  x' + mult.toFixed(1), W / 2, 250, 62, '#facc15');
    text(Math.round(Math.abs(car.slip) * 57.3) + '°', W / 2, 315, 44);
    if (near2) text('TANDEM x2', W / 2, 375, 44, '#fb923c');
  }
  if (flashT > 0) text(flash, W / 2, 440, 56);
  g.lineWidth = 16; g.lineCap = 'round';
  const arc = (to, color) => { g.beginPath(); g.arc(140, 900, 90, Math.PI * 0.75, Math.PI * (0.75 + 1.5 * to)); g.strokeStyle = color; g.stroke(); };
  arc(1, 'rgba(0,0,0,.45)'); arc(car.rpm, car.rpm > 0.8 ? '#ef4444' : '#f8fafc');
  text(String(Math.round(Math.hypot(car.vx, car.vz) * 3.6)), 140, 885, 58);
  text('km/h', 140, 930, 26);
  text(String(car.gear), 140, 978, 44, '#facc15');
  text('NITRO ' + Math.round(nitro) + '%', 475, 875, 25, '#67e8f9');
  const c = id => held(id) ? 'rgba(249,115,22,.85)' : 'rgba(15,23,42,.55)';
  control('left', 560, 930, 130, 145, 'wheel', '◀', c('left'));
  control('right', 560, 1090, 130, 145, 'wheel', '▶', c('right'));
  control('hand', 410, 270, 120, 120, 'lever', 'DRIFT', c('hand'));
  control('boost', 410, 410, 120, 120, 'bolt', 'NITRO', c('boost'));
  control('brake', 560, 250, 130, 180, 'pedal', 'FREIN', '#ef4444');
  control('gas', 560, 55, 130, 180, 'pedal', 'GAZ', '#16a34a');
}

const change = f => () => { f(); buildCars(); save(); };
function header() {
  panel(24, 20, 300, 70, DARK);
  text(sel.cash + ' 🪙', 174, 56, 40, '#facc15');
}
function drawMenu() {
  header();
  text('ROI DU DRIFT', W / 2, 145, 70, '#facc15');
  text((sel.lang === 'en' ? 'LEVEL' : 'NIVEAU') + ' ' + (sel.level || 1) + '  •  ' + (sel.races || 0) + ' ' + (sel.lang === 'en' ? 'RACES' : 'COURSES'), W / 2, 205, 25, '#67e8f9');
  text((sel.lang === 'en' ? 'CAREER' : 'CARRIÈRE') + '  ' + Math.round(sel.totalScore || 0) + ' pts  •  🏆 ' + (sel.achievements || []).length, W / 2, 108, 20, '#facc15');
  if (sel.best[sel.track]) text('Record : ' + sel.best[sel.track], W / 2, 235, 28);
  if (sel.timeTrialRecords?.[sel.track]) text((sel.lang === 'en' ? 'TIME TRIAL BEST: ' : 'RECORD CHRONO : ') + formatClock(sel.timeTrialRecords[sel.track]), W / 2, 265, 22, '#67e8f9');
  const dailyDone = sel.dailyDate === new Date().toISOString().slice(0, 10) && !!sel.dailyDone;
  text((sel.lang === 'en' ? 'DAILY CHALLENGE' : 'DÉFI DU JOUR') + '  ' + (dailyDone ? (sel.lang === 'en' ? 'COMPLETED ✓' : 'TERMINÉ ✓') : (sel.lang === 'en' ? '2500 pts = +300 coins' : '2500 pts = +300 pièces')), W / 2, 300, 22, dailyDone ? '#4ade80' : '#facc15');
  btn('style', 396, 20, 300, 70, 'ATELIER 🔧', '#7c3aed', 34, () => { state = 'shop'; });
  btn('lang', 250, 250, 220, 70, sel.lang === 'en' ? 'English' : 'Français', DARK, 32, () => { sel.lang = sel.lang === 'en' ? 'fr' : 'en'; save(); });
  btn('share', 470, 250, 230, 70, 'PARTAGER', '#0e7490', 25, () => { try { window.lib.share?.({ title: 'Roi du Drift', description: sel.lang === 'en' ? 'Enter the championship and become the drift king!' : 'Entre dans le championnat et deviens le roi du drift !', text: sel.lang === 'en' ? 'Play Roi du Drift!' : 'Découvre Roi du Drift !' }); } catch (e) { say(sel.lang === 'en' ? 'SHARING UNAVAILABLE' : 'PARTAGE INDISPONIBLE'); } });
  btn('difficulty', 210, 350, 300, 76, 'Difficulté : ' + (sel.difficulty ? 'Expert' : 'Classique'), '#334155', 30, () => { sel.difficulty = sel.difficulty ? 0 : 1; save(); });
  btn('gearMode', 210, 535, 300, 68, (sel.lang === 'en' ? 'GEARBOX: ' : 'BOÎTE : ') + (sel.manual ? (sel.lang === 'en' ? 'MANUAL' : 'MANUELLE') : (sel.lang === 'en' ? 'AUTO' : 'AUTO')), '#475569', 27, () => { sel.manual = !sel.manual; save(); });
  const modeLabel = sel.timeTrial ? (sel.lang === 'en' ? 'TIME TRIAL' : 'CONTRE-LA-MONTRE') : sel.practice ? (sel.lang === 'en' ? 'PRACTICE' : 'ENTRAÎNEMENT') : (sel.lang === 'en' ? 'CAREER' : 'CARRIÈRE');
  btn('mode', 210, 620, 300, 68, (sel.lang === 'en' ? 'MODE: ' : 'MODE : ') + modeLabel, '#0369a1', 24, () => { if (!sel.practice && !sel.timeTrial) { sel.practice = true; sel.timeTrial = false; } else if (sel.practice) { sel.practice = false; sel.timeTrial = true; } else { sel.practice = false; sel.timeTrial = false; } if (sel.practice || sel.timeTrial) sel.championship = false; save(); });
  btn('championship', 210, 700, 300, 62, (sel.lang === 'en' ? 'CHAMPIONSHIP: ' : 'CHAMPIONNAT : ') + (sel.championship ? 'ON' : 'OFF'), '#7c2d12', 24, () => { sel.championship = !sel.championship; if (sel.championship) { sel.practice = false; sel.timeTrial = false; } if (!sel.championship) { sel.champRound = 0; sel.champPoints = 0; } save(); });
  btn('graphics', 530, 700, 170, 62, (sel.lang === 'en' ? 'GFX: ' : 'GFX : ') + ['ÉCO','NORMAL','ULTRA'][sel.graphics ?? 1], '#334155', 22, () => { sel.graphics = ((sel.graphics ?? 1) + 1) % 3; applyGraphics(); save(); });
  btn('soundToggle', 530, 770, 170, 54, (sel.lang === 'en' ? 'SOUND: ' : 'SON : ') + (sel.soundOn === false ? 'OFF' : 'ON'), sel.soundOn === false ? '#475569' : '#0f766e', 22, () => { sel.soundOn = sel.soundOn === false; sound(0, false, 0); save(); });
  if ((sel.damage || 0) > 0) {
    const repairCost = Math.ceil(sel.damage / 20) * 250;
    btn('repair', 210, 770, 300, 54, (sel.lang === 'en' ? 'REPAIR ' : 'RÉPARER ') + repairCost + ' 🪙', sel.cash >= repairCost ? '#b91c1c' : '#475569', 25, () => {
      if (sel.cash >= repairCost) { sel.cash -= repairCost; sel.damage = 0; save(); say(sel.lang === 'en' ? 'CAR REPAIRED' : 'VOITURE RÉPARÉE'); }
      else say(sel.lang === 'en' ? 'NOT ENOUGH COINS' : 'PAS ASSEZ DE PIÈCES');
    });
  }
  btn('weather', 210, 445, 300, 68, (sel.lang === 'en' ? 'WEATHER: ' : 'MÉTÉO : ') + (sel.lang === 'en' ? ['CLEAR','RAIN','FOG','NIGHT','DAY/NIGHT'][sel.weather || 0] : ['SEC','PLUIE','BRUME','NUIT','JOUR/NUIT'][sel.weather || 0]), '#0f766e', 27, () => { sel.weather = ((sel.weather || 0) + 1) % WEATHER.length; buildWorld(); save(); });
  const owned = sel.owned.includes(sel.car), spec = CARS[sel.car];
  btn('prev', 30, 800, 100, 100, '◀', DARK, 40, change(() => sel.car = (sel.car + CARS.length - 1) % CARS.length));
  btn('next', 590, 800, 100, 100, '▶', DARK, 40, change(() => sel.car = (sel.car + 1) % CARS.length));
  text(spec.name, W / 2, 825, 46);
  [['Vitesse', spec.max / 55], ['Puissance', spec.acc / 23], ['Braquage', spec.turn / 2.5]].forEach(([n, v], i) => {
    const y = 870 + i * 32;
    text(n, 290, y, 24, '#fff', 'right');
    panel(305, y - 8, 230, 16, 'rgba(0,0,0,.5)', 8); panel(305, y - 8, 230 * v, 16, '#22d3ee', 8);
  });
  btn('trk', 30, 980, 420, 90, THEMES[sel.track % THEMES.length].name, DARK, 32, () => { sel.track = (sel.track + 1) % cfg.tracks.length; buildWorld(); });
  btn('tan', 470, 980, 220, 90, sel.tandem ? 'Tandem ✓' : 'Solo', DARK, 32, () => { sel.tandem = !sel.tandem; });
  if (owned) btn('go', 100, 1100, 520, 140, 'JOUER', '#ea580c', 62, startRace);
  else btn('buy', 100, 1100, 520, 140, 'ACHETER ' + spec.price + ' 🪙', sel.cash >= spec.price ? '#16a34a' : '#475569', 46, change(() => {
    if (sel.cash >= spec.price) { sel.cash -= spec.price; sel.owned.push(sel.car); window.lib.haptics.play('success'); }
    else say('PAS ASSEZ');
  }));
  if (flashT > 0) text(flash, W / 2, 720, 50, '#f87171');
}

function drawShop() {
  header();
  btn('back', 456, 20, 240, 70, 'RETOUR', '#334155', 34, () => { state = 'menu'; });
  PAINTS.forEach((p, i) => {
    const x = 36 + i * 111;
    if (i === sel.color) panel(x - 6, 644, 104, 82, '#fff');
    btn('col' + i, x, 650, 92, 70, '', p, 20, change(() => sel.color = i));
  });
  const opt = (id, i, label, f) => btn(id, i % 2 ? 370 : 30, 740 + Math.floor(i / 2) * 92, 320, 80, label, DARK, 28, change(f));
  opt('rim', 0, 'Jantes : ' + RIMS[sel.rim][0], () => sel.rim = (sel.rim + 1) % RIMS.length);
  opt('wing', 1, 'Aileron : ' + WINGS[sel.wing], () => sel.wing = (sel.wing + 1) % 3);
  opt('liv', 2, 'Déco : ' + LIVERIES[sel.livery], () => sel.livery = (sel.livery + 1) % 3);
  opt('wide', 3, sel.wide ? 'Kit large ✓' : 'Kit large', () => sel.wide = !sel.wide);
  opt('fum', 4, 'Fumée : ' + SMOKES[sel.fume][0], () => sel.fume = (sel.fume + 1) % SMOKES.length);
  UPGRADES.forEach((u, i) => {
    const y = 1018 + i * 86, lv = sel.up[u.key], cost = u.price * (lv + 1), full = lv >= 3;
    panel(30, y, 420, 76, DARK);
    text(u.name + ' : ' + u.steps[lv], 50, y + 38, 28, '#fff', 'left');
    btn('up' + i, 470, y, 220, 76, full ? 'MAX' : cost + ' 🪙', !full && sel.cash >= cost ? '#16a34a' : '#475569', 30, change(() => {
      if (!full && sel.cash >= cost) { sel.cash -= cost; sel.up[u.key]++; window.lib.haptics.play('success'); }
    }));
  });
}

function showroom(dt) {
  spin += dt * 0.45;
  const a = path[0];
  other.visible = false;
  pose(mine, a.x, a.z, a.a, 0.4, 0, dt);
  const r = state === 'shop' ? 9 : 10;
  camera.position.set(a.x + Math.cos(spin) * r, 3.4, a.z + Math.sin(spin) * r);
  camera.lookAt(a.x, state === 'shop' ? -1.6 : -0.2, a.z);
  camera.fov = 55; camera.updateProjectionMatrix();
  follow(a.x, a.z);
}

function drawPause() {
  panel(0, 0, W, H, 'rgba(2,6,23,.78)', 0);
  text(sel.lang === 'en' ? 'PAUSED' : 'PAUSE', W / 2, 390, 82, '#facc15');
  text((sel.lang === 'en' ? 'SCORE' : 'SCORE') + '  ' + Math.round(score), W / 2, 485, 34);
  btn('resume', 110, 650, 500, 120, sel.lang === 'en' ? 'RESUME' : 'REPRENDRE', '#16a34a', 48, () => { state = 'play'; last = 0; });
  btn('retry', 110, 800, 500, 110, sel.lang === 'en' ? 'RESTART' : 'RECOMMENCER', '#ea580c', 42, startRace);
  btn('garage', 110, 940, 500, 100, sel.lang === 'en' ? 'GARAGE' : 'GARAGE', '#334155', 40, () => { state = 'menu'; });
}

function drawEnd() {
  panel(0, 0, W, H, 'rgba(2,6,23,.82)', 0);
  text(sel.timeTrial ? (sel.lang === 'en' ? 'TIME TRIAL' : 'CONTRE-LA-MONTRE') : (sel.lang === 'en' ? 'JUDGES SCORE' : 'NOTE DES JUGES'), W / 2, 100, 50, '#facc15');
  text(result.rank, W / 2, 230, 170, result.rank === 'S' ? '#facc15' : '#22d3ee');
  text(String(score), W / 2, 365, 80);
  result.marks.forEach(([n, v], i) => {
    const y = 450 + i * 55;
    text(n, 260, y, 30, '#fff', 'right');
    panel(280, y - 10, 300, 20, '#1f2937', 10); panel(280, y - 10, Math.max(8, 3 * v), 20, '#f97316', 10);
    text(String(v), 640, y, 30);
  });
  if (result.timeTrial) {
    text((sel.lang === 'en' ? 'TOTAL: ' : 'TOTAL : ') + formatClock(result.timeTrial.elapsed) + (result.timeTrial.record ? '  ★ RECORD' : ''), W / 2, 680, 28, '#facc15');
    text((sel.lang === 'en' ? 'BEST LAP: ' : 'MEILLEUR TOUR : ') + formatClock(result.timeTrial.bestLap), W / 2, 720, 25, '#67e8f9');
  } else text('+' + result.cash + ' 🪙', W / 2, 690, 50, '#facc15');
  if (result.dailyBonus) text((sel.lang === 'en' ? 'DAILY CHALLENGE BONUS' : 'BONUS DÉFI DU JOUR') + '  +' + result.dailyBonus + ' 🪙', W / 2, 720, 24, '#4ade80');
  if (result.timeTrial) {
    text(sel.lang === 'en' ? 'THREE LAPS COMPLETED' : 'TROIS TOURS TERMINÉS', W / 2, 765, 27, '#4ade80');
  } else if (result.unlocked?.length) {
    text(sel.lang === 'en' ? 'NEW ACHIEVEMENT!' : 'NOUVEL EXPLOIT !', W / 2, 750, 30, '#facc15');
    text(result.unlocked.slice(0, 2).map(a => a.label + ' +' + a.reward).join('  •  '), W / 2, 790, 22, '#67e8f9');
  } else {
    text((sel.lang === 'en' ? 'ACHIEVEMENTS' : 'EXPLOITS') + '  ' + (sel.achievements || []).length + '/11', W / 2, 760, 25, '#67e8f9');
  }
  top.slice(0, 2).forEach((e, i) => {
    const y = 850 + i * 58;
    panel(90, y - 24, 540, 48, '#1f2937', 12);
    text((i + 1) + '. ' + String(e.username).slice(0, 16), 112, y, 26, '#fff', 'left');
    text(String(e.score), 608, y, 26, '#facc15', 'right');
  });
  if (result.championship) {
    const c = result.championship;
    text((sel.lang === 'en' ? 'CHAMPIONSHIP' : 'CHAMPIONNAT') + ' • ' + (c.completed ? (sel.lang === 'en' ? 'FINISHED!' : 'TERMINÉ !') : (sel.lang === 'en' ? 'ROUND ' : 'MANCHE ') + c.round + '/5') + ' • +' + c.gained + ' pts', W / 2, 945, 27, '#facc15');
    if (c.completed) text((sel.lang === 'en' ? 'CHAMPION BONUS' : 'BONUS CHAMPION') + ' +' + c.reward + ' 🪙', W / 2, 975, 24, '#4ade80');
  }
  btn('again', 140, 1000, 440, 120, 'REJOUER', '#ea580c', 52, () => {
    if (sel.championship) {
      if (result.championship?.completed) { sel.champRound = 0; sel.champPoints = 0; }
      else if ((sel.champRound || 0) > 0) { sel.track = (sel.track + 1) % cfg.tracks.length; buildWorld(); }
      save();
    }
    startRace();
  });
  btn('menu', 140, 1140, 440, 100, 'GARAGE', '#334155', 44, () => { state = 'menu'; });
}

// Editeur : points du circuit deplacables au doigt.
const ED = { k: 0.28, ox: W / 2 - 110, oy: 400 };
function drawEdit() {
  g.fillStyle = '#14241a'; g.fillRect(0, 0, W, H);
  if (sel.track >= cfg.tracks.length) sel.track = 0;
  const pts = cfg.tracks[sel.track], to = p => [ED.ox + p[0] * ED.k, ED.oy + p[1] * ED.k];
  buildPath();
  g.beginPath(); path.forEach(q => g.lineTo(...to([q.x / SC, q.z / SC]))); g.closePath();
  g.lineJoin = 'round'; g.lineWidth = cfg.roadWidth * ED.k; g.strokeStyle = '#52525b'; g.stroke();
  for (const p of pts) { g.beginPath(); g.arc(...to(p), 26, 0, 7); g.fillStyle = '#fff'; g.fill(); }
  btn('swap', 160, 1100, 400, 110, 'Circuit ' + (sel.track + 1), '#2563eb', 44, () => { sel.track = (sel.track + 1) % cfg.tracks.length; });
}

function pos(e) {
  const r = hud.getBoundingClientRect();
  // Convertit les coordonnées écran en coordonnées du canvas tourné de 90°.
  return { x: (e.clientY - r.top) * W / r.height, y: (r.right - e.clientX) * H / r.width };
}
function bind() {
  if (bound) return;
  bound = true;
  hud.addEventListener('pointerdown', e => {
    const p = pos(e);
    pointers.set(e.pointerId, p);
    const b = buttons.find(b => b.action && inside(p, b));
    if (b) { buttons = []; b.action(); return; }
    if (mode === 'edit') drag = cfg.tracks[sel.track].findIndex(q => Math.hypot(ED.ox + q[0] * ED.k - p.x, ED.oy + q[1] * ED.k - p.y) < 48);
  });
  hud.addEventListener('pointermove', e => {
    if (!pointers.has(e.pointerId)) return;
    const p = pos(e);
    pointers.set(e.pointerId, p);
    if (mode === 'edit' && drag >= 0) cfg.tracks[sel.track][drag] = [Math.round((p.x - ED.ox) / ED.k), Math.round((p.y - ED.oy) / ED.k)];
  });
  const up = e => { pointers.delete(e.pointerId); drag = -1; };
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
  window.addEventListener('keydown', e => { keys[e.key] = true; });
  window.addEventListener('keyup', e => { keys[e.key] = false; });
}

function frame(ts) {
  const dt = Math.min(0.05, (ts - last) / 1000 || 0);
  last = ts;
  document.getElementById('load')?.remove();
  g.clearRect(0, 0, W, H);
  if (mode === 'edit') { buttons = []; drawEdit(); }
  else {
    if (state === 'play') update(dt);
    else if (state === 'menu' || state === 'shop') { showroom(dt); flashT -= dt; }
    for (const p of smoke) if (p.s.visible) {
      p.t -= dt * 0.85;
      p.s.scale.setScalar(1.3 + (1 - p.t) * 5.5);
      p.s.position.y += dt * 0.9;
      p.s.material.opacity = Math.max(0, p.t) * 0.5;
      p.s.visible = p.t > 0;
    }
    updateRain(dt);
    renderer.render(scene, camera);
    // Les boutons de conduite sont relus par update() avant d'etre redessines.
    buttons = [];
    if (state === 'menu') drawMenu();
    else if (state === 'shop') drawShop();
    else if (state === 'play') drawPlay();
    else if (state === 'pause') drawPause();
    else drawEnd();
  }
  raf = requestAnimationFrame(frame);
}

function run(m) {
  mode = m || window.mode;
  cfg = window.gameConfig;
  applyGraphics();
  cancelAnimationFrame(raf);
  state = 'menu';
  pointers.clear();
  sound(0, false, 0);
  window.lib.showGameParameters({
    name: 'Réglages',
    params: {
      'Durée (s)': { key: 'duration', type: 'slider', min: 30, max: 180, step: 5 },
      'Puissance': { key: 'power', type: 'slider', min: 0.7, max: 1.4, step: 0.05 },
      'Largeur de route': { key: 'roadWidth', type: 'slider', min: 140, max: 260, step: 10 }
    }
  });
  if (!smoke.length) makeSmoke();
  buildWorld(); buildCars(); bind();
  if (mode === 'play') {
    try {
      window.lib.getUserGameState?.().then(r => {
        if (r && r.state && state === 'menu') {
          sel = { ...sel, ...r.state, up: { ...sel.up, ...r.state.up } };
          applyGraphics(); buildWorld(); buildCars();
        }
      }).catch(() => {});
    } catch (e) {}
  }
  raf = requestAnimationFrame(frame);
}
window.run = run;

