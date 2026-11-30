import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const host = document.getElementById('sceneHost');
const loading = document.getElementById('loadingOverlay');
const errorOverlay = document.getElementById('errorOverlay');
const errorMessage = document.getElementById('errorMessage');
const statusText = document.getElementById('renderStatus');
const timeline = document.getElementById('timeline');
const timeReadout = document.getElementById('timeReadout');
const timeOverlay = document.getElementById('timeOverlay');
const playBtn = document.getElementById('playBtn');
const playIcon = playBtn.querySelector('.play-icon');
const recordBtn = document.getElementById('recordBtn');
const toast = document.getElementById('toast');
const DURATION = 15;

let scene, camera, renderer, controls, robot, shadowDisc, cityGroup, studioGroup, spaceGroup;
let playing = false;
let currentTime = 0;
let lastFrame = 0;
let speed = 1;
let motion = 'walk';
let characterScale = 1;
let glowEnabled = true;
let shadowEnabled = true;
let recording = false;
let recordTimeout = null;
let toastTimeout = null;
let resizeObserver;

const materials = {};

function material(color, roughness = 0.55, metalness = 0.1, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
}

function makeBox(parent, size, mat, position, name = '') {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), mat);
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (name) mesh.name = name;
  parent.add(mesh);
  return mesh;
}

function makeSphere(parent, radius, mat, position, scale = [1, 1, 1], name = '') {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 28, 20), mat);
  mesh.position.set(...position);
  mesh.scale.set(...scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (name) mesh.name = name;
  parent.add(mesh);
  return mesh;
}

function createRobot() {
  const root = new THREE.Group();
  root.name = 'Nova Bot';
  const bodyMat = material('#647fe0', 0.34, 0.35);
  const lightMat = material('#d8e8ff', 0.28, 0.18);
  const darkMat = material('#222d56', 0.35, 0.35);
  const jointMat = material('#8f9fca', 0.38, 0.25);
  const glowMat = new THREE.MeshStandardMaterial({ color: '#79ecff', emissive: '#39cfff', emissiveIntensity: 2.1, roughness: 0.2 });
  const faceMat = new THREE.MeshStandardMaterial({ color: '#172348', roughness: 0.25, metalness: 0.25 });

  const torso = new THREE.Group();
  torso.position.y = 1.45;
  root.add(torso);
  makeBox(torso, [0.78, 0.82, 0.48], bodyMat, [0, 0, 0], 'Gövde');
  makeBox(torso, [0.55, 0.18, 0.055], lightMat, [0, -0.12, 0.255]);
  makeSphere(torso, 0.105, glowMat, [0, -0.12, 0.294], [1, 1, 0.32]);
  makeBox(torso, [0.24, 0.08, 0.05], darkMat, [0, -0.48, 0.255]);
  makeSphere(torso, 0.05, glowMat, [-0.27, 0.25, 0.26], [1, 1, 0.3]);
  makeSphere(torso, 0.05, glowMat, [0.27, 0.25, 0.26], [1, 1, 0.3]);

  const neck = makeBox(torso, [0.2, 0.13, 0.2], darkMat, [0, 0.47, 0]);
  neck.castShadow = false;

  const head = new THREE.Group();
  head.position.set(0, 0.91, 0);
  torso.add(head);
  makeSphere(head, 0.53, lightMat, [0, 0, 0], [1.0, 0.86, 0.78], 'Kafa');
  makeSphere(head, 0.43, faceMat, [0, -0.005, 0.35], [1.0, 0.69, 0.28]);
  const eyeLeft = makeSphere(head, 0.075, glowMat, [-0.17, 0.025, 0.457], [0.75, 1.2, 0.45], 'Sol göz');
  const eyeRight = makeSphere(head, 0.075, glowMat, [0.17, 0.025, 0.457], [0.75, 1.2, 0.45], 'Sağ göz');
  makeBox(head, [0.12, 0.025, 0.022], lightMat, [0, -0.16, 0.445]);
  const antenna = new THREE.Group();
  antenna.position.y = 0.45;
  head.add(antenna);
  const antennaStem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.025, 0.24, 10), darkMat);
  antennaStem.position.y = 0.1;
  antenna.add(antennaStem);
  makeSphere(antenna, 0.075, glowMat, [0, 0.23, 0], [1, 1, 1]);

  const arms = [];
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.48, 0.26, 0);
    torso.add(pivot);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.38, 4, 12), bodyMat);
    upper.position.y = -0.25;
    upper.rotation.z = side * -0.08;
    upper.castShadow = true;
    pivot.add(upper);
    makeSphere(pivot, 0.14, jointMat, [0, -0.5, 0]);
    const hand = makeSphere(pivot, 0.15, lightMat, [0, -0.66, 0], [0.9, 0.75, 0.8]);
    hand.castShadow = true;
    arms.push({ pivot, side });
  }

  const legs = [];
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.22, 1.04, 0);
    root.add(pivot);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.34, 4, 12), darkMat);
    thigh.position.y = -0.25;
    thigh.castShadow = true;
    pivot.add(thigh);
    makeSphere(pivot, 0.16, jointMat, [0, -0.49, 0]);
    const foot = makeBox(pivot, [0.32, 0.17, 0.45], bodyMat, [0, -0.62, 0.09]);
    foot.position.x = side * 0.025;
    legs.push({ pivot, side });
  }

  const backpack = makeBox(torso, [0.5, 0.55, 0.22], darkMat, [0, 0.05, -0.32]);
  backpack.castShadow = true;
  makeBox(torso, [0.32, 0.08, 0.035], glowMat, [0, 0.11, -0.445]);

  root.userData = { torso, head, arms, legs, antenna, eyes: [eyeLeft, eyeRight], baseScale: 1 };
  root.scale.setScalar(characterScale);
  return root;
}

