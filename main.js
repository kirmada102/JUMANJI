/* =======================================================================
   VALENTINE: NEON HEARTS
   Futuristic 3D Racing / Collection Game
   Author: Professional Three.js Architecture Example
   ======================================================================= */

/* =======================================================================
   SECTION 1 — GLOBAL STATE & CONFIGURATION
   ======================================================================= */

const CONFIG = {
  WORLD: {
    ROAD_WIDTH: 12,
    ROAD_LENGTH: 1200,
    LANE_LIMIT: 4,
    SPEED: 0.35
  },

  PLAYER: {
    MOVE_SPEED: 0.09,
    FOLLOW_OFFSET: 2.2
  },

  LEVELS: [
    { id: 1, hearts: 10, name: "Neon Love" },
    { id: 2, hearts: 12, name: "Companions of Heart" },
    { id: 3, hearts: 20, name: "Valentine Finale" }
  ],

  COLORS: {
    PINK: 0xff5fa2,
    NEON_BLUE: 0x4fdcff,
    HEART: 0xff3355,
    SKY_DAY: 0xffc0dd,
    SKY_SUNSET: 0xff9966,
    SKY_NIGHT: 0x050014
  }
};

let GAME = {
  started: false,
  level: 1,
  hearts: 0,
  worldSpeed: CONFIG.WORLD.SPEED,
  finaleTriggered: false
};

/* =======================================================================
   SECTION 2 — SCENE, CAMERA, RENDERER
   ======================================================================= */

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(CONFIG.COLORS.SKY_DAY, 20, 280);

const camera = new THREE.PerspectiveCamera(
  65,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

camera.position.set(0, 5.5, 8);
camera.lookAt(0, 1.5, -25);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: "high-performance"
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setClearColor(CONFIG.COLORS.SKY_DAY);
document.body.appendChild(renderer.domElement);

/* =======================================================================
   SECTION 3 — LIGHTING (CINEMATIC)
   ======================================================================= */

const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
scene.add(ambientLight);

const sunLight = new THREE.DirectionalLight(0xffffff, 1.2);
sunLight.position.set(20, 30, 10);
sunLight.castShadow = true;
scene.add(sunLight);

/* =======================================================================
   SECTION 4 — SKY DOME
   ======================================================================= */

const sky = new THREE.Mesh(
  new THREE.SphereGeometry(500, 48, 48),
  new THREE.MeshBasicMaterial({
    color: CONFIG.COLORS.SKY_DAY,
    side: THREE.BackSide
  })
);
scene.add(sky);

/* =======================================================================
   SECTION 5 — INPUT SYSTEM (WASD)
   ======================================================================= */

const INPUT = {};
window.addEventListener("keydown", e => INPUT[e.key.toLowerCase()] = true);
window.addEventListener("keyup", e => INPUT[e.key.toLowerCase()] = false);

/* =======================================================================
   SECTION 6 — PLAYER CHARACTER (GIRL)
   ======================================================================= */

const girl = new THREE.Group();

/* Body */
const girlBody = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.45, 1.1, 6, 12),
  new THREE.MeshStandardMaterial({
    color: CONFIG.COLORS.PINK,
    emissive: 0xff2a8a,
    emissiveIntensity: 0.35
  })
);
girlBody.position.y = 1.1;
girl.add(girlBody);

/* Head */
const girlHead = new THREE.Mesh(
  new THREE.SphereGeometry(0.35, 16, 16),
  new THREE.MeshStandardMaterial({ color: 0xffccdd })
);
girlHead.position.y = 2.0;
girl.add(girlHead);

girl.position.set(0, 0, 2);
scene.add(girl);

/* =======================================================================
   BOOT / INITIALIZATION SYSTEM
   ======================================================================= */

const BOOT = {
  step: 0,
  ready: false,
  element: document.getElementById("boot"),
  text: document.querySelector("#boot p")
};

function bootLog(message) {
  BOOT.text.textContent = message;
}


/* =======================================================================
   SECTION 7 — COMPANION CHARACTER (ROBO BOY)
   ======================================================================= */

