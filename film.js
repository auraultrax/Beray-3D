import * as THREE from 'three';

const FILM_DURATION = 360;
const SCENE_LENGTH = 60;
const host = document.getElementById('sceneHost');
const loadingLayer = document.getElementById('loadingLayer');
const errorLayer = document.getElementById('errorLayer');
const errorText = document.getElementById('errorText');
const statusText = document.getElementById('statusText');
const timeline = document.getElementById('timeline');
const timelineLabel = document.getElementById('timelineLabel');
const playBtn = document.getElementById('playBtn');
const restartBtn = document.getElementById('restartBtn');
const recordBtn = document.getElementById('recordBtn');
const timeReadout = document.getElementById('timeReadout');
const stageTime = document.getElementById('stageTime');
const introTitle = document.getElementById('introTitle');
const endTitle = document.getElementById('endTitle');
const subtitleKicker = document.getElementById('subtitleKicker');
const subtitleText = document.getElementById('subtitleText');
const sceneNumber = document.getElementById('sceneNumber');
const sceneName = document.getElementById('sceneName');
const toast = document.getElementById('toast');
const voiceFile = document.getElementById('voiceFile');
const voiceName = document.getElementById('voiceName');
const voiceVolume = document.getElementById('voiceVolume');
const audioStatus = document.getElementById('audioStatus');
const audioInfo = document.getElementById('audioInfo');
const removeAudio = document.getElementById('removeAudio');

const SCENES = [
  { name: 'ŞEHRİN UYANIŞI', title: 'Şehrin Uyanışı', start: 0, camera: [[45,24,62],[33,18,48],[18,10,27],[5,4.5,18]], target: [[0,6,-4],[0,6,-4],[0,4,3],[0,1.25,8]] },
  { name: 'KARARTMA', title: 'Karartma', start: 60, camera: [[8,6,18],[2,5,14],[-5,7,15],[-15,17,25]], target: [[0,1.4,8],[0,1.5,7],[0,9,-4],[0,10,-6]] },
  { name: 'GÖKYÜZÜNDEKİ SİNYAL', title: 'Gökyüzündeki Sinyal', start: 120, camera: [[10,20,18],[5,29,2],[-8,37,-18],[-20,31,-33]], target: [[0,19,-25],[0,24,-32],[-4,27,-38],[-8,26,-42]] },
  { name: 'KULE', title: 'Kule', start: 180, camera: [[15,12,24],[10,9,15],[6,8,7],[2,10,1]], target: [[0,8,-5],[0,9,-5],[0,11,-5],[0,13,-5]] },
  { name: 'MİSAFİR', title: 'Misafir', start: 240, camera: [[8,19,5],[1,18,4],[-7,16,-1],[-2,21,-12]], target: [[0,17,-12],[0,17,-15],[0,18,-16],[0,19,-17]] },
  { name: 'BİR ÇAĞRI', title: 'Bir Çağrı', start: 300, camera: [[-4,20,-12],[-15,27,-25],[-27,33,-39],[-35,27,-48]], target: [[-10,23,-40],[-12,25,-46],[-15,24,-52],[-17,22,-56]] }
];

const CAPTIONS = [
  [0,'ECE','Bu şehrin gecesi hiç bitmiyor.'],
  [17,'ARAS','Işıklar hiç sönmez. Kayıtlarda bile yok.'],
  [39,'ECE','Aras... kuleye bak!'],
  [60,'ŞEHİR ANONSU','Merkezi enerji ağıyla bağlantı kesildi. Lütfen sakin kalın.'],
  [78,'ARAS','Bu sıradan bir kesinti değil. Birisi sistemi kapattı.'],
  [104,'ECE','O kule hâlâ çalışıyor. Oraya gitmeliyiz.'],
  [120,'ECE','Gökyüzünde bir şey var...'],
  [143,'ARAS','Bu sinyal eski arşivdeki işaretle aynı.'],
  [166,'ECE','Yani bizi mi çağırıyor?'],
  [180,'ARAS','Kulenin tasarımı şehirden daha eski.'],
  [202,'ECE','Bu sembolü daha önce gördüm.'],
  [224,'ARAS','Sinyal bir cevap bekliyor.'],
  [240,'ECE','Şuna bak! Bulutların arasında!'],
  [258,'ARAS','Yaklaşıyor. Sakın gözünü ayırma.'],
  [282,'ECE','Bizi bulmuşlar...'],
  [300,'ARAS','Kule yeniden sinyal gönderiyor.'],
  [324,'ECE','Bir cevap daha geldi. Yalnız değiliz.'],
  [347,'ANLATICI','İnsanlık, ilk kez kendisine cevap veren bir gökyüzü gördü.']
];

