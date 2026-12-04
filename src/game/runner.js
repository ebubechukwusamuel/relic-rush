import * as THREE from 'three';
import { getCharacter } from './characters.js';

const LANES = [-2.35, 0, 2.35];
const PLAYER_Z = 4.2;
const SEGMENT_LENGTH = 18;
const SEGMENT_COUNT = 12;

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const rand = (min, max) => min + Math.random() * (max - min);
const pick = (items) => items[Math.floor(Math.random() * items.length)];

function makeStoneTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#65736a';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1700; i += 1) {
    const shade = Math.floor(rand(50, 145));
    ctx.fillStyle = `rgba(${shade},${shade + 9},${shade - 2},${rand(0.025, 0.16)})`;
    const size = rand(1, 5);
    ctx.fillRect(rand(0, 256), rand(0, 256), size, size * rand(0.5, 1.8));
  }
  for (let y = 0; y < 256; y += 64) {
    ctx.fillStyle = 'rgba(20,35,29,.14)';
    ctx.fillRect(0, y, 256, 2);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 3);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function addBox(parent, geometry, material, position, rotation) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  if (rotation) mesh.rotation.set(...rotation);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function createRunnerCharacter(characterId = 'aya') {
  const root = new THREE.Group();
  const palette = getCharacter(characterId);
  const skin = new THREE.MeshStandardMaterial({ color: palette.skin, roughness: 0.78 });
  const jacket = new THREE.MeshStandardMaterial({ color: palette.outfit, roughness: 0.72 });
  const jacketDark = new THREE.MeshStandardMaterial({ color: palette.outfitDark, roughness: 0.8 });
  const trousers = new THREE.MeshStandardMaterial({ color: palette.trousers, roughness: 0.85 });
  const boots = new THREE.MeshStandardMaterial({ color: palette.boots, roughness: 0.9 });
  const leather = new THREE.MeshStandardMaterial({ color: palette.leather, roughness: 0.9 });
  const hair = new THREE.MeshStandardMaterial({ color: palette.hair, roughness: 0.92 });
  const scarf = new THREE.MeshStandardMaterial({ color: palette.scarf, roughness: 0.72 });
  const gold = new THREE.MeshStandardMaterial({ color: palette.gold, metalness: 0.55, roughness: 0.36 });

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 0.54, 4, 8), jacket);
  torso.position.y = 1.28;
  torso.castShadow = true;
  root.add(torso);

  const chestPanel = addBox(root, new THREE.BoxGeometry(0.42, 0.36, 0.08), jacketDark, [0, 1.33, -0.235]);
  chestPanel.castShadow = true;
  const belt = addBox(root, new THREE.BoxGeometry(0.68, 0.12, 0.42), leather, [0, 0.93, 0]);
  const buckle = addBox(root, new THREE.BoxGeometry(0.13, 0.13, 0.06), gold, [0, 0.94, 0.225]);
  const pack = addBox(root, new THREE.BoxGeometry(0.53, 0.62, 0.26), leather, [0, 1.37, -0.42]);
  pack.rotation.x = -0.06;
  const packTop = addBox(root, new THREE.BoxGeometry(0.35, 0.13, 0.3), boots, [0, 1.7, -0.42]);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.22, 8), skin);
  neck.position.y = 1.79;
  root.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), skin);
  head.scale.set(0.9, 1.12, 0.92);
  head.position.y = 2.08;
  head.castShadow = true;
  root.add(head);
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.325, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), hair);
  hairCap.position.set(0, 2.15, -0.025);
  root.add(hairCap);
  const hairBack = addBox(root, new THREE.BoxGeometry(0.42, 0.32, 0.18), hair, [0, 1.99, -0.23]);
  if (palette.headwear === 'headband') {
    const band = addBox(root, new THREE.BoxGeometry(0.62, 0.12, 0.56), scarf, [0, 2.28, 0]);
    band.rotation.x = -0.08;
    const knot = addBox(root, new THREE.BoxGeometry(0.18, 0.28, 0.12), scarf, [0.35, 2.18, -0.08]);
    knot.rotation.z = -0.42;
  } else if (palette.headwear === 'crown') {
    const circlet = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.055, 7, 18), gold);
    circlet.position.set(0, 2.34, 0);
    circlet.rotation.x = Math.PI / 2;
    root.add(circlet);
    for (const x of [-0.17, 0, 0.17]) {
      const jewel = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), scarf);
      jewel.position.set(x, 2.53 + (x === 0 ? 0.08 : 0), 0.02);
      root.add(jewel);
    }
  } else if (palette.headwear === 'crest') {
    const crest = addBox(root, new THREE.BoxGeometry(0.12, 0.42, 0.16), scarf, [0, 2.45, -0.02]);
    crest.rotation.z = 0.08;
    const guard = addBox(root, new THREE.BoxGeometry(0.74, 0.16, 0.18), gold, [0, 2.27, 0.04]);
    guard.rotation.x = -0.08;
  }
  const faceStripe = addBox(root, new THREE.BoxGeometry(0.34, 0.1, 0.04), scarf, [0, 1.91, 0.255]);
  faceStripe.rotation.x = -0.12;

  for (const side of [-1, 1]) {
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 8), palette.headwear === 'crest' ? gold : jacketDark);
    shoulder.scale.set(1.15, 0.62, 1);
    shoulder.position.set(side * 0.43, 1.63, 0);
    root.add(shoulder);
  }
  const chestEmblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), gold);
  chestEmblem.position.set(0, 1.38, 0.27);
  root.add(chestEmblem);

  const scarfBand = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.075, 7, 18), scarf);
  scarfBand.rotation.x = Math.PI / 2;
  scarfBand.position.set(0, 1.77, 0);
  root.add(scarfBand);
  const scarfTail = addBox(root, new THREE.BoxGeometry(0.12, 0.42, 0.05), scarf, [0.22, 1.57, -0.3]);
  scarfTail.rotation.z = -0.4;

  const makeLimb = (radiusTop, radiusBottom, length, material) => {
    const group = new THREE.Group();
    const limb = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, length, 8), material);
    limb.position.y = -length / 2;
    limb.castShadow = true;
    group.add(limb);
    return group;
  };

  const leftLeg = makeLimb(0.15, 0.12, 0.62, trousers);
  leftLeg.position.set(-0.2, 0.8, 0);
  const rightLeg = makeLimb(0.15, 0.12, 0.62, trousers);
  rightLeg.position.set(0.2, 0.8, 0);
  root.add(leftLeg, rightLeg);

  const leftBoot = addBox(root, new THREE.BoxGeometry(0.23, 0.17, 0.4), boots, [-0.2, 0.13, 0.08]);
  const rightBoot = addBox(root, new THREE.BoxGeometry(0.23, 0.17, 0.4), boots, [0.2, 0.13, 0.08]);
  const leftArm = makeLimb(0.13, 0.11, 0.58, jacket);
  leftArm.position.set(-0.48, 1.55, 0);
  leftArm.rotation.z = -0.18;
  const rightArm = makeLimb(0.13, 0.11, 0.58, jacket);
  rightArm.position.set(0.48, 1.55, 0);
  rightArm.rotation.z = 0.18;
  root.add(leftArm, rightArm);
  const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), skin);
  leftHand.position.set(-0.5, 0.95, 0);
  const rightHand = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), skin);
  rightHand.position.set(0.5, 0.95, 0);
  root.add(leftHand, rightHand);

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.63, 24),
    new THREE.MeshBasicMaterial({ color: 0x06100e, transparent: true, opacity: 0.38, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.035;
  root.add(shadow);

  root.userData = { leftLeg, rightLeg, leftArm, rightArm, leftHand, rightHand, torso, shadow };
  return root;
}

function createTempleSegment(stoneMaterial, darkStone, mossMaterial, woodMaterial, index) {
  const group = new THREE.Group();
  addBox(group, new THREE.BoxGeometry(8.5, 0.48, SEGMENT_LENGTH), darkStone, [0, -0.28, 0]);
  addBox(group, new THREE.BoxGeometry(8.0, 0.12, SEGMENT_LENGTH - 0.4), stoneMaterial, [0, -0.015, 0]);

  for (let lane = -1; lane <= 1; lane += 1) {
    addBox(group, new THREE.BoxGeometry(2.24, 0.025, SEGMENT_LENGTH - 0.55),
      new THREE.MeshStandardMaterial({ color: lane === 0 ? 0x58665b : 0x657064, roughness: 0.95 }),
      [LANES[lane + 1], 0.055, 0]);
  }

  for (const x of [-1.18, 1.18]) {
    const seam = addBox(group, new THREE.BoxGeometry(0.045, 0.018, SEGMENT_LENGTH - 1), mossMaterial, [x, 0.075, 0]);
    seam.material = new THREE.MeshStandardMaterial({ color: 0xb08e51, roughness: 0.9, transparent: true, opacity: 0.58 });
  }

  for (const side of [-1, 1]) {
    const x = side * 5.7;
    const torchBase = addBox(group, new THREE.BoxGeometry(0.56, 0.7, 0.56), darkStone, [x, 0.28, index % 2 === 0 ? -5.3 : 5.3]);
    addBox(group, new THREE.CylinderGeometry(0.13, 0.17, 0.95, 7), woodMaterial, [x, 0.95, index % 2 === 0 ? -5.3 : 5.3]);
    const flame = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.2, 1),
      new THREE.MeshStandardMaterial({ color: 0xffa43f, emissive: 0xe65e19, emissiveIntensity: 2.1, roughness: 0.25 }),
    );
    flame.position.set(x, 1.58, index % 2 === 0 ? -5.3 : 5.3);
    group.add(flame);
    flame.userData.flicker = Math.random() * Math.PI * 2;

    if (index % 3 !== 1) {
      const pillar = addBox(group, new THREE.BoxGeometry(0.68, 4.4, 0.72), stoneMaterial, [side * 7.4, 1.9, rand(-5.8, 5.8)]);
      const cap = addBox(group, new THREE.BoxGeometry(1.05, 0.38, 1.05), darkStone, [side * 7.4, 4.15, pillar.position.z]);
      addBox(group, new THREE.BoxGeometry(0.86, 0.22, 0.86), mossMaterial, [side * 7.4, 0.1, pillar.position.z]);
    }
  }

  // Oversized foliage silhouettes frame the track without obstructing it.
  for (const side of [-1, 1]) {
    if (Math.random() > 0.38) {
      const treeX = side * rand(9.3, 13.5);
      const treeZ = rand(-7, 7);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.45, rand(5, 8), 7), woodMaterial);
      trunk.position.set(treeX, 2.1, treeZ);
      trunk.rotation.z = rand(-0.12, 0.12);
      trunk.castShadow = true;
      group.add(trunk);
      for (let j = 0; j < 3; j += 1) {
        const crown = new THREE.Mesh(
          new THREE.IcosahedronGeometry(rand(1.8, 2.8), 1),
          mossMaterial,
        );
        crown.position.set(treeX + rand(-1.2, 1.2), rand(4.3, 6.3), treeZ + rand(-1.2, 1.2));
        crown.scale.set(1.1, 0.72, 1);
        crown.castShadow = true;
        group.add(crown);
      }
    }
  }

  const biome = index % 3;
  if (biome === 1) {
    // A reclaimed ruin stretch: broken side walls and hanging jungle vines.
    for (const side of [-1, 1]) {
      for (let j = 0; j < 3; j += 1) {
        const wall = addBox(group, new THREE.BoxGeometry(0.55, rand(1.8, 3.6), 2.6), darkStone,
          [side * rand(5.8, 6.8), 0.75, -6 + j * 6]);
        wall.rotation.z = rand(-0.08, 0.08);
        const vine = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.045, rand(2.2, 4.5), 5), mossMaterial);
        vine.position.set(side * rand(5.1, 6.2), 2.4, -7 + j * 6);
        vine.rotation.z = side * rand(0.18, 0.38);
        group.add(vine);
      }
    }
  } else if (biome === 2) {
    // A narrow cliff bridge with carved stone shoulders and distant rock spires.
    for (const side of [-1, 1]) {
      addBox(group, new THREE.BoxGeometry(1.05, 1.3, SEGMENT_LENGTH - 1), darkStone, [side * 4.65, 0.48, 0]);
      for (let j = 0; j < 4; j += 1) {
        const boulder = new THREE.Mesh(new THREE.DodecahedronGeometry(rand(1.2, 2.1), 0), darkStone);
        boulder.position.set(side * rand(8.5, 11.5), rand(1.5, 3.3), -7 + j * 5);
        boulder.scale.set(1.2, 1.5, 1.1);
        boulder.castShadow = true;
        group.add(boulder);
      }
    }
  }
  return group;
}

