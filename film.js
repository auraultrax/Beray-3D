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
  { name: 'ŞEHRİN UYANIŞI', title: 'Şehrin Uyanışı', start: 0, camera: [[34,17,43],[24,12,31],[12,7,21],[5,4.7,17]], target: [[0,5,-2],[0,4,2],[0,2,7],[0,1.2,9]] },
  { name: 'KARARTMA', title: 'Karartma', start: 60, camera: [[7,5,17],[2,5,15],[-5,7,17],[-12,13,24]], target: [[0,1.4,8],[0,1.4,6],[0,7,-2],[0,10,-6]] },
  { name: 'GÖKYÜZÜNDEKİ SİNYAL', title: 'Gökyüzündeki Sinyal', start: 120, camera: [[7,7,18],[4,13,11],[0,22,-5],[-13,31,-28]], target: [[0,8,-8],[0,17,-22],[-5,25,-35],[-10,27,-45]] },
  { name: 'KULE', title: 'Kule', start: 180, camera: [[8,8,18],[7,10,9],[3,14,1],[0,19,-8]], target: [[0,7,-5],[0,9,-5],[0,13,-5],[0,17,-5]] },
  { name: 'MİSAFİR', title: 'Misafir', start: 240, camera: [[10,15,17],[8,19,9],[2,24,0],[-7,27,-13]], target: [[0,17,-15],[0,20,-20],[0,23,-25],[-5,24,-30]] },
  { name: 'BİR ÇAĞRI', title: 'Bir Çağrı', start: 300, camera: [[-2,10,15],[-10,17,2],[-19,24,-21],[-29,28,-38]], target: [[0,5,-4],[-8,14,-22],[-15,24,-48],[-17,22,-56]] }
];