let scene, camera, renderer, cityGroup, towerGroup, towerBeacon, beam, beamMaterial;
let heroCharacters = [];
let pedestrians = [];

let shipGroup, signalRing, distantSignal, starField, moon;
let cameraPaths = [];
let targetPaths = [];
let windowLights = [];
let neonLights = [];
let playing = false;
let currentTime = 0;
let lastFrame = 0;
let recorder = null;
let recordingStream = null;
let recordedChunks = [];
let voiceObjectUrl = null;
let toastTimer = null;
let currentSceneIndex = -1;
const narration = new Audio();
narration.preload = 'auto';

function seeded(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function material(color, roughness = 0.72, metalness = 0.18, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
}

function mesh(parent, geometry, mat, position, scale) {
  const object = new THREE.Mesh(geometry, mat);
  object.position.set(position[0], position[1], position[2]);
  if (scale) object.scale.set(scale[0], scale[1], scale[2]);
  object.castShadow = true;
  object.receiveShadow = true;
  parent.add(object);
  return object;
}


function makeHuman(name, palette, scale = 1) {
  const root = new THREE.Group();
  root.name = name;
  const jacket = material(palette.jacket,0.78,0.08);
  const trousers = material(palette.trousers,0.82,0.06);
  const skin = material(palette.skin,0.88,0.02);
  const hair = material(palette.hair,0.9,0.01);
  const shoes = material('#182338',0.78,0.12);
  const torso = mesh(root,new THREE.CapsuleGeometry(0.28,0.48,4,10),jacket,[0,1.18,0]);
  mesh(root,new THREE.SphereGeometry(0.19,18,14),skin,[0,1.91,0],[0.88,1.03,0.88]);
  mesh(root,new THREE.SphereGeometry(0.195,18,12),hair,[0,2.02,-0.035],[1.02,0.72,1.02]);
  const eyeMaterial = material('#20283a',0.42,0.05);
  mesh(root,new THREE.SphereGeometry(0.027,12,10),eyeMaterial,[-0.072,1.94,0.17],[1,0.9,0.45]);
  mesh(root,new THREE.SphereGeometry(0.027,12,10),eyeMaterial,[0.072,1.94,0.17],[1,0.9,0.45]);
  mesh(root,new THREE.SphereGeometry(0.028,10,8),skin,[0,1.9,0.184],[0.8,1.1,0.65]);
  mesh(root,new THREE.BoxGeometry(0.075,0.014,0.018),material('#704c50',0.85,0),[0,1.83,0.176]);
  mesh(root,new THREE.BoxGeometry(0.11,0.045,0.035),hair,[-0.085,1.94,0.17]);
  mesh(root,new THREE.BoxGeometry(0.11,0.045,0.035),hair,[0.085,1.94,0.17]);
  mesh(root,new THREE.CylinderGeometry(0.055,0.07,0.14,10),skin,[0,1.66,0]);
  const leftLeg = new THREE.Group();
  const rightLeg = new THREE.Group();
  leftLeg.position.set(-0.14,0.87,0);
  rightLeg.position.set(0.14,0.87,0);
  root.add(leftLeg,rightLeg);
  for (const leg of [leftLeg,rightLeg]) {
    mesh(leg,new THREE.CapsuleGeometry(0.115,0.42,3,8),trousers,[0,-0.32,0]);
    mesh(leg,new THREE.BoxGeometry(0.22,0.12,0.36),shoes,[0,-0.66,0.075]);
  }
  const leftArm = new THREE.Group();
  const rightArm = new THREE.Group();
  leftArm.position.set(-0.34,1.45,0);
  rightArm.position.set(0.34,1.45,0);
  root.add(leftArm,rightArm);
  for (const arm of [leftArm,rightArm]) {
    mesh(arm,new THREE.CapsuleGeometry(0.09,0.42,3,8),jacket,[0,-0.25,0]);
    mesh(arm,new THREE.SphereGeometry(0.09,12,10),skin,[0,-0.51,0.01]);
  }
  if (name === 'ARAS KAYA') {
    mesh(root,new THREE.BoxGeometry(0.38,0.42,0.15),material('#344b67',0.7,0.12),[0,1.18,-0.27]);
    mesh(root,new THREE.BoxGeometry(0.26,0.06,0.035),material('#8ad8e8',0.4,0.3),[0,1.2,-0.36]);
  }
  root.scale.setScalar(scale);
  root.userData = {name,torso,leftLeg,rightLeg,leftArm,rightArm,head:root.children[1],phase:Math.random()*Math.PI*2,baseY:0};
  return root;
}

function makeCharacters() {
  const ece = makeHuman('ECE DEMİR',{jacket:'#7565bd',trousers:'#29364d',skin:'#d9a98d',hair:'#30243b'},1.02);
  const aras = makeHuman('ARAS KAYA',{jacket:'#347e8d',trousers:'#26384c',skin:'#bd8b70',hair:'#292d39'},1.08);
  ece.position.set(-1.8,0,11.5);
  aras.position.set(2.2,0,14);
  scene.add(ece,aras);
  heroCharacters = [
    {root:ece,start:new THREE.Vector3(-1.8,0,11.5),end:new THREE.Vector3(-1.1,0,4.2),walkStart:0,walkEnd:47,speed:2.25,phase:0,kind:'ece'},
    {root:aras,start:new THREE.Vector3(2.2,0,14),end:new THREE.Vector3(1.4,0,6.2),walkStart:7,walkEnd:53,speed:2.05,phase:1.4,kind:'aras'}
  ];

  const crowdColors = [
    {jacket:'#bd805c',trousers:'#33465c',skin:'#d3a080',hair:'#3a2c2b'},
    {jacket:'#526e99',trousers:'#29364d',skin:'#e0b99b',hair:'#574334'},
    {jacket:'#7c8d68',trousers:'#3d4656',skin:'#bd8b70',hair:'#292d39'},
    {jacket:'#9b6d91',trousers:'#313b51',skin:'#d9a98d',hair:'#30243b'}
  ];
  const random = seeded(8877);
  for (let i = 0; i < 12; i += 1) {
    const side = i % 2 === 0 ? -1 : 1;
    const z = -8 + Math.floor(i / 2) * 7.2;
    const x = side * (4.2 + random() * 1.3);
    const person = makeHuman('ŞEHİR SAKİNİ '+String(i+1).padStart(2,'0'),crowdColors[i % crowdColors.length],0.58 + random()*0.12);
    person.position.set(x,0,z);
    scene.add(person);
    pedestrians.push({
      root:person,
      start:new THREE.Vector3(x,0,z + (side > 0 ? -4 : 4)),
      end:new THREE.Vector3(x + side * 0.4,0,z + (side > 0 ? 5 : -5)),
      walkStart:random()*12,
      walkEnd:55 + random()*7,
      speed:1.7 + random()*0.8,
      phase:random()*Math.PI*2,
      kind:'crowd'
    });
  }
}

function animateHuman(actor,time) {
  const root = actor.root;
  const duration = Math.max(0.01,actor.walkEnd - actor.walkStart);
  const progress = THREE.MathUtils.clamp((time - actor.walkStart)/duration,0,1);
  const walking = time >= actor.walkStart && time < actor.walkEnd;
  const eased = progress*progress*(3-2*progress);
  root.position.lerpVectors(actor.start,actor.end,eased);
  const phase = time*actor.speed + actor.phase;
  const stride = walking ? 0.58 : 0.025;
  const step = Math.sin(phase)*stride;
  root.userData.leftLeg.rotation.x = step;
  root.userData.rightLeg.rotation.x = -step;
  root.userData.leftArm.rotation.x = -step*0.8;
  root.userData.rightArm.rotation.x = step*0.8;
  root.userData.torso.rotation.z = walking ? Math.sin(phase*0.5)*0.025 : Math.sin(time*1.1+actor.phase)*0.012;
  root.userData.head.rotation.x = time > 122 ? -0.22 : 0;
  if (actor.kind === 'ece' && time > 43 && time < 72) {
    root.userData.rightArm.rotation.x = -0.95;
    root.userData.rightArm.rotation.z = -0.2;
  }
  if (actor.kind === 'aras' && time > 60 && time < 103) {
    root.userData.leftArm.rotation.x = -0.75;
    root.userData.head.rotation.z = Math.sin(time*1.5)*0.08;
  }
  if (time >= 240) {
    root.userData.head.rotation.x = -0.38;
    root.rotation.y = actor.kind === 'ece' ? -0.22 : 0.18;
  } else if (time >= 60) {
    root.rotation.y = actor.kind === 'ece' ? -0.12 : 0.14;
  }
}

function makeCity() {
  const group = new THREE.Group();
  const random = seeded(2149);
  const buildingMats = [
    material('#121b31',0.82,0.24), material('#172039',0.78,0.28),
    material('#1b203a',0.75,0.24), material('#20213c',0.8,0.18)
  ];

  for (let i = 0; i < 104; i += 1) {
    const angle = (i / 104) * Math.PI * 2 + (random() - 0.5) * 0.1;
    const radius = 17 + random() * 35;
    const height = 4 + random() * 19;
    const width = 1.1 + random() * 2.3;
    const depth = 1.3 + random() * 2.5;
    const building = new THREE.Group();
    mesh(building,new THREE.BoxGeometry(width,height,depth),buildingMats[i % buildingMats.length],[0,height / 2,0]);
    building.position.set(Math.cos(angle) * radius,0,Math.sin(angle) * radius);
    building.lookAt(0,height / 2,0);

    const rows = Math.floor(height / 1.5);
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < 2; col += 1) {
        if (random() > 0.63) continue;
        const glow = new THREE.MeshBasicMaterial({
          color: random() > 0.7 ? '#80bdf5' : '#d7bd83',
          transparent: true,
          opacity: 0.75
        });
        const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.2 + random() * 0.18,0.28 + random() * 0.18),glow);
        pane.position.set((col - 0.5) * width * 0.42,0.72 + row * 1.4,depth / 2 + 0.014);
        building.add(pane);
        windowLights.push(glow);
      }
    }
    group.add(building);
  }

  const ground = mesh(group,new THREE.PlaneGeometry(240,240),material('#080e1c',0.95,0.08),[0,-0.09,0]);
  ground.rotation.x = -Math.PI / 2;
  const road = mesh(group,new THREE.PlaneGeometry(8,130),material('#11182b',0.88,0.2),[0,0.006,16]);
  road.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 32; i += 1) {
    const stripe = mesh(group,new THREE.PlaneGeometry(0.05,1.8),new THREE.MeshBasicMaterial({color:'#6176a9',transparent:true,opacity:0.34}),[0,0.018,-44 + i * 4]);
    stripe.rotation.x = -Math.PI / 2;
  }
  return group;
}