function makeCity() {
  const group = new THREE.Group();
  const buildingMats = [
    material('#182344', 0.72, 0.2), material('#20294b', 0.7, 0.18), material('#242347', 0.65, 0.2)
  ];
  const windowMat = new THREE.MeshStandardMaterial({ color: '#8f83ff', emissive: '#6556ff', emissiveIntensity: 0.9 });
  for (let i = 0; i < 25; i++) {
    const angle = (i / 25) * Math.PI * 2;
    const radius = 8 + (i % 3) * 1.1;
    const height = 2.5 + ((i * 7) % 7) * 0.63;
    const width = 0.9 + (i % 3) * 0.28;
    const depth = 0.8 + (i % 4) * 0.15;
    const building = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), buildingMats[i % buildingMats.length]);
    body.position.y = height / 2;
    body.castShadow = true;
    building.add(body);
    const bandCount = Math.max(2, Math.floor(height / 0.55));
    for (let j = 0; j < bandCount; j++) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(width * 0.66, 0.045, depth + 0.015), windowMat);
      strip.position.set(0, 0.42 + j * 0.5, depth / 2 + 0.009);
      building.add(strip);
    }
    building.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
    building.lookAt(0, 0, 0);
    group.add(building);
  }
  const ringMat = new THREE.MeshStandardMaterial({ color: '#4e55a5', emissive: '#333cba', emissiveIntensity: 0.5, metalness: 0.6, roughness: 0.3 });
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.9 + i * 0.55, 0.012, 8, 160), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.015 + i * 0.002;
    group.add(ring);
  }
  return group;
}