const SCENE_DESCRIPTIONS = [{"title":"Şehrin Uyanışı","description":"Ece enerji ölçerini kontrol eder. Aras eski kuleyi tanır. İkisi kalabalık meydandan merkeze doğru yürür.","range":"00:00–01:00"},{"title":"Karartma","description":"Şehirdeki ışıklar söner. İnsanlar durup kuleye bakar. Ece ve Aras bunun sıradan bir elektrik kesintisi olmadığını anlar.","range":"01:00–02:00"},{"title":"Gökyüzündeki Sinyal","description":"Bulutların üzerinde bilinmeyen bir ışık belirir. Aras eski arşivdeki sembolü tanır; kule gökyüzüne cevap verir.","range":"02:00–03:00"},{"title":"Kule","description":"Ece ve Aras kulenin girişine ulaşır. Ece paneli çalıştırır; kulenin metal halkaları dönmeye başlar.","range":"03:00–04:00"},{"title":"Misafir","description":"Bulutların arasından ışıklı bir araç çıkar ve şehrin üzerinde durur. Meydandaki insanlar geri çekilir.","range":"04:00–05:00"},{"title":"Bir Çağrı","description":"Kule ikinci kez sinyal gönderir. Uzakta başka bir ışık yanar. Ece ve Aras yalnız olmadıklarını anlar.","range":"05:00–06:00"}];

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
  const jacket = material(palette.jacket,0.72,0.12);
  const trousers = material(palette.trousers,0.82,0.08);
  const skin = material(palette.skin,0.86,0.02);
  const hair = material(palette.hair,0.88,0.02);
  const shoes = material('#202b3c',0.66,0.16);
  const trim = material(palette.trim || '#d8c88e',0.48,0.35);
  const dark = material('#263246',0.48,0.18);

  const torsoProfile = [
    new THREE.Vector2(0.19,-0.55),new THREE.Vector2(0.25,-0.48),
    new THREE.Vector2(0.27,-0.18),new THREE.Vector2(0.32,0.20),
    new THREE.Vector2(0.37,0.39),new THREE.Vector2(0.29,0.48),
    new THREE.Vector2(0.18,0.51)
  ];
  const torso = mesh(root,new THREE.LatheGeometry(torsoProfile,18),jacket,[0,1.22,0]);
  mesh(root,new THREE.CylinderGeometry(0.245,0.245,0.075,20),dark,[0,0.79,0]);
  mesh(root,new THREE.BoxGeometry(0.075,0.055,0.025),trim,[0,0.79,0.26]);
  mesh(root,new THREE.BoxGeometry(0.025,0.66,0.025),trim,[0,1.22,0.285]);
  mesh(root,new THREE.BoxGeometry(0.15,0.055,0.035),material('#d9e3ee',0.56,0.05),[0,1.58,0.13]);
  mesh(root,new THREE.CylinderGeometry(0.065,0.07,0.16,12),skin,[0,1.68,0]);

  const head = new THREE.Group();
  head.position.set(0,1.92,0);
  root.add(head);
  mesh(head,new THREE.SphereGeometry(0.205,28,22),skin,[0,0,0],[0.88,1.12,0.83]);
  mesh(head,new THREE.SphereGeometry(0.211,24,16),hair,[0,0.105,-0.025],[1,0.66,0.96]);
  mesh(head,new THREE.SphereGeometry(0.088,16,12),skin,[-0.183,-0.01,0],[0.45,0.8,0.6]);
  mesh(head,new THREE.SphereGeometry(0.088,16,12),skin,[0.183,-0.01,0],[0.45,0.8,0.6]);
  const eyeWhite = material('#f2f1ec',0.38,0);
  const eyeDark = material('#263046',0.28,0.08);
  for (const x of [-0.075,0.075]) {
    mesh(head,new THREE.SphereGeometry(0.033,14,12),eyeWhite,[x,0.018,0.158],[0.86,1,0.5]);
    mesh(head,new THREE.SphereGeometry(0.016,12,10),eyeDark,[x,0.015,0.174],[0.9,1,0.45]);
    mesh(head,new THREE.BoxGeometry(0.07,0.014,0.02),hair,[x,0.073,0.153]);
  }
  mesh(head,new THREE.SphereGeometry(0.026,12,10),skin,[0,-0.035,0.17],[0.76,1.15,0.72]);
  const mouth = mesh(head,new THREE.BoxGeometry(0.062,0.012,0.014),material('#815c59',0.75,0),[0,-0.105,0.158]);
  mesh(head,new THREE.SphereGeometry(0.075,14,10),skin,[0,-0.125,0.055],[0.82,0.5,0.75]);

  if (name === 'ECE DEMİR') {
    mesh(head,new THREE.SphereGeometry(0.19,18,14),hair,[-0.055,0.025,-0.11],[0.72,0.92,0.72]);
    mesh(head,new THREE.CapsuleGeometry(0.07,0.33,4,8),hair,[-0.19,-0.17,-0.035]);
    mesh(head,new THREE.CapsuleGeometry(0.065,0.28,4,8),hair,[0.18,-0.16,-0.035]);
    mesh(head,new THREE.BoxGeometry(0.11,0.055,0.035),trim,[0.13,-0.17,-0.03]);
  } else if (name === 'ARAS KAYA') {
    mesh(head,new THREE.SphereGeometry(0.18,18,12),hair,[0,0.07,-0.02],[1.05,0.65,0.95]);
    mesh(head,new THREE.CapsuleGeometry(0.035,0.14,3,8),hair,[-0.17,-0.05,0.055]);
    mesh(head,new THREE.CapsuleGeometry(0.035,0.14,3,8),hair,[0.17,-0.05,0.055]);
  }

  const legs = [];
  for (const side of [-1,1]) {
    const hip = new THREE.Group();
    hip.position.set(side*0.135,0.78,0);
    root.add(hip);
    mesh(hip,new THREE.CapsuleGeometry(0.112,0.31,4,10),trousers,[0,-0.22,0]);
    const knee = new THREE.Group();
    knee.position.set(0,-0.43,0);
    hip.add(knee);
    mesh(knee,new THREE.CapsuleGeometry(0.085,0.29,4,10),trousers,[0,-0.17,0]);
    mesh(knee,new THREE.BoxGeometry(0.19,0.115,0.34),shoes,[0,-0.39,0.075]);
    mesh(knee,new THREE.BoxGeometry(0.17,0.035,0.22),trim,[0,-0.34,0.1]);
    legs.push({hip,knee,side});
  }

  const arms = [];
  for (const side of [-1,1]) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side*0.34,1.51,0);
    root.add(shoulder);
    mesh(shoulder,new THREE.SphereGeometry(0.14,16,12),jacket,[0,0,0],[1,1,0.95]);
    mesh(shoulder,new THREE.CapsuleGeometry(0.095,0.22,4,10),jacket,[side*0.015,-0.18,0]);
    const elbow = new THREE.Group();
    elbow.position.set(0,-0.36,0);
    shoulder.add(elbow);
    mesh(elbow,new THREE.SphereGeometry(0.075,12,10),skin,[0,-0.015,0]);
    mesh(elbow,new THREE.CapsuleGeometry(0.078,0.22,4,10),jacket,[0,-0.16,0]);
    mesh(elbow,new THREE.SphereGeometry(0.07,12,10),skin,[0,-0.32,0.015]);
    arms.push({shoulder,elbow,side});
  }

  if (name === 'ECE DEMİR') {
    mesh(root,new THREE.BoxGeometry(0.16,0.22,0.055),material('#24364b',0.42,0.4),[-0.22,1.22,0.28]);
    mesh(root,new THREE.BoxGeometry(0.11,0.12,0.02),material('#74d7e5',0.32,0.28),[-0.22,1.23,0.316]);
    mesh(root,new THREE.BoxGeometry(0.09,0.16,0.045),trim,[0,1.42,-0.24]);
  } else if (name === 'ARAS KAYA') {
    mesh(root,new THREE.BoxGeometry(0.42,0.33,0.11),material('#344b67',0.72,0.15),[0,1.17,-0.29]);
    mesh(root,new THREE.BoxGeometry(0.26,0.045,0.028),material('#8ad8e8',0.38,0.25),[0,1.22,-0.355]);
    mesh(root,new THREE.BoxGeometry(0.13,0.18,0.025),trim,[0.2,1.22,0.27]);
  } else {
    mesh(root,new THREE.BoxGeometry(0.08,0.22,0.035),trim,[0.18,1.22,0.28]);
  }

  root.scale.setScalar(scale);
  root.userData = {name,torso,head,mouth,leftLeg:legs[0],rightLeg:legs[1],leftArm:arms[0],rightArm:arms[1],phase:Math.random()*Math.PI*2};
  return root;
}