function makeTower() {
  const group = new THREE.Group();
  const dark = material('#263653',0.42,0.72);
  const edge = material('#617da8',0.36,0.78);
  const glow = new THREE.MeshStandardMaterial({color:'#b6e9ff',emissive:'#63bfff',emissiveIntensity:2.8,metalness:0.25,roughness:0.2});
  mesh(group,new THREE.CylinderGeometry(1.15,2.2,14,12),dark,[0,7,0]);
  mesh(group,new THREE.CylinderGeometry(1.55,1.55,0.35,16),edge,[0,13.9,0]);
  mesh(group,new THREE.CylinderGeometry(1.1,1.3,1.1,16),dark,[0,14.55,0]);
  towerBeacon = mesh(group,new THREE.SphereGeometry(0.65,24,18),glow,[0,15.25,0],[1,0.7,1]);

  for (let i = 0; i < 4; i += 1) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.3 + i * 0.42,0.035,8,80),new THREE.MeshBasicMaterial({color:i === 0 ? '#91eaff' : '#647ce0',transparent:true,opacity:0.68 - i * 0.1}));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 14.05 + i * 0.18;
    group.add(ring);
  }

  beamMaterial = new THREE.MeshBasicMaterial({color:'#8cbdff',transparent:true,opacity:0.06,side:THREE.DoubleSide,depthWrite:false});
  beam = mesh(group,new THREE.ConeGeometry(5.8,19,40,1,true),beamMaterial,[0,23.3,0]);
  beam.visible = false;
  towerGroup = group;
  return group;
}