function makeStars() {
  const points = [];
  for (let i = 0; i < 450; i++) {
    points.push((Math.random() - 0.5) * 48, Math.random() * 20 + 2, (Math.random() - 0.5) * 48);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  const starMaterial = new THREE.PointsMaterial({ color: '#c8d5ff', size: 0.055, transparent: true, opacity: 0.8, sizeAttenuation: true });
  return new THREE.Points(geometry, starMaterial);
}

function makeEnvironment(kind) {
  const city = kind === 'city';
  const space = kind === 'space';
  scene.background = new THREE.Color(city ? '#101632' : space ? '#080b21' : '#191d2b');
  scene.fog = new THREE.Fog(city ? '#101632' : space ? '#080b21' : '#191d2b', 13, 34);
  cityGroup.visible = city;
  studioGroup.visible = kind === 'studio';
  spaceGroup.visible = space;
  shadowDisc.visible = shadowEnabled;
  const ground = scene.getObjectByName('Ground');
  ground.material.color.set(city ? '#171d39' : space ? '#111629' : '#252938');
  const grid = scene.getObjectByName('Grid');
  grid.material.opacity = city ? 0.27 : space ? 0.18 : 0.12;
  const ringLight = scene.getObjectByName('RingGlow');
  if (ringLight) ringLight.visible = glowEnabled;
  document.getElementById('environmentPreview').querySelector('.preview-caption span:first-child').textContent = city ? 'NEON CITY' : space ? 'DEEP SPACE' : 'SOFT STUDIO';
  document.getElementById('environmentPreview').querySelector('.preview-sky').style.background = city ? 'linear-gradient(150deg,#20214b,#202b4f 55%,#28304e)' : space ? 'linear-gradient(150deg,#080b26,#182653)' : 'linear-gradient(150deg,#33394b,#5a526e)';
}

function init() {
  try {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(7.5, 5.2, 10.8);
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.setAttribute('aria-label', '3 boyutlu Nova Bot animasyonu');
    host.appendChild(renderer.domElement);

    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.target.set(0, 1.45, 0);
    controls.minDistance = 4.5;
    controls.maxDistance = 22;
    controls.maxPolarAngle = Math.PI * 0.49;

    const hemi = new THREE.HemisphereLight('#a7c4ff', '#25213d', 1.7);
    scene.add(hemi);
    const key = new THREE.DirectionalLight('#fff0d8', 3.0);
    key.position.set(-5, 9, 7);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -10; key.shadow.camera.right = 10; key.shadow.camera.top = 10; key.shadow.camera.bottom = -10;
    key.shadow.bias = -0.0002;
    scene.add(key);
    const rim = new THREE.PointLight('#7674ff', 28, 18, 2);
    rim.position.set(4, 4, -4);
    scene.add(rim);
    const fill = new THREE.PointLight('#6de7ff', 14, 13, 2);
    fill.position.set(-4, 3, 4);
    scene.add(fill);

    const groundMat = material('#171d39', 0.82, 0.15);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    ground.name = 'Ground';
    scene.add(ground);
    const grid = new THREE.GridHelper(60, 60, '#625ca0', '#303a64');
    grid.position.y = 0.012;
    grid.material.transparent = true;
    grid.material.opacity = 0.27;
    grid.name = 'Grid';
    scene.add(grid);

    shadowDisc = new THREE.Mesh(new THREE.CircleGeometry(1.25, 48), new THREE.MeshBasicMaterial({ color: '#080b1b', transparent: true, opacity: 0.44, depthWrite: false }));
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.025;
    shadowDisc.scale.set(1.5, 0.7, 1);
    scene.add(shadowDisc);

    const glowRing = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.018, 8, 96), new THREE.MeshBasicMaterial({ color: '#6a73ff', transparent: true, opacity: 0.85 }));
    glowRing.rotation.x = Math.PI / 2;
    glowRing.position.y = 0.035;
    glowRing.name = 'RingGlow';
    scene.add(glowRing);

    cityGroup = makeCity();
    scene.add(cityGroup);
    studioGroup = new THREE.Group();
    const studioBack = new THREE.Mesh(new THREE.CircleGeometry(10, 64), material('#343044', 0.9, 0));
    studioBack.rotation.x = -Math.PI / 2; studioBack.position.y = -0.015; studioGroup.add(studioBack);
    const studioRing = new THREE.Mesh(new THREE.TorusGeometry(4.7, 0.025, 8, 120), new THREE.MeshBasicMaterial({ color: '#9d8bff', transparent: true, opacity: 0.35 }));
    studioRing.rotation.x = Math.PI / 2; studioRing.position.y = 0.03; studioGroup.add(studioRing);
    scene.add(studioGroup);
    spaceGroup = new THREE.Group();
    spaceGroup.add(makeStars());
    const planet = new THREE.Mesh(new THREE.SphereGeometry(1.55, 36, 28), material('#4e5fa9', 0.85, 0.08));
    planet.position.set(-7, 5.7, -11);
    spaceGroup.add(planet);
    const planetAura = new THREE.Mesh(new THREE.SphereGeometry(1.68, 36, 28), new THREE.MeshBasicMaterial({ color: '#5669ff', transparent: true, opacity: 0.12, side: THREE.BackSide }));
    planetAura.position.copy(planet.position);
    spaceGroup.add(planetAura);
    scene.add(spaceGroup);

    robot = createRobot();
    scene.add(robot);
    makeEnvironment('city');
    resize();
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    loading.classList.add('hidden');
    statusText.textContent = 'Hazır';
    animate(0);
  } catch (error) {
    console.error(error);
    loading.classList.add('hidden');
    errorMessage.textContent = 'WebGL açılamadı. Güncel bir tarayıcı kullanıp sayfayı yeniden yükle.';
    errorOverlay.classList.remove('hidden');
  }
}