function createObstacle(type, stone, darkStone, wood, moss) {
  const root = new THREE.Group();
  if (type === 'pillar') {
    addBox(root, new THREE.BoxGeometry(1.42, 2.35, 1.05), stone, [0, 1.16, 0]);
    addBox(root, new THREE.BoxGeometry(1.65, 0.24, 1.23), darkStone, [0, 2.38, 0]);
    addBox(root, new THREE.BoxGeometry(0.19, 1.8, 0.12), moss, [-0.37, 1.22, 0.54]);
  } else if (type === 'barrier') {
    addBox(root, new THREE.BoxGeometry(1.92, 0.78, 0.54), wood, [0, 0.55, 0]);
    addBox(root, new THREE.BoxGeometry(2.08, 0.14, 0.62), darkStone, [0, 0.99, 0]);
    for (const x of [-0.58, -0.2, 0.2, 0.58]) {
      addBox(root, new THREE.BoxGeometry(0.12, 0.55, 0.57), darkStone, [x, 0.55, 0.01]);
    }
  } else if (type === 'overhead') {
    addBox(root, new THREE.BoxGeometry(0.26, 2.6, 0.32), darkStone, [-0.92, 1.28, 0]);
    addBox(root, new THREE.BoxGeometry(0.26, 2.6, 0.32), darkStone, [0.92, 1.28, 0]);
    addBox(root, new THREE.BoxGeometry(2.15, 0.48, 0.5), wood, [0, 2.38, 0]);
    addBox(root, new THREE.BoxGeometry(2.28, 0.12, 0.58), moss, [0, 2.08, 0]);
    addBox(root, new THREE.BoxGeometry(0.18, 0.7, 0.12), wood, [-0.6, 2.78, 0]);
    addBox(root, new THREE.BoxGeometry(0.18, 0.7, 0.12), wood, [0.6, 2.78, 0]);
  } else if (type === 'gap') {
    const voidMaterial = new THREE.MeshStandardMaterial({ color: 0x06100e, roughness: 1 });
    addBox(root, new THREE.BoxGeometry(2.02, 0.035, 2.8), voidMaterial, [0, 0.035, 0]);
    for (const x of [-0.94, 0.94]) {
      for (const z of [-1.15, 0, 1.15]) {
        const edge = new THREE.Mesh(new THREE.DodecahedronGeometry(0.25, 0), stone);
        edge.position.set(x, 0.12, z);
        root.add(edge);
      }
    }
  } else if (type === 'spikes') {
    addBox(root, new THREE.BoxGeometry(1.95, 0.16, 0.74), darkStone, [0, 0.12, 0]);
    const spikeMaterial = new THREE.MeshStandardMaterial({ color: 0x9eaa9a, metalness: 0.35, roughness: 0.5 });
    for (let x = -0.75; x <= 0.76; x += 0.5) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.68, 5), spikeMaterial);
      spike.position.set(x, 0.52, 0);
      spike.castShadow = true;
      root.add(spike);
    }
  }
  root.traverse((node) => {
    if (node.isMesh) {
      node.castShadow = true;
      node.receiveShadow = true;
    }
  });
  return root;
}