function makeStars() {
  const random = seeded(4921);
  const positions = [];
  for (let i = 0; i < 1800; i += 1) {
    const radius = 75 + random() * 100;
    const angle = random() * Math.PI * 2;
    positions.push(Math.cos(angle) * radius,18 + random() * 80,Math.sin(angle) * radius - 24);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  starField = new THREE.Points(geometry,new THREE.PointsMaterial({color:'#d2dcff',size:0.15,transparent:true,opacity:0.82,sizeAttenuation:true}));
  return starField;
}

function makeShip() {
  const group = new THREE.Group();
  const hull = material('#aebbd3',0.34,0.82);
  const dark = material('#263650',0.34,0.72);
  const glass = new THREE.MeshStandardMaterial({color:'#8beaff',emissive:'#35c8ff',emissiveIntensity:2.2,metalness:0.3,roughness:0.18});
  mesh(group,new THREE.SphereGeometry(2.5,32,20),hull,[0,0,0],[1.8,0.34,1]);
  mesh(group,new THREE.CylinderGeometry(0.85,1.2,0.55,32),dark,[0,0.5,0]);
  mesh(group,new THREE.SphereGeometry(1.05,24,18),glass,[0,0.72,0],[1,0.55,1]);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(3.1,0.09,10,64),new THREE.MeshBasicMaterial({color:'#8ceaff',transparent:true,opacity:0.85}));
  rim.rotation.x = Math.PI / 2;
  group.add(rim);
  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2;
    mesh(group,new THREE.SphereGeometry(0.12,12,10),new THREE.MeshBasicMaterial({color:'#8feaff'}),[Math.cos(angle) * 2.35,-0.1,Math.sin(angle) * 1.2]);
  }
  group.visible = false;
  shipGroup = group;
  return group;
}