function resize() {
  if (!renderer || !camera) return;
  const width = Math.max(host.clientWidth, 1);
  const height = Math.max(host.clientHeight, 1);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
}

function animate(timestamp) {
  requestAnimationFrame(animate);
  const delta = lastFrame ? Math.min((timestamp - lastFrame) / 1000, 0.05) : 0;
  lastFrame = timestamp;
  if (playing) {
    currentTime += delta * speed;
    if (currentTime >= DURATION) currentTime = currentTime % DURATION;
    updateTimelineUI();
  }
  updateCharacter(currentTime);
  if (controls) controls.update();
  if (renderer && scene && camera) renderer.render(scene, camera);
}

function updateCharacter(t) {
  if (!robot) return;
  const data = robot.userData;
  const phase = t * Math.PI * 2 * 1.15 * speed;
  let armSwing = Math.sin(phase) * 0.52;
  let legSwing = Math.sin(phase) * 0.44;
  let bob = Math.abs(Math.sin(phase * 2)) * 0.075;
  let torsoTilt = Math.sin(phase) * 0.025;
  if (motion === 'idle') {
    armSwing = Math.sin(t * 1.5) * 0.055;
    legSwing = 0;
    bob = Math.sin(t * 2.2) * 0.025;
    torsoTilt = Math.sin(t * 1.4) * 0.012;
  } else if (motion === 'dance') {
    armSwing = Math.sin(phase * 1.2) * 0.95;
    legSwing = Math.sin(phase * 1.2 + Math.PI / 2) * 0.36;
    bob = Math.abs(Math.sin(phase * 1.2)) * 0.16;
    torsoTilt = Math.sin(phase * 1.2) * 0.14;
  }
  robot.position.y = bob;
  robot.rotation.y = motion === 'dance' ? Math.sin(phase * 0.6) * 0.22 : Math.sin(phase * 0.35) * 0.07;
  data.torso.rotation.z = torsoTilt;
  data.torso.rotation.x = motion === 'dance' ? Math.sin(phase) * 0.035 : 0;
  data.head.rotation.z = Math.sin(t * 1.1) * (motion === 'idle' ? 0.025 : 0.045);
  data.antenna.rotation.z = Math.sin(t * 4) * 0.09;
  data.arms.forEach(({ pivot, side }) => {
    pivot.rotation.x = armSwing * side * -0.72;
    pivot.rotation.z = side * (motion === 'dance' ? -0.3 - Math.sin(phase) * 0.32 : -0.12);
  });
  data.legs.forEach(({ pivot, side }) => {
    pivot.rotation.x = legSwing * side;
  });
  // Gentle eye pulse, always subtle enough to keep the face readable.
  const pulse = 0.92 + Math.max(0, Math.sin(t * 4.5)) * 0.16;
  data.eyes.forEach(eye => eye.scale.y = 1.2 * pulse);
}

function updateTimelineUI() {
  timeline.value = String(currentTime);
  const progress = (currentTime / DURATION) * 100;
  timeline.style.background = `linear-gradient(90deg,#8171ff 0%,#4d91ef ${progress}%,#2a304a ${progress}%)`;
  const now = formatTime(currentTime);
  timeReadout.innerHTML = `${now} <i>/</i> 00:15`;
  timeOverlay.textContent = `${now} / 00:15`;
}

function formatTime(seconds) {
  const safe = Math.max(0, Math.floor(seconds));
  return `00:${String(safe).padStart(2, '0')}`;
}

function setPlaying(value) {
  playing = value;
  playIcon.textContent = playing ? 'Ⅱ' : '▶';
  playBtn.setAttribute('aria-label', playing ? 'Duraklat' : 'Oynat');
  statusText.textContent = playing ? 'Oynatılıyor' : 'Hazır';
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove('show'), 2800);
}

function resetCamera() {
  camera.position.set(7.5, 5.2, 10.8);
  controls.target.set(0, 1.45, 0);
  controls.update();
}