function createPowerup(type) {
  const root = new THREE.Group();
  const palette = {
    shield: { color: 0x6bc6e8, emissive: 0x164f78 },
    magnet: { color: 0xe47bca, emissive: 0x681a55 },
    double: { color: 0xf2bd55, emissive: 0x80500e },
  }[type];
  const material = new THREE.MeshStandardMaterial({
    color: palette.color,
    metalness: 0.45,
    roughness: 0.28,
    emissive: palette.emissive,
    emissiveIntensity: 0.55,
  });
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 1), material);
  core.castShadow = true;
  root.add(core);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.49, 0.055, 8, 24),
    new THREE.MeshStandardMaterial({ color: 0xffe7a6, metalness: 0.7, roughness: 0.26 }),
  );
  ring.rotation.x = Math.PI / 2.4;
  root.add(ring);
  const inner = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.035, 7, 20), material);
  inner.rotation.y = Math.PI / 2;
  root.add(inner);
  root.userData.kind = type;
  return root;
}

function createCoin(material) {
  const root = new THREE.Group();
  const coin = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.1, 10, 20), material);
  coin.rotation.y = Math.PI / 2;
  coin.castShadow = true;
  root.add(coin);
  const center = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.07, 12), material);
  center.rotation.x = Math.PI / 2;
  root.add(center);
  return root;
}

