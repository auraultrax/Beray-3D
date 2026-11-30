import * as THREE from 'three';

const DURATION = 30;
const host = document.getElementById('sceneHost');
const loadingLayer = document.getElementById('loadingLayer');
const errorLayer = document.getElementById('errorLayer');
const errorText = document.getElementById('errorText');
const statusText = document.getElementById('statusText');
const timeline = document.getElementById('timeline');
const playBtn = document.getElementById('playBtn');
const restartBtn = document.getElementById('restartBtn');
const recordBtn = document.getElementById('recordBtn');
const timeReadout = document.getElementById('timeReadout');
const stageTime = document.getElementById('stageTime');
const introTitle = document.getElementById('introTitle');
const subtitleKicker = document.getElementById('subtitleKicker');
const subtitleText = document.getElementById('subtitleText');
const toast = document.getElementById('toast');

let scene, camera, renderer, cameraPath, cityGroup, tower, beacon, beam, beaconLight, moon, meteor, starField;
let playing = false;
let currentTime = 0;
let lastFrame = 0;
let recorder = null;
let recordedChunks = [];
let toastTimeout = null;

const subtitles = [
  { start: 0, end: 5.5, kicker: 'YIL 2149', text: 'Dünya artık uyumuyor.' },
  { start: 5.5, end: 11.5, kicker: '00:08 — ŞEHRİN SESSİZLİĞİ', text: 'Bir gece, bütün ışıklar aynı anda söndü.' },
  { start: 11.5, end: 18, kicker: '00:14 — GÖKYÜZÜ', text: 'Karanlığın içinden tek bir sinyal yükseldi.' },
  { start: 18, end: 24.5, kicker: '00:20 — SON IŞIK', text: 'Kimse onun nereden geldiğini bilmiyordu.' },
  { start: 24.5, end: 30.1, kicker: 'BÖLÜM I — SİNYAL', text: 'Ama biri, o çağrıyı çoktan duymuştu.' }
];

function seeded(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function mat(color, roughness = 0.7, metalness = 0.15, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
}

function addMesh(parent, geometry, material, position, scale) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(position[0], position[1], position[2]);
  if (scale) mesh.scale.set(scale[0], scale[1], scale[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function makeCity() {
  const group = new THREE.Group();
  const random = seeded(2149);
  const buildingMaterials = [mat('#121b31', 0.82, 0.24), mat('#172039', 0.78, 0.28), mat('#1b203a', 0.75, 0.24), mat('#20213c', 0.8, 0.18)];
  const windowMaterials = [
    new THREE.MeshBasicMaterial({ color: '#6c86db' }),
    new THREE.MeshBasicMaterial({ color: '#9a82ef' }),
    new THREE.MeshBasicMaterial({ color: '#4aacc7' })
  ];

  for (let i = 0; i < 82; i += 1) {
    const angle = (i / 82) * Math.PI * 2 + (random() - 0.5) * 0.12;
    const radius = 15 + random() * 24;
    const height = 3 + random() * 14;
    const width = 1.1 + random() * 2.1;
    const depth = 1.2 + random() * 2.2;
    const building = new THREE.Group();
    addMesh(building, new THREE.BoxGeometry(width, height, depth), buildingMaterials[i % buildingMaterials.length], [0, height / 2, 0]);
    building.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
    building.lookAt(0, height / 2, 0);
    const rows = Math.floor(height / 1.45);
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < 2; col += 1) {
        if (random() > 0.52) continue;
        const windowMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.2 + random() * 0.18, 0.3 + random() * 0.15), windowMaterials[Math.floor(random() * windowMaterials.length)]);
        windowMesh.position.set((col - 0.5) * width * 0.42, 0.65 + row * 1.35, depth / 2 + 0.012);
        building.add(windowMesh);
      }
    }
    group.add(building);
  }

  const ground = addMesh(group, new THREE.PlaneGeometry(180, 180), mat('#090f1e', 0.94, 0.08), [0, -0.08, 0]);
  ground.rotation.x = -Math.PI / 2;
  const road = addMesh(group, new THREE.PlaneGeometry(7, 110), mat('#11182a', 0.88, 0.2), [0, 0.005, 18]);
  road.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 26; i += 1) {
    const lane = addMesh(group, new THREE.PlaneGeometry(0.045, 1.5), new THREE.MeshBasicMaterial({ color: '#6676a8', transparent: true, opacity: 0.4 }), [0, 0.018, -32 + i * 4]);
    lane.rotation.x = -Math.PI / 2;
  }
  return group;
}