playBtn.addEventListener('click', () => setPlaying(!playing));
document.getElementById('restartBtn').addEventListener('click', () => {
  currentTime = 0;
  updateTimelineUI();
  setPlaying(false);
});
timeline.addEventListener('input', () => {
  currentTime = Number(timeline.value);
  updateTimelineUI();
});
document.getElementById('resetCameraBtn').addEventListener('click', resetCamera);
document.getElementById('fullscreenBtn').addEventListener('click', async () => {
  const target = document.getElementById('stageWrap');
  try {
    if (!document.fullscreenElement) await target.requestFullscreen();
    else await document.exitFullscreen();
  } catch { showToast('Tam ekran bu tarayıcıda kullanılamıyor.'); }
});

document.getElementById('environment').addEventListener('change', event => {
  makeEnvironment(event.target.value);
  showToast('Sahne ortamı değiştirildi.');
});
document.getElementById('motion').addEventListener('change', event => {
  motion = event.target.value;
  showToast('Animasyon güncellendi.');
});
document.getElementById('characterScale').addEventListener('input', event => {
  characterScale = Number(event.target.value);
  if (robot) robot.scale.setScalar(characterScale);
  document.getElementById('scaleOutput').textContent = `${characterScale.toFixed(1)}×`;
});
document.getElementById('speed').addEventListener('input', event => {
  speed = Number(event.target.value);
  document.getElementById('speedOutput').textContent = `${speed.toFixed(1)}×`;
});
document.getElementById('glowToggle').addEventListener('change', event => {
  glowEnabled = event.target.checked;
  const ring = scene?.getObjectByName('RingGlow');
  if (ring) ring.visible = glowEnabled;
});
document.getElementById('shadowToggle').addEventListener('change', event => {
  shadowEnabled = event.target.checked;
  if (shadowDisc) shadowDisc.visible = shadowEnabled;
  if (renderer) renderer.shadowMap.enabled = shadowEnabled;
});

document.getElementById('helpBtn').addEventListener('click', () => document.getElementById('helpModal').classList.remove('hidden'));
document.getElementById('closeHelp').addEventListener('click', () => document.getElementById('helpModal').classList.add('hidden'));
document.getElementById('helpModal').addEventListener('click', event => {
  if (event.target.id === 'helpModal') event.currentTarget.classList.add('hidden');
});

async function startRecording() {
  if (!renderer || !renderer.domElement.captureStream || !window.MediaRecorder) {
    showToast('Bu tarayıcı video kaydını desteklemiyor. Chrome veya Edge deneyebilirsin.');
    return;
  }
  if (recording) return;
  const stream = renderer.domElement.captureStream(30);
  const candidates = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  const mimeType = candidates.find(type => MediaRecorder.isTypeSupported(type)) || '';
  let recorder;
  try {
    recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
  } catch (error) {
    console.error(error);
    stream.getTracks().forEach(track => track.stop());
    showToast('Video kaydı başlatılamadı.');
    return;
  }
  const chunks = [];
  const previousTime = currentTime;
  const wasPlaying = playing;
  recording = true;
  recordBtn.disabled = true;
  recordBtn.innerHTML = '<span class="record-dot"></span> Kaydediliyor…';
  setPlaying(true);
  currentTime = 0;
  updateTimelineUI();
  recorder.addEventListener('dataavailable', event => { if (event.data.size) chunks.push(event.data); });
  recorder.addEventListener('stop', () => {
    clearTimeout(recordTimeout);
    const blob = new Blob(chunks, { type: mimeType || 'video/webm' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'forever-studio-animasyon.webm';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    stream.getTracks().forEach(track => track.stop());
    recording = false;
    recordBtn.disabled = false;
    recordBtn.innerHTML = '<span class="record-dot"></span> Video Kaydet';
    currentTime = previousTime;
    setPlaying(wasPlaying);
    updateTimelineUI();
    showToast('Video hazır! İndirilenler klasörünü kontrol et.');
  }, { once: true });
  recorder.start();
  recordTimeout = setTimeout(() => {
    if (recorder.state === 'recording') recorder.stop();
  }, DURATION * 1000);
}
recordBtn.addEventListener('click', startRecording);

window.addEventListener('beforeunload', () => {
  if (resizeObserver) resizeObserver.disconnect();
  if (recordTimeout) clearTimeout(recordTimeout);
});

updateTimelineUI();
init();