function makeCharacters() {
  const ece = makeHuman('ECE DEMİR',{jacket:'#7765bd',trousers:'#303c53',skin:'#d9a98d',hair:'#30243b',trim:'#e9c77e'},1.02);
  const aras = makeHuman('ARAS KAYA',{jacket:'#357f8d',trousers:'#283b50',skin:'#bd8b70',hair:'#292d39',trim:'#93d8db'},1.08);
  ece.position.set(-1.8,0,11.5);
  aras.position.set(2.2,0,14);
  scene.add(ece,aras);
  heroCharacters = [
    {root:ece,start:new THREE.Vector3(-1.8,0,11.5),end:new THREE.Vector3(-1.1,0,4.2),walkStart:0,walkEnd:47,speed:2.25,phase:0,kind:'ece'},
    {root:aras,start:new THREE.Vector3(2.2,0,14),end:new THREE.Vector3(1.4,0,6.2),walkStart:7,walkEnd:53,speed:2.05,phase:1.4,kind:'aras'}
  ];

  const crowdColors = [
    {jacket:'#bd805c',trousers:'#33465c',skin:'#d3a080',hair:'#3a2c2b',trim:'#e0c18b'},
    {jacket:'#526e99',trousers:'#29364d',skin:'#e0b99b',hair:'#574334',trim:'#b9c7db'},
    {jacket:'#7c8d68',trousers:'#3d4656',skin:'#bd8b70',hair:'#292d39',trim:'#c5cead'},
    {jacket:'#9b6d91',trousers:'#313b51',skin:'#d9a98d',hair:'#30243b',trim:'#d4b4ca'}
  ];
  const random = seeded(8877);
  for (let i = 0; i < 12; i += 1) {
    const side = i % 2 === 0 ? -1 : 1;
    const z = -8 + Math.floor(i / 2)*7.2;
    const x = side*(4.2 + random()*1.3);
    const person = makeHuman('ŞEHİR SAKİNİ '+String(i+1).padStart(2,'0'),crowdColors[i%crowdColors.length],0.62+random()*0.08);
    person.position.set(x,0,z);
    scene.add(person);
    pedestrians.push({
      root:person,
      start:new THREE.Vector3(x,0,z+(side>0?-4:4)),
      end:new THREE.Vector3(x+side*0.4,0,z+(side>0?5:-5)),
      walkStart:random()*12,
      walkEnd:55+random()*7,
      speed:1.7+random()*0.8,
      phase:random()*Math.PI*2,
      kind:'crowd',
      side
    });
  }
}

