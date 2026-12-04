import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { getCharacter } from './characters.js';

// Quaternius Toon Shooter Game Kit. Models and animations are released under CC0 1.0.
const ASSET_ROOT = 'https://touhid-hz.github.io/shooter-asset-library/';
const MODEL_PATHS = {
  aya: 'assets/characters/q-toonshooter-runner-casual-female.glb',
  tariq: 'assets/characters/q-toonshooter-u-casual-male.glb',
  amara: 'assets/characters/q-toonshooter-u-elf.glb',
  kato: 'assets/characters/q-toonshooter-u-worker-male.glb',
  nia: 'assets/characters/q-toonshooter-runner-casual-female.glb',
  duma: 'assets/characters/q-toonshooter-u-cowboy-male.glb',
  zuri: 'assets/characters/q-toonshooter-character-hazmat.glb',
  idris: 'assets/characters/q-toonshooter-character-soldier.glb',
};
const loader = new GLTFLoader();
const modelCache = new Map();
const modelFor = (id) => MODEL_PATHS[id] || MODEL_PATHS.aya;

function loadModel(path) {
  if (!modelCache.has(path)) modelCache.set(path, loader.loadAsync(ASSET_ROOT + path));
  return modelCache.get(path);
}

export function getCharacterAssetPreview(id = 'aya') {
  const file = modelFor(id).split('/').pop().replace(/\\.glb$/, '.png');
  return ASSET_ROOT + 'previews/characters/' + file;
}

function tintCharacter(root, palette) {
  root.traverse((node) => {
    if (!node.isMesh || !node.material) return;
    node.castShadow = true;
    node.receiveShadow = true;
    const materials = Array.isArray(node.material) ? node.material : [node.material];
    const recolored = materials.map((source) => {
      const material = source.clone();
      const label = `${node.name || ''} ${source.name || ''}`.toLowerCase();
      let color = null;
      if (/skin|face|body/.test(label)) color = palette.skin;
      else if (/hair|brow/.test(label)) color = palette.hair;
      else if (/pant|trouser|short/.test(label)) color = palette.trousers;
      else if (/shoe|boot/.test(label)) color = palette.boots;
      else if (/belt|bag|pack|strap/.test(label)) color = palette.leather;
      else if (/scarf|band|hat|accessory/.test(label)) color = palette.accent;
      else if (/shirt|top|jacket|hood|cloth|torso/.test(label)) color = palette.outfit;
      if (color != null && material.color) material.color.setHex(color);
      return material;
    });
    node.material = Array.isArray(node.material) ? recolored : recolored[0];
  });
}

function findClip(clips, words) {
  const normalized = clips.map((clip) => ({ clip, name: clip.name.toLowerCase().replace(/[^a-z]/g, '') }));
  for (const word of words) {
    const match = normalized.find((entry) => entry.name.includes(word));
    if (match) return match.clip;
  }
  return null;
}

export async function createStyledCharacter(characterId = 'aya', height = 2.42) {
  const gltf = await loadModel(modelFor(characterId));
  const root = SkeletonUtils.clone(gltf.scene);
  tintCharacter(root, getCharacter(characterId));
  const bounds = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  bounds.getSize(size);
  const scale = height / Math.max(0.001, size.y);
  root.scale.setScalar(scale);
  root.position.y = -bounds.min.y * scale;
  const holder = new THREE.Group();
  holder.add(root);
  const mixer = new THREE.AnimationMixer(root);
  const clips = gltf.animations || [];
  const runClip = findClip(clips, ['run', 'running', 'sprint', 'jog']);
  const idleClip = findClip(clips, ['idle', 'standing']);
  const jumpClip = findClip(clips, ['jump', 'leap']);
  const slideClip = findClip(clips, ['slide', 'crouch']);
  let currentAction = null;
  let currentName = '';
  const play = (name, { fade = 0.16, once = false, speed = 1 } = {}) => {
    const clip = name === 'run' ? runClip : name === 'jump' ? jumpClip : name === 'slide' ? slideClip : idleClip;
    if (!clip) return false;
    if (currentName === name && currentAction) { currentAction.timeScale = speed; return true; }
    const action = mixer.clipAction(clip);
    action.reset();
    action.timeScale = speed;
    action.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity);
    action.clampWhenFinished = once;
    action.play();
    if (currentAction && currentAction !== action) action.crossFadeFrom(currentAction, fade, false);
    currentAction = action;
    currentName = name;
    return true;
  };
  play('idle', { fade: 0.01 });
  return {
    holder,
    mixer,
    play,
    update: (dt) => mixer.update(dt),
    dispose: () => {
      mixer.stopAllAction();
      holder.traverse((node) => {
        if (node.isMesh) {
          for (const material of (Array.isArray(node.material) ? node.material : [node.material])) material?.dispose?.();
        }
      });
      holder.removeFromParent();
    },
    get availableAnimations() { return { run: Boolean(runClip), idle: Boolean(idleClip), jump: Boolean(jumpClip), slide: Boolean(slideClip) }; },
  };
}