const robo = new THREE.Group();

const roboBody = new THREE.Mesh(
  new THREE.BoxGeometry(0.8, 1.3, 0.6),
  new THREE.MeshStandardMaterial({
    color: CONFIG.COLORS.NEON_BLUE,
    emissive: 0x22ffff,
    emissiveIntensity: 0.4
  })
);
roboBody.position.y = 1.0;
robo.add(roboBody);

const roboEye = new THREE.Mesh(
  new THREE.SphereGeometry(0.1),
  new THREE.MeshStandardMaterial({ color: 0xffffff })
);
roboEye.position.set(0, 1.2, 0.35);
robo.add(roboEye);

robo.position.set(1.5, 0, 4);
scene.add(robo);

/* =======================================================================
   SECTION 8 — ROAD SYSTEM
   ======================================================================= */

const road = new THREE.Mesh(
  new THREE.PlaneGeometry(CONFIG.WORLD.ROAD_WIDTH, CONFIG.WORLD.ROAD_LENGTH),
  new THREE.MeshStandardMaterial({ color: 0x222222 })
);
road.rotation.x = -Math.PI / 2;
road.position.z = -CONFIG.WORLD.ROAD_LENGTH / 2;
scene.add(road);

/* =======================================================================
   SECTION 9 — FUTURISTIC CITY BUILDINGS
   ======================================================================= */

const buildings = [];

function spawnBuildings() {
  for (let i = 0; i < 80; i++) {
    const h = Math.random() * 10 + 6;
    const building = new THREE.Mesh(
      new THREE.BoxGeometry(
        Math.random() * 2 + 2,
        h,
        Math.random() * 2 + 2
      ),
      new THREE.MeshStandardMaterial({
        color: 0x111111,
        emissive: Math.random() > 0.5 ? 0xff55aa : 0x00ffff,
        emissiveIntensity: 0.15
      })
    );

    building.position.set(
      Math.random() > 0.5 ? 8 : -8,
      h / 2,
      -i * 15
    );

    scene.add(building);
    buildings.push(building);
  }
}
spawnBuildings();

/* =======================================================================
   SECTION 10 — HEART ENTITIES (CHARACTERIZED OBJECTS)
   ======================================================================= */

const hearts = [];

function spawnHeart() {
  const heart = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.35, 1),
    new THREE.MeshStandardMaterial({
      color: CONFIG.COLORS.HEART,
      emissive: 0xff4477,
      emissiveIntensity: 0.8,
      metalness: 0.4,
      roughness: 0.2
    })
  );

  heart.position.set(
    (Math.random() - 0.5) * 6,
    1.3,
    -200
  );

  heart.userData = {
    pulse: Math.random() * Math.PI * 2
  };

  scene.add(heart);
  hearts.push(heart);
}

/* =======================================================================
   SECTION 11 — WEATHER SYSTEM (PIXEL RAIN)
   ======================================================================= */

const rain = [];
const rainGeo = new THREE.BoxGeometry(0.04, 0.35, 0.04);
const rainMat = new THREE.MeshBasicMaterial({ color: 0x66ccff });

for (let i = 0; i < 900; i++) {
  const drop = new THREE.Mesh(rainGeo, rainMat);
  drop.position.set(
    (Math.random() - 0.5) * 60,
    Math.random() * 30 + 5,
    (Math.random() - 0.5) * 200
  );
  scene.add(drop);
  rain.push(drop);
}

/* =======================================================================
   SECTION 12 — LEVEL REWARD SYSTEMS
   ======================================================================= */

const roses = [];
const cats = [];
const lanterns = [];

/* Roses */
function triggerRoses() {
  for (let i = 0; i < 80; i++) {
    const rose = new THREE.Mesh(
      new THREE.SphereGeometry(0.2),
      new THREE.MeshStandardMaterial({ color: 0xff2277 })
    );
    rose.position.set(
      (Math.random() - 0.5) * 20,
      Math.random() * 10 + 5,
      (Math.random() - 0.5) * 20
    );
    scene.add(rose);
    roses.push(rose);
  }
}