function makeSignalRing() {
  const group = new THREE.Group();
  group.add(new THREE.Mesh(new THREE.TorusGeometry(6.5,0.16,12,100),new THREE.MeshBasicMaterial({color:'#9e8cff',transparent:true,opacity:0.8})));
  group.add(new THREE.Mesh(new THREE.TorusGeometry(4.9,0.045,10,100),new THREE.MeshBasicMaterial({color:'#72dfff',transparent:true,opacity:0.85})));
  group.add(new THREE.Mesh(new THREE.SphereGeometry(1.05,24,18),new THREE.MeshStandardMaterial({color:'#d9eaff',emissive:'#647bff',emissiveIntensity:2.6,roughness:0.18})));
  group.position.set(-18,24,-58);
  group.rotation.y = -0.24;
  group.visible = false;
  signalRing = group;
  return group;
}

function makeDistantSignal() {
  const group = new THREE.Group();
  group.add(new THREE.Mesh(new THREE.SphereGeometry(0.7,18,14),new THREE.MeshBasicMaterial({color:'#d8f8ff'})));
  group.add(new THREE.Mesh(new THREE.SphereGeometry(1.8,20,16),new THREE.MeshBasicMaterial({color:'#78bfff',transparent:true,opacity:0.16,side:THREE.BackSide})));
  group.position.set(-42,36,-92);
  group.visible = false;
  distantSignal = group;
  return group;
}

function buildCameraPaths() {
  cameraPaths = SCENES.map((entry) => new THREE.CatmullRomCurve3(entry.camera.map((point) => new THREE.Vector3(...point))));
  targetPaths = SCENES.map((entry) => new THREE.CatmullRomCurve3(entry.target.map((point) => new THREE.Vector3(...point))));
}

function initScene() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color('#101a2d');
  scene.fog = new THREE.FogExp2('#101a2d',0.0058);
  camera = new THREE.PerspectiveCamera(43,1,0.1,360);
  camera.position.set(45,24,62);

  renderer = new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,1.6));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.setAttribute('aria-label','Son Işık 3D film görüntüsü');
  host.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight('#9fbaff','#14182b',1.6));
  const moonLight = new THREE.DirectionalLight('#9bbcff',2.1);
  moonLight.position.set(-18,32,-20);
  moonLight.castShadow = true;
  moonLight.shadow.mapSize.set(1024,1024);
  moonLight.shadow.camera.left = -38;
  moonLight.shadow.camera.right = 38;
  moonLight.shadow.camera.top = 38;
  moonLight.shadow.camera.bottom = -38;
  scene.add(moonLight);

  const towerLight = new THREE.PointLight('#5eb9ff',58,54,1.8);
  towerLight.position.set(0,15,-5);
  neonLights.push(towerLight);
  scene.add(towerLight);

  cityGroup = makeCity();
  scene.add(cityGroup);
  const tower = makeTower();
  tower.position.set(0,0,-5);
  scene.add(tower);

  moon = mesh(scene,new THREE.SphereGeometry(5.1,40,32),material('#b9c6e2',0.92,0.02,{emissive:'#242f4c',emissiveIntensity:0.3}),[-24,34,-62]);
  scene.add(makeStars());
  scene.add(makeShip());
  scene.add(makeSignalRing());
  scene.add(makeDistantSignal());
  makeCharacters();
  buildCameraPaths();

  resize();
  window.addEventListener('resize',resize);
  loadingLayer.classList.add('hidden');
  statusText.textContent = '6 sahne hazır';
  updateFilm(0);
  animate(0);
}

function resize() {
  if (!renderer || !camera) return;
  const width = Math.max(host.clientWidth,1);
  const height = Math.max(host.clientHeight,1);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width,height,false);
}

function formatTime(seconds) {
  const safe = Math.max(0,Math.floor(seconds));
  return String(Math.floor(safe / 60)).padStart(2,'0') + ':' + String(safe % 60).padStart(2,'0');
}