function animateHuman(actor,time) {
  const root = actor.root;
  const duration = Math.max(0.01,actor.walkEnd-actor.walkStart);
  const progress = THREE.MathUtils.clamp((time-actor.walkStart)/duration,0,1);
  const walking = time>=actor.walkStart && time<actor.walkEnd;
  const eased = progress*progress*(3-2*progress);
  root.position.lerpVectors(actor.start,actor.end,eased);
  const phase = time*actor.speed+actor.phase;
  const step = Math.sin(phase)*(walking?0.48:0.018);
  root.userData.leftLeg.hip.rotation.x = step;
  root.userData.rightLeg.hip.rotation.x = -step;
  root.userData.leftLeg.knee.rotation.x = Math.max(0,Math.sin(phase+1))*0.28;
  root.userData.rightLeg.knee.rotation.x = Math.max(0,Math.sin(phase+Math.PI+1))*0.28;
  root.userData.leftArm.shoulder.rotation.x = -step*0.75;
  root.userData.rightArm.shoulder.rotation.x = step*0.75;
  root.userData.leftArm.elbow.rotation.x = walking?-0.12:-0.04;
  root.userData.rightArm.elbow.rotation.x = walking?-0.12:-0.04;
  root.userData.torso.rotation.z = walking?Math.sin(phase*0.5)*0.018:Math.sin(time*0.8+actor.phase)*0.01;
  root.userData.head.rotation.x = 0;
  root.userData.head.rotation.y = 0;
  root.userData.head.rotation.z = 0;
  if (actor.kind==='crowd' && time>=60 && time<120) {
    root.rotation.y = actor.side < 0 ? Math.PI/2 : -Math.PI/2;
    root.userData.head.rotation.y = actor.side < 0 ? 0.08 : -0.08;
    root.userData.rightArm.shoulder.rotation.x = -0.35;
    root.userData.rightArm.shoulder.rotation.z = actor.side < 0 ? -0.25 : 0.25;
  }

  if (time>=60 && actor.kind!=='crowd') {
    root.rotation.y = actor.kind==='ece'?-0.32:0.3;
    root.userData.head.rotation.x = -0.1;
  }
  if (actor.kind==='ece' && time>38 && time<76) {
    root.userData.rightArm.shoulder.rotation.x = -0.3;
    root.userData.rightArm.shoulder.rotation.z = -0.9;
    root.userData.rightArm.elbow.rotation.x = -0.8;
  }
  if (actor.kind==='aras' && time>65 && time<112) {
    root.userData.leftArm.shoulder.rotation.x = -0.42;
    root.userData.leftArm.shoulder.rotation.z = 0.8;
    root.userData.leftArm.elbow.rotation.x = -0.65;
  }
  if (time>=120) {
    root.userData.head.rotation.x = -0.27;
    root.userData.head.rotation.z = Math.sin(time*0.16+actor.phase)*0.025;
    if (actor.kind!=='crowd') root.rotation.y = actor.kind==='ece'?-0.18:0.18;
  }
  if (time>=180 && actor.kind!=='crowd') {
    root.userData.rightArm.shoulder.rotation.z = actor.kind==='ece'?-0.24:0.18;
    root.userData.rightArm.shoulder.rotation.x = -0.18;
  }
  if (time>=240) {
    root.userData.head.rotation.x = -0.36;
    if (actor.kind!=='crowd') root.rotation.y = actor.kind==='ece'?-0.28:0.28;
  }
  const talking = (actor.kind==='ece' && ((time>0&&time<18)||(time>38&&time<50)||(time>143&&time<166)||(time>240&&time<258)||(time>324&&time<347))) ||
    (actor.kind==='aras' && ((time>18&&time<39)||(time>78&&time<104)||(time>145&&time<180)||(time>202&&time<230)||(time>258&&time<300)||(time>300&&time<324)));
  root.userData.mouth.scale.y = talking ? 1+Math.abs(Math.sin(time*8))*2 : 1;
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
  scene.background = new THREE.Color('#18243a');
  scene.fog = new THREE.FogExp2('#18243a',0.0052);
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
  const description = SCENE_DESCRIPTIONS[index];
  const titleNode = document.getElementById('sceneStoryTitle');
  const descriptionNode = document.getElementById('sceneDescription');
  const storyTimeNode = document.getElementById('storyTime');
  if (titleNode) titleNode.textContent = description.title;
  if (descriptionNode) descriptionNode.textContent = description.description;
  if (storyTimeNode) storyTimeNode.textContent = description.range;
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
  const progressNode = document.getElementById('storyProgress');
  if (progressNode) progressNode.style.width = String((currentTime % SCENE_LENGTH) / SCENE_LENGTH * 100) + '%';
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