function createForkMarker(stone, darkStone, moss) {
  const root = new THREE.Group();
  const gateColors = [0x6dbf9b, 0xe1b65f];
  for (const [index, laneIndex] of [0, 2].entries()) {
    const x = LANES[laneIndex];
    const frame = new THREE.MeshStandardMaterial({ color: gateColors[index], emissive: gateColors[index], emissiveIntensity: 0.45, metalness: 0.35, roughness: 0.4 });
    addBox(root, new THREE.BoxGeometry(0.19, 3.45, 0.24), frame, [x - 0.92, 1.72, 0]);
    addBox(root, new THREE.BoxGeometry(0.19, 3.45, 0.24), frame, [x + 0.92, 1.72, 0]);
    addBox(root, new THREE.BoxGeometry(2.08, 0.2, 0.28), frame, [x, 3.42, 0]);
    addBox(root, new THREE.BoxGeometry(2.15, 0.08, 4.4), index === 0 ? moss : darkStone, [x, 0.08, 1.3]);
    const emblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), frame);
    emblem.position.set(x, 3.94, 0);
    root.add(emblem);
  }
  addBox(root, new THREE.BoxGeometry(0.16, 0.12, 2.8), stone, [0, 0.08, 1.2]);
  root.traverse((node) => { if (node.isMesh) { node.castShadow = true; node.receiveShadow = true; } });
  return root;
}