function makeTower() {
  const group = new THREE.Group();
  const darkMetal = mat('#263653', 0.42, 0.72);
  const edgeMetal = mat('#617da8', 0.36, 0.78);
  const glowMaterial = new THREE.MeshStandardMaterial({ color: '#b6e9ff', emissive: '#63bfff', emissiveIntensity: 2.8, metalness: 0.25, roughness: 0.2 });
  addMesh(group, new THREE.CylinderGeometry(1.15, 2.2, 14, 10), darkMetal, [0, 7, 0]);
  addMesh(group, new THREE.CylinderGeometry(1.55, 1.55, 0.35, 12), edgeMetal, [0, 13.9, 0]);
  addMesh(group, new THREE.CylinderGeometry(1.1, 1.3, 1.1, 12), darkMetal, [0, 14.55, 0]);
  const top = addMesh(group, new THREE.SphereGeometry(0.62, 24, 18), glowMaterial, [0, 15.25, 0]);
  top.scale.set(1, 0.65, 1);

  for (let i = 0; i < 3; i += 1) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.3 + i * 0.42, 0.035, 8, 72), new THREE.MeshBasicMaterial({ color: i === 0 ? '#91eaff' : '#647ce0', transparent: true, opacity: 0.72 - i * 0.13 }));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 14.1 + i * 0.18;
    group.add(ring);
  }

  beam = addMesh(group, new THREE.ConeGeometry(5.6, 17, 40, 1, true), new THREE.MeshBasicMaterial({ color: '#8cbdff', transparent: true, opacity: 0.075, side: THREE.DoubleSide, depthWrite: false }), [0, 23.2, 0]);
  // ConeGeometry already points upward along the tower's vertical axis.
  tower = group;
  beacon = top;
  return group;
}

function makeStars() {
  const random = seeded(4921);
  const points = [];
  for (let i = 0; i < 1400; i += 1) {
    const radius = 65 + random() * 65;
    const angle = random() * Math.PI * 2;
    points.push(Math.cos(angle) * radius, 14 + random() * 65, Math.sin(angle) * radius - 18);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  starField = new THREE.Points(geometry, new THREE.PointsMaterial({ color: '#c9d8ff', size: 0.16, transparent: true, opacity: 0.82, sizeAttenuation: true }));
  return starField;
}

function makeMeteor() {
  const group = new THREE.Group();
  group.add(new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), new THREE.MeshBasicMaterial({ color: '#f4e5c7' })));
  const geometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(2.3, 1.1, 0.1), new THREE.Vector3(4.8, 2.2, 0.2)]);
  group.add(new THREE.Line(geometry, new THREE.LineBasicMaterial({ color: '#a4c8ff', transparent: true, opacity: 0.82 })));
  group.visible = false;
  meteor = group;
  return group;
}