function sceneIndexAt(time) {
  return Math.min(SCENES.length - 1,Math.floor(Math.min(time,FILM_DURATION - 0.001) / SCENE_LENGTH));
}

function updateSceneSelection(index) {
  if (index === currentSceneIndex) return;
  currentSceneIndex = index;
  const entry = SCENES[index];
  sceneNumber.textContent = 'SAHNE ' + String(index + 1).padStart(2,'0');
  sceneName.textContent = entry.name;
  timelineLabel.textContent = 'SAHNE ' + String(index + 1).padStart(2,'0') + ' — ' + entry.name;
  document.querySelectorAll('.chapter,.scene-item').forEach((button) => {
    button.classList.toggle('active',Number(button.dataset.start) === entry.start);
  });
}

function updateCaptions(time) {
  let active = CAPTIONS[0];
  for (const cue of CAPTIONS) {
    if (time >= cue[0]) active = cue;
    else break;
  }
  subtitleKicker.textContent = active[1];
  subtitleText.textContent = active[2];
  introTitle.classList.toggle('is-hidden',time > 8);
  endTitle.classList.toggle('is-hidden',time < 352);
}

function updateFilm(time) {
  currentTime = THREE.MathUtils.clamp(time,0,FILM_DURATION);
  const index = sceneIndexAt(currentTime);
  const local = THREE.MathUtils.clamp((currentTime - SCENES[index].start) / SCENE_LENGTH,0,1);
  const eased = local * local * (3 - 2 * local);
  const cameraPoint = cameraPaths[index].getPointAt(eased);
  const targetPoint = targetPaths[index].getPointAt(eased);
  camera.position.copy(cameraPoint);
  camera.lookAt(targetPoint);

  const blackout = THREE.MathUtils.clamp((currentTime - 68) / 18,0,1);
  const finalCityReturn = currentTime >= 300 ? THREE.MathUtils.clamp((currentTime - 326) / 18,0,0.5) : 0;
  const windowOpacity = currentTime < 68 ? 0.76 : currentTime < 92 ? 0.76 * (1 - blackout) : 0.04 + finalCityReturn * 0.8;
  for (const light of windowLights) light.opacity = windowOpacity;

  if (towerGroup) towerGroup.rotation.y = Math.sin(currentTime * 0.12) * 0.04;
  const beaconPulse = 0.8 + (Math.sin(currentTime * 2.5) + 1) * 0.13;
  if (towerBeacon) towerBeacon.scale.set(1,0.7 * beaconPulse,1);
  if (beam) {
    beam.visible = currentTime >= 132;
    beamMaterial.opacity = 0.035 + (Math.sin(currentTime * 1.7) + 1) * 0.022;
    beam.rotation.y = currentTime * 0.12;
  }
  if (neonLights[0]) {
    const intensity = currentTime < 68 ? 55 : currentTime < 92 ? 55 - blackout * 32 : 24 + (Math.sin(currentTime * 2.1) + 1) * 11;
    neonLights[0].intensity = intensity;
  }

  if (shipGroup) {
    const active = currentTime >= 240;
    shipGroup.visible = active;
    if (active) {
      const p = THREE.MathUtils.clamp((currentTime - 240) / 60,0,1);
      shipGroup.position.set(7 - p * 7,24 - Math.sin(p * Math.PI) * 5,-21 - p * 5);
      shipGroup.rotation.y = p * Math.PI * 0.42;
      shipGroup.rotation.z = Math.sin(currentTime * 0.45) * 0.025;
    }
  }
  if (signalRing) {
    const active = currentTime >= 120;
    signalRing.visible = active;
    if (active) {
      const p = THREE.MathUtils.clamp((currentTime - 120) / 240,0,1);
      signalRing.scale.setScalar(0.38 + p * 0.55 + Math.sin(currentTime * 1.2) * 0.025);
      signalRing.rotation.y = -0.24 + currentTime * 0.07;
      signalRing.rotation.z = Math.sin(currentTime * 0.2) * 0.08;
    }
  }
  if (distantSignal) {
    distantSignal.visible = currentTime >= 325;
    const pulse = 0.88 + (Math.sin(currentTime * 2.2) + 1) * 0.12;
    distantSignal.scale.setScalar(pulse);
  }
  if (starField) starField.rotation.y = currentTime * 0.0008;
  for (const actor of heroCharacters) animateHuman(actor,currentTime);
  for (const actor of pedestrians) animateHuman(actor,currentTime);

  updateSceneSelection(index);
  updateCaptions(currentTime);
  const percent = (currentTime / FILM_DURATION) * 100;
  timeline.value = String(currentTime);
  timeline.style.background = 'linear-gradient(90deg,#9a7eff 0%,#579cf1 ' + percent + '%,#2a3550 ' + percent + '%)';
  timeReadout.innerHTML = formatTime(currentTime) + ' <i>/</i> 06:00';
  stageTime.textContent = formatTime(currentTime) + ' / 06:00';
}