export function createRunner(container, handlers = {}, options = {}) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x102d28);
  scene.fog = new THREE.Fog(0x102d28, 29, 112);

  const camera = new THREE.PerspectiveCamera(54, 1, 0.1, 180);
  camera.position.set(0, 7.2, 12.3);
  camera.lookAt(0, 1.15, -15);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  container.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xc4e4d7, 0x1a271d, 1.6));
  const sun = new THREE.DirectionalLight(0xffe6bb, 2.15);
  sun.position.set(-7, 15, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -18;
  sun.shadow.camera.right = 18;
  sun.shadow.camera.top = 18;
  sun.shadow.camera.bottom = -18;
  scene.add(sun);

  const fill = new THREE.DirectionalLight(0x5eb69b, 0.7);
  fill.position.set(10, 7, -15);
  scene.add(fill);

  const stoneTexture = makeStoneTexture();
  const stone = new THREE.MeshStandardMaterial({ map: stoneTexture, color: 0x9aa797, roughness: 0.92 });
  const darkStone = new THREE.MeshStandardMaterial({ color: 0x354c43, roughness: 1 });
  const moss = new THREE.MeshStandardMaterial({ color: 0x345d42, roughness: 1 });
  const wood = new THREE.MeshStandardMaterial({ color: 0x63432b, roughness: 0.92 });
  const coinMaterial = new THREE.MeshStandardMaterial({ color: 0xffc65b, metalness: 0.72, roughness: 0.26, emissive: 0x89500c, emissiveIntensity: 0.22 });

  // Atmospheric temple silhouettes at the edge of the playable space.
  const distantTemple = new THREE.Group();
  for (const side of [-1, 1]) {
    const baseX = side * 19;
    for (let i = 0; i < 4; i += 1) {
      addBox(distantTemple, new THREE.BoxGeometry(2.2, 12 + (i % 2) * 3, 2.2), darkStone, [baseX + (i - 1.5) * 2.4, 5.5, -49 - i * 8]);
    }
    addBox(distantTemple, new THREE.BoxGeometry(13, 1.4, 3), darkStone, [baseX, 12, -54]);
  }
  scene.add(distantTemple);

  const segments = [];
  for (let i = 0; i < SEGMENT_COUNT; i += 1) {
    const segment = createTempleSegment(stone, darkStone, moss, wood, i);
    segment.position.z = 18 - i * SEGMENT_LENGTH;
    scene.add(segment);
    segments.push(segment);
  }

  // A large stone arch makes the first stretch feel like entering a forgotten place.
  const entryArch = new THREE.Group();
  addBox(entryArch, new THREE.BoxGeometry(0.9, 7.4, 0.95), stone, [-4.45, 3.4, -20]);
  addBox(entryArch, new THREE.BoxGeometry(0.9, 7.4, 0.95), stone, [4.45, 3.4, -20]);
  addBox(entryArch, new THREE.BoxGeometry(9.8, 0.95, 1.25), stone, [0, 7.0, -20]);
  addBox(entryArch, new THREE.BoxGeometry(10.5, 0.25, 1.5), moss, [0, 6.48, -20]);
  scene.add(entryArch);

  const player = createRunnerCharacter(options.characterId || 'aya');
  player.position.set(0, 0, PLAYER_Z);
  scene.add(player);

  const objects = [];
  let phase = 'ready';
  let frameId = 0;
  let lastTime = 0;
  let elapsed = 0;
  let score = 0;
  let coins = 0;
  let speed = 17;
  let lane = 1;
  let laneTarget = 1;
  let jumpVelocity = 0;
  let jumpHeight = 0;
  let slideTimer = 0;
  let spawnDistance = 22;
  let nextForkDistance = 520;
  let statsTimer = 0;
  let distance = 0;
  let visualClock = 0;
  let currentBest = Number.parseInt(localStorage.getItem('relic-rush-best') || '0', 10) || 0;
  let audioContext = null;
  function tone(frequency, duration = 0.09, wave = 'sine', volume = 0.035) {
    if (!options.soundEnabled) return;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      audioContext ||= new AudioContextClass();
      if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = wave;
      oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
      gain.gain.setValueAtTime(volume, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + duration);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start();
      oscillator.stop(audioContext.currentTime + duration);
    } catch { /* audio is optional; gameplay must continue without it */ }
  }
  let shieldCharges = 0;
  let magnetTimer = 0;
  let doubleTimer = 0;
  let powerupsCollected = 0;

  const resize = () => {
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  resize();

  function removeObject(entity) {
    scene.remove(entity.root);
    entity.root.traverse((node) => {
      if (node.geometry && node.geometry !== undefined) {
        // Shared geometries/materials are retained for the run; only detach the nodes.
      }
    });
  }

  function spawnRow(z) {
    const obstacleCount = Math.random() > 0.66 ? 2 : 1;
    const blocked = [];
    while (blocked.length < obstacleCount) {
      const index = Math.floor(Math.random() * 3);
      if (!blocked.includes(index)) blocked.push(index);
    }

    blocked.forEach((laneIndex) => {
      const type = pick(['pillar', 'barrier', 'overhead', 'gap', 'spikes']);
      const root = createObstacle(type, stone, darkStone, wood, moss);
      root.position.set(LANES[laneIndex], 0, z + rand(-0.6, 0.6));
      scene.add(root);
      objects.push({ root, type, lane: laneIndex, collected: false });
    });

    const safeLanes = [0, 1, 2].filter((laneIndex) => !blocked.includes(laneIndex));
    const coinLane = pick(safeLanes);
    const coinCount = Math.random() > 0.4 ? 5 : 3;
    for (let i = 0; i < coinCount; i += 1) {
      const root = createCoin(coinMaterial);
      root.position.set(LANES[coinLane], 1.35 + (i % 2) * 0.12, z - 2 - i * 1.35);
      scene.add(root);
      objects.push({ root, type: 'coin', lane: coinLane, collected: false });
    }

    if (Math.random() > 0.72) {
      const bonusLane = safeLanes.length > 1 ? pick(safeLanes.filter((n) => n !== coinLane)) : coinLane;
      const root = createCoin(coinMaterial);
      root.scale.setScalar(1.55);
      root.position.set(LANES[bonusLane], 2.35, z - 11);
      scene.add(root);
      objects.push({ root, type: 'relic', lane: bonusLane, collected: false });
    }
    if (Math.random() > 0.84) {
      const powerLane = pick(safeLanes);
      const powerType = pick(['shield', 'magnet', 'double']);
      const root = createPowerup(powerType);
      root.position.set(LANES[powerLane], 1.55, z - 8);
      scene.add(root);
      objects.push({ root, type: 'powerup', powerType, lane: powerLane, collected: false });
    }
  }

  function clearObjects() {
    for (const entity of objects) removeObject(entity);
    objects.length = 0;
  }

  function emitStats(force = false) {
    if (force || statsTimer > 0.12) {
      statsTimer = 0;
      handlers.onStats?.({ score: Math.floor(score), coins, distance: Math.floor(distance), speed: Math.floor(speed), best: currentBest, powerupsCollected, activePowerups: [shieldCharges ? 'SHIELD' : null, magnetTimer > 0 ? 'MAGNET' : null, doubleTimer > 0 ? 'DOUBLE RELICS' : null].filter(Boolean) });
    }
  }

  function endRun() {
    if (phase !== 'running') return;
    phase = 'over';
    currentBest = Math.max(currentBest, Math.floor(score));
    localStorage.setItem('relic-rush-best', String(currentBest));
    const result = { score: Math.floor(score), coins, distance: Math.floor(distance), best: currentBest, powerupsCollected };
    emitStats(true);
    handlers.onGameOver?.(result);
  }

  function moveLeft() {
    if (phase !== 'running') return;
    laneTarget = clamp(laneTarget - 1, 0, 2);
  }
  function moveRight() {
    if (phase !== 'running') return;
    laneTarget = clamp(laneTarget + 1, 0, 2);
  }
  function jump() {
    if (phase !== 'running' || jumpHeight > 0.05 || slideTimer > 0) return;
    jumpVelocity = 9.4;
    tone(420, 0.1, 'triangle', 0.025);
  }
  function slide() {
    if (phase !== 'running' || slideTimer > 0 || jumpHeight > 0.2) return;
    slideTimer = 0.82;
    tone(185, 0.12, 'sawtooth', 0.018);
  }

  function onKeyDown(event) {
    const key = event.key.toLowerCase();
    if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' '].includes(key)) event.preventDefault();
    if ((phase === 'ready' || phase === 'over') && (key === ' ' || key === 'enter')) { start(); return; }
    if (phase === 'paused' && (key === ' ' || key === 'enter')) { resume(); return; }
    if (key === 'arrowleft' || key === 'a') moveLeft();
    if (key === 'arrowright' || key === 'd') moveRight();
    if (key === 'arrowup' || key === 'w' || key === ' ') jump();
    if (key === 'arrowdown' || key === 's') slide();
    if (key === 'escape' && phase === 'running') pause();
  }
  window.addEventListener('keydown', onKeyDown, { passive: false });

  function start() {
    clearObjects();
    phase = 'running';
    elapsed = 0;
    distance = 0;
    score = 0;
    coins = 0;
    speed = 17;
    lane = 1;
    laneTarget = 1;
    jumpHeight = 0;
    jumpVelocity = 0;
    slideTimer = 0;
    shieldCharges = 0;
    magnetTimer = 0;
    doubleTimer = 0;
    powerupsCollected = 0;
    spawnDistance = 23;
    nextForkDistance = 520;
    statsTimer = 0;
    lastTime = 0;
    player.position.set(0, 0, PLAYER_Z);
    player.scale.set(1, 1, 1);
    emitStats(true);
    handlers.onPhase?.('running');
  }

  function pause() {
    if (phase !== 'running') return;
    phase = 'paused';
    handlers.onPhase?.('paused');
  }

  function resume() {
    if (phase !== 'paused') return;
    phase = 'running';
    lastTime = 0;
    handlers.onPhase?.('running');
  }

  function animate(now) {
    frameId = requestAnimationFrame(animate);
    const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.04) : 0;
    lastTime = now;
    visualClock += dt;

    for (const segment of segments) {
      if (phase === 'running') segment.position.z += speed * dt;
      if (segment.position.z > 45) {
        const minZ = Math.min(...segments.map((entry) => entry.position.z));
        segment.position.z = minZ - SEGMENT_LENGTH;
      }
      segment.traverse((node) => {
        if (node.userData.flicker) {
          const flicker = Math.sin(visualClock * 7 + node.userData.flicker) * 0.045;
          node.scale.set(1 + flicker, 1 + Math.abs(flicker), 1 + flicker);
        }
      });
    }

    if (phase === 'running') {
      elapsed += dt;
      entryArch.position.z += speed * dt;
      if (entryArch.position.z > 45) entryArch.position.z = -190;
      distance += speed * dt * 0.9;
      speed = Math.min(17 + distance * 0.018, 34);
      score += speed * dt * 1.15;
      statsTimer += dt;
      spawnDistance += speed * dt;
      while (spawnDistance > 15.5) {
        spawnRow(-112 - rand(0, 13));
        spawnDistance -= rand(14, 19);
      }
      if (distance >= nextForkDistance) {
        const root = createForkMarker(stone, darkStone, moss);
        root.position.z = -142;
        scene.add(root);
        objects.push({ root, type: 'fork', lane: 1, collected: false });
        nextForkDistance += rand(650, 900);
      }

      lane += (laneTarget - lane) * Math.min(1, dt * 12);
      player.position.x = LANES[0] + lane * 2.35;

      if (jumpVelocity !== 0 || jumpHeight > 0) {
        jumpHeight += jumpVelocity * dt;
        jumpVelocity -= 23 * dt;
        if (jumpHeight <= 0) {
          jumpHeight = 0;
          jumpVelocity = 0;
        }
      }
      if (slideTimer > 0) slideTimer = Math.max(0, slideTimer - dt);
      magnetTimer = Math.max(0, magnetTimer - dt);
      doubleTimer = Math.max(0, doubleTimer - dt);
      player.position.y = jumpHeight;
      const isSliding = slideTimer > 0;
      player.scale.y = isSliding ? 0.58 : 1;
      player.position.y += isSliding ? -0.02 : 0;
      player.rotation.z = (laneTarget - lane) * 0.08;
      const runWave = Math.sin(elapsed * 13.5);
      const parts = player.userData;
      parts.leftLeg.rotation.x = runWave * 0.72;
      parts.rightLeg.rotation.x = -runWave * 0.72;
      parts.leftArm.rotation.x = -runWave * 0.62;
      parts.rightArm.rotation.x = runWave * 0.62;
      parts.leftHand.position.y = 0.95 + runWave * 0.06;
      parts.rightHand.position.y = 0.95 - runWave * 0.06;
      parts.torso.rotation.z = Math.sin(elapsed * 6.75) * 0.025;
      parts.shadow.scale.setScalar(1 - jumpHeight * 0.11);
      parts.shadow.material.opacity = Math.max(0.15, 0.38 - jumpHeight * 0.08);

      for (let i = objects.length - 1; i >= 0; i -= 1) {
        const entity = objects[i];
        entity.root.position.z += speed * dt;
        if (entity.type === 'coin' || entity.type === 'relic' || entity.type === 'powerup') {
          entity.root.rotation.y += dt * (entity.type === 'powerup' ? 1.8 : 2.6);
          entity.root.position.y += Math.sin(elapsed * 4 + i) * dt * 0.08;
          if (entity.type === 'powerup') entity.root.rotation.z += dt * 0.7;
        }

        const zDistance = Math.abs(entity.root.position.z - PLAYER_Z);
        if (!entity.collected && entity.type === 'fork' && zDistance < 1.8) {
          const chosenLane = Math.round(clamp((player.position.x - LANES[0]) / 2.35, 0, 2));
          const route = chosenLane === 0 ? 'VINE TRAIL' : chosenLane === 2 ? 'SUN VAULT' : 'TEMPLE ROAD';
          if (chosenLane !== 1) {
            const bonus = chosenLane === 0 ? 4 : 6;
            coins += bonus;
            score += 180;
            tone(chosenLane === 0 ? 620 : 820, 0.18, 'triangle', 0.035);
          }
          handlers.onRoute?.({ route, bonus: chosenLane === 1 ? 0 : (chosenLane === 0 ? 4 : 6) });
          scene.remove(entity.root);
          objects.splice(i, 1);
          continue;
        }
        const laneDistance = Math.abs(player.position.x - LANES[entity.lane]);
        const magnetCatch = magnetTimer > 0 && (entity.type === 'coin' || entity.type === 'relic') && zDistance < 4.6 && laneDistance < 5.6;
        const contact = (laneDistance < 0.82 && zDistance < 0.95) || magnetCatch;
        if (!entity.collected && contact) {
          if (entity.type === 'coin' || entity.type === 'relic') {
            entity.collected = true;
            const multiplier = doubleTimer > 0 ? 2 : 1;
            coins += (entity.type === 'relic' ? 5 : 1) * multiplier;
            score += (entity.type === 'relic' ? 130 : 25) * multiplier;
            if (entity.type === 'relic' || coins % 4 === 0) tone(entity.type === 'relic' ? 920 : 680, 0.075, 'sine', 0.025);
            scene.remove(entity.root);
            objects.splice(i, 1);
            continue;
          }
          if (entity.type === 'powerup') {
            if (entity.powerType === 'shield') shieldCharges = 1;
            if (entity.powerType === 'magnet') magnetTimer = 8;
            if (entity.powerType === 'double') doubleTimer = 8;
            powerupsCollected += 1;
            score += 50;
            tone(520, 0.17, 'triangle', 0.04);
            tone(780, 0.22, 'sine', 0.025);
            scene.remove(entity.root);
            objects.splice(i, 1);
            continue;
          }
          const jumpedHighEnough = jumpHeight > 1.05;
          const slidUnder = slideTimer > 0.08;
          const passedBarrier = entity.type === 'barrier' && jumpedHighEnough;
          const passedGap = entity.type === 'gap' && jumpHeight > 0.92;
          const passedSpikes = entity.type === 'spikes' && jumpHeight > 0.82;
          const passedOverhead = entity.type === 'overhead' && slidUnder;
          if (!(passedBarrier || passedGap || passedSpikes || passedOverhead)) {
            if (shieldCharges > 0) {
              shieldCharges = 0;
              tone(300, 0.18, 'square', 0.035);
              scene.remove(entity.root);
              objects.splice(i, 1);
              continue;
            }
            tone(110, 0.35, 'sawtooth', 0.05);
            endRun();
            break;
          }
        }

        if (entity.root.position.z > 17) {
          removeObject(entity);
          objects.splice(i, 1);
        }
      }

      emitStats();
    } else {
      // Gentle idle movement keeps the title screen alive before the first run.
      player.position.y = Math.sin(visualClock * 1.5) * 0.025;
      player.rotation.y = Math.sin(visualClock * 0.6) * 0.035;
      if (phase === 'ready') {
        const sway = Math.sin(visualClock * 2.2);
        player.userData.leftArm.rotation.x = sway * 0.08;
        player.userData.rightArm.rotation.x = -sway * 0.08;
      }
    }

    renderer.render(scene, camera);
  }

  frameId = requestAnimationFrame(animate);

  return {
    start,
    pause,
    resume,
    moveLeft,
    moveRight,
    jump,
    slide,
    getPhase: () => phase,
    getBest: () => currentBest,
    dispose() {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      clearObjects();
      renderer.dispose();
      stoneTexture.dispose();
      if (audioContext) audioContext.close().catch(() => {});
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    },
  };
}