function initScene() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color('#080d1b');
  scene.fog = new THREE.FogExp2('#080d1b', 0.009);
  camera = new THREE.PerspectiveCamera(44, 1, 0.1, 260);
  camera.position.set(27, 17, 39);

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.setAttribute('aria-label', 'Son Işık filminin 3 boyutlu sahnesi');
  host.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight('#9fbaff', '#14182b', 1.65));
  const moonLight = new THREE.DirectionalLight('#9bbcff', 2.2);
  moonLight.position.set(-18, 32, -20);
  moonLight.castShadow = true;
  moonLight.shadow.mapSize.set(1024, 1024);
  moonLight.shadow.camera.left = -35;
  moonLight.shadow.camera.right = 35;
  moonLight.shadow.camera.top = 35;
  moonLight.shadow.camera.bottom = -35;
  scene.add(moonLight);

  beaconLight = new THREE.PointLight('#5eb9ff', 72, 45, 1.8);
  beaconLight.position.set(0, 15, -2);
  scene.add(beaconLight);
  const fill = new THREE.PointLight('#7b6eff', 18, 45, 2);
  fill.position.set(15, 8, 8);
  scene.add(fill);

  cityGroup = makeCity();
  scene.add(cityGroup);
  const towerGroup = makeTower();
  towerGroup.position.set(0, 0, -2);
  scene.add(towerGroup);

  moon = addMesh(scene, new THREE.SphereGeometry(5.1, 40, 32), mat('#b9c6e2', 0.92, 0.02, { emissive: '#242f4c', emissiveIntensity: 0.3 }), [-24, 34, -62]);
  const moonHalo = new THREE.Mesh(new THREE.SphereGeometry(5.7, 32, 24), new THREE.MeshBasicMaterial({ color: '#718ce5', transparent: true, opacity: 0.08, side: THREE.BackSide }));
  moonHalo.position.copy(moon.position);
  scene.add(moonHalo);
  scene.add(makeStars());
  scene.add(makeMeteor());

  cameraPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(29, 18, 42),
    new THREE.Vector3(21, 13, 31),
    new THREE.Vector3(13, 9, 22),
    new THREE.Vector3(8, 7, 14),
    new THREE.Vector3(5, 6, 10)
  ]);
  resize();
  window.addEventListener('resize', resize);
  loadingLayer.classList.add('hidden');
  statusText.textContent = 'Sahne hazır';
  updateFilm(0);
  animate(0);
}

function resize() {
  if (!renderer || !camera) return;
  const width = Math.max(host.clientWidth, 1);
  const height = Math.max(host.clientHeight, 1);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
}

function formatTime(value) {
  const safe = Math.max(0, Math.floor(value));
  return String(Math.floor(safe / 60)).padStart(2, '0') + ':' + String(safe % 60).padStart(2, '0');
}

function updateSubtitle(time) {
  const entry = subtitles.find((item) => time >= item.start && time < item.end) || subtitles[subtitles.length - 1];
  subtitleKicker.textContent = entry.kicker;
  subtitleText.textContent = entry.text;
  introTitle.classList.toggle('is-hidden', time > 4.4 && time < 27);
}

function updateFilm(time) {
  currentTime = THREE.MathUtils.clamp(time, 0, DURATION);
  const progress = currentTime / DURATION;
  const point = cameraPath.getPointAt(progress);
  const target = new THREE.Vector3(0, 5.1 + Math.sin(progress * Math.PI) * 0.5, -2);
  camera.position.copy(point);
  camera.lookAt(target);

  if (tower) tower.rotation.y = Math.sin(currentTime * 0.18) * 0.08;
  if (beacon) {
    const pulse = 0.8 + (Math.sin(currentTime * 3.2) + 1) * 0.16;
    beacon.scale.set(1, 0.65 * pulse, 1);
  }
  if (beam) {
    beam.material.opacity = 0.045 + (Math.sin(currentTime * 1.8) + 1) * 0.025;
    beam.rotation.y = currentTime * 0.16;
  }
  if (beaconLight) beaconLight.intensity = 54 + (Math.sin(currentTime * 2.1) + 1) * 19;
  if (starField) starField.rotation.y = currentTime * 0.0017;
  if (meteor) {
    const active = currentTime >= 12.5 && currentTime <= 19.5;
    meteor.visible = active;
    if (active) {
      const meteorProgress = (currentTime - 12.5) / 7;
      meteor.position.set(13 - meteorProgress * 27, 26 - meteorProgress * 15, -17 - meteorProgress * 8);
      meteor.rotation.z = -0.45;
    }
  }

  updateSubtitle(currentTime);
  const percent = (currentTime / DURATION) * 100;
  timeline.value = String(currentTime);
  timeline.style.background = 'linear-gradient(90deg,#9a7eff 0%,#579cf1 ' + percent + '%,#2a3550 ' + percent + '%)';
  timeReadout.innerHTML = formatTime(currentTime) + ' <i>/</i> 00:30';
  stageTime.textContent = formatTime(currentTime) + ' / 00:30';
}