function syncNarrationToTimeline(force = false) {
  if (!narration.src || !Number.isFinite(narration.duration)) return;
  const wanted = Math.min(currentTime,narration.duration);
  if (force || Math.abs(narration.currentTime - wanted) > 0.8) {
    try { narration.currentTime = wanted; } catch (error) { console.warn('Ses konumu güncellenemedi:',error); }
  }
}

function setPlaying(value) {
  playing = value;
  playBtn.textContent = playing ? 'Ⅱ' : '▶';
  playBtn.setAttribute('aria-label',playing ? 'Duraklat' : 'Oynat');
  statusText.textContent = playing ? 'Film oynatılıyor' : 'Ön izleme hazır';
  if (playing && narration.src) {
    syncNarrationToTimeline(true);
    narration.play().catch(() => showToast('Tarayıcı ses oynatımını engelledi; tekrar oynat düğmesine bas.'));
  } else {
    narration.pause();
  }
}

function animate(timestamp) {
  requestAnimationFrame(animate);
  const delta = lastFrame ? Math.min((timestamp - lastFrame) / 1000,0.05) : 0;
  lastFrame = timestamp;
  if (playing) {
    currentTime += delta;
    if (currentTime >= FILM_DURATION) {
      currentTime = FILM_DURATION;
      updateFilm(currentTime);
      setPlaying(false);
      if (recordBtn.classList.contains('recording')) stopRecording();
    } else {
      updateFilm(currentTime);
      if (narration.src && narration.readyState >= 2 && Number.isFinite(narration.duration)) {
        if (currentTime <= narration.duration && Math.abs(narration.currentTime - currentTime) > 1.2) syncNarrationToTimeline();
        if (currentTime > narration.duration && !narration.paused) narration.pause();
      }
    }
  }
  if (renderer && scene && camera) renderer.render(scene,camera);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('show'),3000);
}

function buildRecordingStream(canvasStream) {
  const tracks = [...canvasStream.getVideoTracks()];
  if (narration.src) {
    const capture = narration.captureStream || narration.mozCaptureStream;
    if (typeof capture !== 'function') {
      throw new Error('Bu tarayıcı seçilen ses dosyasını video kaydına ekleyemiyor. Güncel Firefox veya Chromium deneyebilirsin.');
    }
    const audioStream = capture.call(narration);
    tracks.push(...audioStream.getAudioTracks());
  }
  return new MediaStream(tracks);
}

function startRecording() {
  if (!renderer || !renderer.domElement.captureStream || !window.MediaRecorder) {
    showToast('Bu tarayıcıda WebM video kaydı desteklenmiyor.');
    return;
  }
  const mimeType = ['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find((type) => MediaRecorder.isTypeSupported(type));
  if (!mimeType) {
    showToast('Tarayıcı uygun bir WebM kayıt formatı sunmuyor.');
    return;
  }

  try {
    recordedChunks = [];
    const canvasStream = renderer.domElement.captureStream(30);
    recordingStream = buildRecordingStream(canvasStream);
    recorder = new MediaRecorder(recordingStream,{mimeType,videoBitsPerSecond:9000000,audioBitsPerSecond:160000});
  } catch (error) {
    showToast(error.message || 'Kayıt başlatılamadı.');
    return;
  }

  recorder.addEventListener('dataavailable',(event) => {
    if (event.data && event.data.size > 0) recordedChunks.push(event.data);
  });
  recorder.addEventListener('stop',() => {
    const blob = new Blob(recordedChunks,{type:mimeType});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'son-isik-beray-3d-6-dakika.webm';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url),60000);
    if (recordingStream) recordingStream.getTracks().forEach((track) => track.stop());
    recordingStream = null;
    recordBtn.classList.remove('recording');
    recordBtn.disabled = false;
    recordBtn.innerHTML = '<span class="record-dot"></span> 6 DK VİDEO AL';
    showToast('Video kaydı tamamlandı. İndirme başlatıldı.');
  });
  recorder.addEventListener('error',(event) => {
    console.error('MediaRecorder error:',event.error);
    showToast('Video kaydı sırasında tarayıcı hatası oluştu.');
    if (recordingStream) recordingStream.getTracks().forEach((track) => track.stop());
    recordingStream = null;
    recordBtn.classList.remove('recording');
    recordBtn.disabled = false;
    recordBtn.innerHTML = '<span class="record-dot"></span> 6 DK VİDEO AL';
  });

  updateFilm(0);
  syncNarrationToTimeline(true);
  recorder.start(1000);
  recordBtn.classList.add('recording');
  recordBtn.textContent = '■ KAYDI DURDUR';
  recordBtn.disabled = false;
  setPlaying(true);
  showToast(narration.src ? '6 dakikalık görüntü ve ses kaydı başladı.' : '6 dakikalık sessiz görüntü kaydı başladı.');
}