/* Cats */
function triggerCats() {
  for (let i = 0; i < 6; i++) {
    const cat = new THREE.Mesh(
      new THREE.BoxGeometry(0.8, 0.6, 1.2),
      new THREE.MeshStandardMaterial({ color: 0xffffff })
    );
    cat.position.set(
      (Math.random() - 0.5) * 6,
      0.3,
      -30 * i
    );
    scene.add(cat);
    cats.push(cat);
  }
}

/* Lanterns */
function triggerLanterns() {
  for (let i = 0; i < 220; i++) {
    const lantern = new THREE.Mesh(
      new THREE.SphereGeometry(0.25),
      new THREE.MeshStandardMaterial({
        color: 0xffdd88,
        emissive: 0xffaa55,
        emissiveIntensity: 1
      })
    );
    lantern.position.set(
      (Math.random() - 0.5) * 120,
      Math.random() * 5,
      (Math.random() - 0.5) * 120
    );
    scene.add(lantern);
    lanterns.push(lantern);
  }
}

/* =======================================================================
   SECTION 13 — UI HOOKS
   ======================================================================= */

const hudLevel = document.getElementById("hudLevel");
const hudHearts = document.getElementById("hudHearts");
const banner = document.getElementById("levelBanner");
const messageOverlay = document.getElementById("messageOverlay");
const messageTitle = document.getElementById("messageTitle");
const messageText = document.getElementById("messageText");

/* =======================================================================
   SECTION 14 — GAME LOOP
   ======================================================================= */

function animate() {
  requestAnimationFrame(animate);

  /* Player movement */
  if (INPUT["a"]) girl.position.x -= CONFIG.PLAYER.MOVE_SPEED;
  if (INPUT["d"]) girl.position.x += CONFIG.PLAYER.MOVE_SPEED;
  if (INPUT["w"]) girl.position.z -= CONFIG.PLAYER.MOVE_SPEED * 1.2;

  girl.position.x = THREE.MathUtils.clamp(girl.position.x, -CONFIG.WORLD.LANE_LIMIT, CONFIG.WORLD.LANE_LIMIT);

  /* Companion behavior */
  robo.position.x += (girl.position.x - robo.position.x) * 0.04;
  robo.position.z = girl.position.z + CONFIG.PLAYER.FOLLOW_OFFSET;

  /* World movement */
  buildings.forEach(b => {
    b.position.z += GAME.worldSpeed;
    if (b.position.z > 10) b.position.z -= CONFIG.WORLD.ROAD_LENGTH;
  });

  /* Spawn hearts */
  if (Math.random() < 0.025) spawnHeart();

  hearts.forEach((h, i) => {
    h.position.z += GAME.worldSpeed;
    h.userData.pulse += 0.1;
    h.scale.setScalar(1 + Math.sin(h.userData.pulse) * 0.1);

    if (h.position.distanceTo(girl.position) < 1) {
      GAME.hearts++;
      hudHearts.textContent = GAME.hearts;
      scene.remove(h);
      hearts.splice(i, 1);
    }
  });

  /* Rain */
  rain.forEach(d => {
    d.position.y -= 0.6;
    if (d.position.y < 0) d.position.y = 30;
  });

  /* LEVEL LOGIC */
  if (GAME.level === 1 && GAME.hearts >= 10) {
    GAME.level = 2;
    hudLevel.textContent = 2;
    triggerRoses();
  }

  if (GAME.level === 2 && GAME.hearts >= 22) {
    GAME.level = 3;
    hudLevel.textContent = 3;
    triggerCats();
  }

  if (GAME.level === 3 && GAME.hearts >= 42 && !GAME.finaleTriggered) {
    GAME.finaleTriggered = true;
    renderer.setClearColor(CONFIG.COLORS.SKY_SUNSET);
    scene.fog.color.set(CONFIG.COLORS.SKY_SUNSET);
    triggerLanterns();
  }

  lanterns.forEach(l => l.position.y += 0.03);

  renderer.render(scene, camera);
}

animate();

/* =======================================================================
   SECTION 15 — RESIZE HANDLER
   ======================================================================= */

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