function setPlaying(value) {
  playing = value;
  playBtn.textContent = playing ? 'Ⅱ' : '▶';
  playBtn.setAttribute('aria-label', playing ? 'Duraklat' : 'Oynat');
  statusText.textContent = playing ? 'Film oynatılıyor' : 'Sahne hazır';
}

function animate(timestamp) {
  requestAnimationFrame(animate);
  const delta = lastFrame ? Math.min((timestamp - lastFrame) / 1000, 0.05) : 0;
  lastFrame = timestamp;
  if (playing) {
    currentTime += delta;
    if (currentTime >= DURATION) {
      currentTime = DURATION;
      setPlaying(false);
      if (recordBtn.classList.contains('recording')) stopRecording();
    }
    updateFilm(currentTime);
  }
  if (renderer && scene && camera) renderer.render(scene, camera);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove('show'), 2600);
}

function startRecording() {
  if (!renderer || !renderer.domElement.captureStream || !window.MediaRecorder) {
    showToast('Bu tarayıcıda video kaydı desteklenmiyor.');
    return;
  }
  const supported = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find((type) => MediaRecorder.isTypeSupported(type));
  if (!supported) {
    showToast('WebM video kaydı bu tarayıcıda desteklenmiyor.');
    return;
  }
  recordedChunks = [];
  const stream = renderer.domElement.captureStream(30);
  recorder = new MediaRecorder(stream, { mimeType: supported, videoBitsPerSecond: 8000000 });
  recorder.addEventListener('dataavailable', (event) => {
    if (event.data && event.data.size > 0) recordedChunks.push(event.data);
  });
  recorder.addEventListener('stop', () => {
    const blob = new Blob(recordedChunks, { type: supported });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'son-isik-beray-3d.webm';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    stream.getTracks().forEach((track) => track.stop());
    recordBtn.classList.remove('recording');
    recordBtn.innerHTML = '<span class="record-dot"></span> VİDEO KAYDET';
    recordBtn.disabled = false;
    showToast('Video kaydedildi: son-isik-beray-3d.webm');
  });
  recorder.start(250);
  recordBtn.classList.add('recording');
  recordBtn.textContent = '● KAYITTA...';
  recordBtn.disabled = true;
  currentTime = 0;
  updateFilm(0);
  setPlaying(true);
  showToast('30 saniyelik video kaydı başladı.');
}

function stopRecording() {
  if (recorder && recorder.state !== 'inactive') recorder.stop();
}

playBtn.addEventListener('click', () => {
  if (currentTime >= DURATION) updateFilm(0);
  setPlaying(!playing);
});
restartBtn.addEventListener('click', () => {
  setPlaying(false);
  updateFilm(0);
});
timeline.addEventListener('input', () => {
  setPlaying(false);
  updateFilm(Number(timeline.value));
});
recordBtn.addEventListener('click', () => {
  if (recordBtn.classList.contains('recording')) stopRecording();
  else startRecording();
});
document.getElementById('fullscreenBtn').addEventListener('click', async () => {
  const stage = document.getElementById('stage');
  try {
    if (!document.fullscreenElement) await stage.requestFullscreen();
    else await document.exitFullscreen();
  } catch {
    showToast('Tam ekran bu tarayıcıda açılamadı.');
  }
});
window.addEventListener('keydown', (event) => {
  const target = event.target;
  if (target && ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(target.tagName)) return;
  if (event.code === 'Space') {
    event.preventDefault();
    if (currentTime >= DURATION) updateFilm(0);
    setPlaying(!playing);
  }
  if (event.key.toLowerCase() === 'r') {
    setPlaying(false);
    updateFilm(0);
  }
});

try {
  initScene();
} catch (error) {
  console.error(error);
  loadingLayer.classList.add('hidden');
  errorText.textContent = 'WebGL başlatılamadı. Güncel bir tarayıcı ve WebGL desteği gerekiyor.';
  errorLayer.classList.remove('hidden');
  statusText.textContent = 'Sahne hatası';
}