function stopRecording() {
  if (recorder && recorder.state !== 'inactive') {
    setPlaying(false);
    recorder.stop();
  }
}

function handleAudioFile(file) {
  if (!file) return;
  if (voiceObjectUrl) URL.revokeObjectURL(voiceObjectUrl);
  narration.pause();
  voiceObjectUrl = URL.createObjectURL(file);
  narration.src = voiceObjectUrl;
  narration.volume = Number(voiceVolume.value);
  narration.load();
  voiceName.textContent = file.name;
  audioStatus.textContent = 'SES DOSYASI YÜKLENDİ';
  audioInfo.textContent = 'Dosya eklendi';
  removeAudio.disabled = false;
  narration.addEventListener('loadedmetadata',() => {
    const length = Number.isFinite(narration.duration) ? formatTime(narration.duration) : 'süre bilinmiyor';
    showToast('Ses eklendi · ' + length + '. Film süresi 06:00.');
  },{once:true});
}

function clearAudio() {
  narration.pause();
  narration.removeAttribute('src');
  narration.load();
  if (voiceObjectUrl) URL.revokeObjectURL(voiceObjectUrl);
  voiceObjectUrl = null;
  voiceFile.value = '';
  voiceName.textContent = 'WAV, MP3, OGG veya tarayıcının desteklediği ses';
  audioStatus.textContent = 'SES DOSYASI EKLENMEDİ';
  audioInfo.textContent = 'Senin seslendirmen';
  removeAudio.disabled = true;
}

playBtn.addEventListener('click',() => {
  if (currentTime >= FILM_DURATION) updateFilm(0);
  setPlaying(!playing);
});
restartBtn.addEventListener('click',() => {
  setPlaying(false);
  updateFilm(0);
  syncNarrationToTimeline(true);
});
timeline.addEventListener('input',() => {
  setPlaying(false);
  updateFilm(Number(timeline.value));
  syncNarrationToTimeline(true);
});
document.querySelectorAll('.chapter,.scene-item').forEach((button) => {
  button.addEventListener('click',() => {
    setPlaying(false);
    updateFilm(Number(button.dataset.start));
    syncNarrationToTimeline(true);
  });
});
recordBtn.addEventListener('click',() => {
  if (recordBtn.classList.contains('recording')) stopRecording();
  else startRecording();
});
voiceFile.addEventListener('change',() => handleAudioFile(voiceFile.files && voiceFile.files[0]));
voiceVolume.addEventListener('input',() => { narration.volume = Number(voiceVolume.value); });
removeAudio.addEventListener('click',clearAudio);

document.getElementById('fullscreenBtn').addEventListener('click',async () => {
  const stage = document.getElementById('stage');
  try {
    if (!document.fullscreenElement) await stage.requestFullscreen();
    else await document.exitFullscreen();
  } catch {
    showToast('Tam ekran bu tarayıcıda açılamadı.');
  }
});

window.addEventListener('keydown',(event) => {
  const target = event.target;
  if (target && ['INPUT','TEXTAREA','SELECT','BUTTON'].includes(target.tagName)) return;
  if (event.code === 'Space') {
    event.preventDefault();
    if (currentTime >= FILM_DURATION) updateFilm(0);
    setPlaying(!playing);
  }
  if (event.key.toLowerCase() === 'r') {
    setPlaying(false);
    updateFilm(0);
    syncNarrationToTimeline(true);
  }
});

window.addEventListener('beforeunload',() => {
  narration.pause();
  if (voiceObjectUrl) URL.revokeObjectURL(voiceObjectUrl);
});

try {
  initScene();
} catch (error) {
  console.error(error);
  loadingLayer.classList.add('hidden');
  errorText.textContent = 'WebGL başlatılamadı. Güncel tarayıcı ve internet bağlantısı gerekiyor.';
  errorLayer.classList.remove('hidden');
  statusText.textContent = 'Sahne hatası';
}