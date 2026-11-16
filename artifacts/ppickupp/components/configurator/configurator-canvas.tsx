'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { disposePoer, loadPoer, type PoerModel } from './poer-model';
import styles from './studio.module.css';
import {
  configuratorOptionMap,
  type ConfiguratorGeometry,
} from '@/lib/configurator';

/* ------------------------------------------------------------------ */
/*  Константы геометрии                                                */
/* ------------------------------------------------------------------ */

const BODY_W = 1.86;
const BED_FRONT = -0.88;
const BED_BACK = -2.55;
const BED_LEN = BED_FRONT - BED_BACK;
const BED_CENTER = (BED_FRONT + BED_BACK) / 2;

const FLOOR_Y = 0.85;
const WALL_TOP = 1.28;

const WHEEL_R = 0.352;
const AXLE_FRONT = 1.747;
const AXLE_REAR = -1.494;
const TRACK = 0.9;

export type ConfiguratorCanvasProps = {
  /** id выбранных позиций каталога. */
  selectedIds: string[];
  /** HEX цвета покраски кузова. */
  paintColor: string;
  /** Изменение числа сбрасывает камеру в исходный ракурс. */
  resetSignal?: number;
};

/* ------------------------------------------------------------------ */
/*  Материалы                                                          */
/* ------------------------------------------------------------------ */

type Mats = {
  body: THREE.MeshPhysicalMaterial;
  dark: THREE.MeshStandardMaterial;
  darker: THREE.MeshStandardMaterial;
  rubber: THREE.MeshStandardMaterial;
  glass: THREE.MeshStandardMaterial;
  chrome: THREE.MeshStandardMaterial;
  alloy: THREE.MeshStandardMaterial;
  steel: THREE.MeshStandardMaterial;
  amber: THREE.MeshStandardMaterial;
  amberGlow: THREE.MeshStandardMaterial;
  lamp: THREE.MeshStandardMaterial;
  lightBody: THREE.MeshStandardMaterial;
};

function createMats(paintColor: string): Mats {
  return {
    body: new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(paintColor),
      roughness: 0.26,
      metalness: 0.48,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.15,
    }),
    dark: new THREE.MeshStandardMaterial({
      color: 0x3a4147,
      roughness: 0.55,
      metalness: 0.35,
      envMapIntensity: 0.9,
    }),
    darker: new THREE.MeshStandardMaterial({
      color: 0x22272b,
      roughness: 0.72,
      metalness: 0.25,
      envMapIntensity: 0.8,
    }),
    rubber: new THREE.MeshStandardMaterial({
      color: 0x1a1d1f,
      roughness: 0.92,
      metalness: 0.04,
      envMapIntensity: 0.6,
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0x17232c,
      roughness: 0.06,
      metalness: 0.1,
      transparent: true,
      opacity: 0.87,
      transmission: 0.12,
      envMapIntensity: 1.6,
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: 0xdfe6ec,
      roughness: 0.1,
      metalness: 1,
      envMapIntensity: 1.5,
    }),
    alloy: new THREE.MeshStandardMaterial({
      color: 0x4c555d,
      roughness: 0.3,
      metalness: 0.85,
      envMapIntensity: 1.2,
    }),
    steel: new THREE.MeshStandardMaterial({
      color: 0x8a949c,
      roughness: 0.42,
      metalness: 0.8,
      envMapIntensity: 1.15,
    }),
    amber: new THREE.MeshStandardMaterial({
      color: 0x8c526f,
      roughness: 0.3,
      metalness: 0.35,
      envMapIntensity: 1.2,
    }),
    amberGlow: new THREE.MeshStandardMaterial({
      color: 0xffb545,
      emissive: 0xd97605,
      emissiveIntensity: 1.5,
      roughness: 0.3,
      metalness: 0.2,
    }),
    lamp: new THREE.MeshStandardMaterial({
      color: 0xfff3dc,
      emissive: 0xffe6b0,
      emissiveIntensity: 0.18,
      roughness: 0.12,
      metalness: 0.1,
    }),
    lightBody: new THREE.MeshStandardMaterial({
      color: 0x424a51,
      roughness: 0.45,
      metalness: 0.62,
      envMapIntensity: 1.1,
    }),
  };
}

/* ------------------------------------------------------------------ */
/*  Хелперы геометрии                                                   */
/* ------------------------------------------------------------------ */

type Vec3 = [number, number, number];

function mesh(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  pos: Vec3 = [0, 0, 0],
  rot: Vec3 = [0, 0, 0],
) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(pos[0], pos[1], pos[2]);
  m.rotation.set(rot[0], rot[1], rot[2]);
  parent.add(m);
  return m;
}

function box(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  pos: Vec3 = [0, 0, 0],
  rot: Vec3 = [0, 0, 0],
) {
  return mesh(parent, new THREE.BoxGeometry(w, h, d), mat, pos, rot);
}

/** Цилиндр с осью вдоль Z. */
function tubeZ(
  parent: THREE.Object3D,
  rTop: number,
  rBottom: number,
  len: number,
  seg: number,
  mat: THREE.Material,
  pos: Vec3 = [0, 0, 0],
) {
  const g = new THREE.CylinderGeometry(rTop, rBottom, len, seg);
  g.rotateX(Math.PI / 2);
  return mesh(parent, g, mat, pos);
}

/** Цилиндр с осью вдоль X. */
function tubeX(
  parent: THREE.Object3D,
  rTop: number,
  rBottom: number,
  len: number,
  seg: number,
  mat: THREE.Material,
  pos: Vec3 = [0, 0, 0],
  rot: Vec3 = [0, 0, 0],
) {
  const g = new THREE.CylinderGeometry(rTop, rBottom, len, seg);
  g.rotateZ(Math.PI / 2);
  return mesh(parent, g, mat, pos, rot);
}

/* ------------------------------------------------------------------ */
/*  Колёса                                                             */
/* ------------------------------------------------------------------ */

function buildWheel(mats: Mats, style: ConfiguratorGeometry) {
  const g = new THREE.Group();
  const offroad = style === 'wheel-offroad';
  const rimRadius = offroad ? 0.224 : 0.26;
  const profile = [
    [rimRadius, -0.14], [0.29, -0.165], [0.33, -0.13],
    [WHEEL_R, -0.085], [WHEEL_R, 0.085], [0.33, 0.13],
    [0.29, 0.165], [rimRadius, 0.14], [rimRadius, -0.14],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const tire = new THREE.LatheGeometry(profile, 48);
  tire.rotateX(Math.PI / 2);
  mesh(g, tire, mats.rubber);
  // An open tyre profile leaves the spokes visible rather than covering
  // the wheel face with a solid cylinder.
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    box(g, offroad ? 0.045 : 0.028, 0.016, 0.25, mats.darker, [
      Math.cos(a) * (WHEEL_R - 0.01),
      Math.sin(a) * (WHEEL_R - 0.01),
      0,
    ]).rotation.z = a - Math.PI / 2;
  }
  const metal = offroad ? mats.alloy : mats.chrome;
  for (const side of [-1, 1]) {
    mesh(g, new THREE.TorusGeometry(rimRadius, 0.014, 8, 48), metal, [0, 0, side * 0.15]);
    tubeZ(g, rimRadius * 0.78, rimRadius * 0.78, 0.018, 32, mats.darker, [0, 0, side * 0.105]);
    const count = offroad ? 6 : 10;
    for (let i = 0; i < count; i++) {
      const angle = i / count * Math.PI * 2;
      const radius = (rimRadius + 0.05) / 2;
      box(g, offroad ? 0.06 : 0.026, rimRadius - 0.04, 0.035, metal,
        [Math.cos(angle) * radius, Math.sin(angle) * radius, side * 0.15],
        [0, 0, angle - Math.PI / 2]);
    }
    tubeZ(g, 0.06, 0.06, 0.035, 20, metal, [0, 0, side * 0.17]);
    for (let i = 0; i < 6; i++) {
      const angle = i / 6 * Math.PI * 2;
      tubeZ(g, 0.008, 0.008, 0.012, 6, mats.chrome,
        [Math.cos(angle) * 0.041, Math.sin(angle) * 0.041, side * 0.193]);
    }
  }

  return g;
}

function buildWheels(mats: Mats, style: ConfiguratorGeometry) {
  const g = new THREE.Group();
  for (const ax of [AXLE_FRONT, AXLE_REAR]) {
    for (const side of [1, -1]) {
      const w = buildWheel(mats, style);
      w.position.set(ax, WHEEL_R, side * TRACK);
      g.add(w);
    }
  }
  return g;
}

/* ------------------------------------------------------------------ */
/*  Оснащение кузова: роллета / кунг / крышка                          */
/* ------------------------------------------------------------------ */

function buildBedAttachment(mats: Mats, kind: ConfiguratorGeometry | null) {
  const g = new THREE.Group();
  if (!kind) return g;

  if (kind === 'roller-electric' || kind === 'roller-mech') {
    const electric = kind === 'roller-electric';
    // Roller cassette sits against the cab; closed slats run across the bed.
    box(g, 0.22, 0.12, BODY_W - 0.18, electric ? mats.alloy : mats.dark, [
      BED_FRONT - 0.1,
      WALL_TOP + 0.04,
      0,
    ]);
    const slats = electric ? 24 : 20;
    const step = (BED_LEN - 0.12) / slats;
    for (let i = 0; i < slats; i++) {
      box(g, step - 0.006, 0.035, BODY_W - 0.2, electric ? mats.alloy : mats.dark, [
        BED_BACK + 0.06 + step * (i + 0.5),
        WALL_TOP + 0.025,
        0,
      ]);
    }
    if (electric) {
      box(g, 0.04, 0.02, 0.12, mats.lamp, [BED_FRONT - 0.24, WALL_TOP + 0.055, 0.62]);
    }
  } else if (kind === 'canopy-exp' || kind === 'canopy-tour') {
    const exp = kind === 'canopy-exp';
    const h = exp ? 0.69 : 0.56;
    const bodyMat = exp ? mats.body : mats.steel;

    // корпус кунга
    box(g, BED_LEN - 0.06, h, BODY_W + 0.08, bodyMat, [
      BED_CENTER,
      WALL_TOP + h / 2,
      0,
    ]);
    // скат крыши
    box(g, BED_LEN - 0.04, 0.06, BODY_W - 0.04, bodyMat, [
      BED_CENTER,
      WALL_TOP + h + 0.01,
      0,
    ]);
    // окна по бортам
    for (const side of [1, -1]) {
      box(g, BED_LEN - 0.44, exp ? 0.44 : 0.34, 0.05, mats.glass, [
        BED_CENTER,
        WALL_TOP + h * 0.56,
        side * 0.97,
      ]);
    }
    // заднее окно
    box(g, 0.05, exp ? 0.42 : 0.32, BODY_W - 0.5, mats.glass, [
      BED_BACK + 0.02,
      WALL_TOP + h * 0.56,
      0,
    ]);
    if (exp) {
      // люк и рейлинг
      box(g, 0.74, 0.07, 0.74, mats.dark, [BED_CENTER + 0.2, WALL_TOP + h + 0.07, 0]);
      box(g, BED_LEN - 0.12, 0.05, 0.06, mats.steel, [
        BED_CENTER,
        WALL_TOP + h + 0.12,
        0.62,
      ]);
      box(g, BED_LEN - 0.12, 0.05, 0.06, mats.steel, [
        BED_CENTER,
        WALL_TOP + h + 0.12,
        -0.62,
      ]);
      // прожектор на кунге
      tubeZ(g, 0.09, 0.09, 0.1, 14, mats.lamp, [
        BED_BACK + 0.12,
        WALL_TOP + h + 0.16,
        0.32,
      ]);
    }
  } else if (
    kind === 'cover-3' ||
    kind === 'cover-4' ||
    kind === 'cover-5'
  ) {
    const sections = kind === 'cover-3' ? 3 : kind === 'cover-4' ? 4 : 5;
    const segLen = (BED_LEN - 0.12) / sections;
    for (let i = 0; i < sections; i++) {
      const x = BED_BACK + 0.06 + segLen * (i + 0.5);
      // секция
      box(g, segLen - 0.04, 0.08, BODY_W + 0.06, mats.alloy, [
        x,
        WALL_TOP + 0.05,
        0,
      ]);
      // вставка
      box(g, segLen - 0.12, 0.05, BODY_W - 0.34, mats.chrome, [
        x,
        WALL_TOP + 0.11,
        0,
      ]);
      // запор
      box(g, 0.06, 0.05, 0.1, mats.amber, [x, WALL_TOP + 0.01, 0.72]);
    }
    // продольная балка
    box(g, BED_LEN - 0.24, 0.04, 0.08, mats.steel, [BED_CENTER, WALL_TOP + 0.12, 0]);
  }

  return g;
}

/* ------------------------------------------------------------------ */
/*  Дуги                                                                */
/* ------------------------------------------------------------------ */

function buildBar(mats: Mats, kind: ConfiguratorGeometry | null) {
  const g = new THREE.Group();
  if (!kind) return g;

  const exp = kind === 'bar-exp';
  const r = exp ? 0.07 : 0.055;
  const mat = exp ? mats.steel : mats.chrome;
  const top = exp ? 1.99 : 1.88;
  const base = 1.0;

  for (const side of [1, -1]) {
    // стойка
    const post = new THREE.CylinderGeometry(r, r, top - base, 14);
    mesh(g, post, mat, [BED_FRONT - 0.12, (top + base) / 2, side * 0.72]);
    // раскос к полу кузова
    tubeX(g, r * 0.75, r * 0.75, 0.75, 10, mat, [BED_FRONT - 0.38, 1.5, side * 0.72], [0, 0, 0.52]);
  }
  // верхняя поперечина
  tubeZ(g, r, r, 1.44, 14, mat, [BED_FRONT - 0.12, top, 0]);

  if (exp) {
    // площадка под ящики
    box(g, 0.8, 0.06, 1.5, mats.steel, [BED_FRONT - 0.35, top + 0.05, 0]);
    // прожекторы
    for (const side of [1, -1]) {
      const lamp = new THREE.CylinderGeometry(0.11, 0.13, 0.16, 16);
      mesh(g, lamp, mats.dark, [BED_FRONT - 0.12, top + 0.16, side * 0.48]);
      const lens = new THREE.CylinderGeometry(0.1, 0.1, 0.03, 16);
      mesh(g, lens, mats.lamp, [BED_FRONT - 0.12, top + 0.25, side * 0.48]);
    }
    // растяжки назад
    for (const side of [1, -1]) {
      tubeX(g, r * 0.55, r * 0.55, 0.8, 8, mat, [BED_FRONT - 0.55, 1.5, side * 0.68], [0, 0, -0.48]);
    }
  } else {
    // хромированная дуга с поперечкой
    box(g, 0.06, 0.06, 1.4, mat, [BED_FRONT - 0.12, top - 0.2, 0]);
    box(g, 0.6, 0.05, 0.05, mat, [BED_FRONT - 0.35, top - 0.02, 0]);
  }

  return g;
}

/* ------------------------------------------------------------------ */
/*  Оборудование                                                       */
/* ------------------------------------------------------------------ */

function buildEquipment(mats: Mats, keys: Set<ConfiguratorGeometry>) {
  const g = new THREE.Group();

  if (keys.has('winch')) {
    // лебёдка на переднем бампере
    tubeZ(g, 0.12, 0.12, 0.54, 20, mats.darker, [2.7, 0.56, 0]);
    tubeZ(g, 0.08, 0.08, 0.58, 16, mats.steel, [2.73, 0.56, 0]);
    box(g, 0.12, 0.16, 0.16, mats.amber, [2.73, 0.56, 0.36]);
    box(g, 0.16, 0.1, 0.52, mats.dark, [2.72, 0.45, 0]);
  }

  if (keys.has('lightbar')) {
    // балка на крышу кабины
    box(g, 0.16, 0.11, 1.42, mats.lightBody, [0.64, 1.91, 0]);
    box(g, 0.03, 0.07, 1.32, mats.lamp, [0.73, 1.92, 0]);
    for (const side of [1, -1]) {
      box(g, 0.07, 0.12, 0.07, mats.dark, [0.64, 1.85, side * 0.44]);
    }
  }

  if (keys.has('steps')) {
    // боковые пороги
    for (const side of [1, -1]) {
      box(g, 2.0, 0.08, 0.22, mats.dark, [0.2, 0.36, side * 0.98]);
      box(g, 2.0, 0.025, 0.16, mats.steel, [0.2, 0.41, side * 0.98]);
      for (const x of [-0.55, 0.95]) {
        box(g, 0.08, 0.15, 0.18, mats.dark, [x, 0.43, side * 0.94]);
      }
    }
  }

  if (keys.has('skid')) {
    // защита днища
    box(g, 1.05, 0.04, 1.42, mats.alloy, [1.8, 0.28, 0]);
    box(g, 0.75, 0.04, 1.42, mats.alloy, [-1.5, 0.28, 0]);
  }

  if (keys.has('towbar')) {
    // фаркоп
    box(g, 0.44, 0.09, 0.09, mats.dark, [-2.7, 0.42, 0]);
    const ball = new THREE.SphereGeometry(0.075, 14, 10);
    mesh(g, ball, mats.chrome, [-2.9, 0.48, 0]);
    box(g, 0.1, 0.14, 0.1, mats.dark, [-2.88, 0.4, 0]);
  }

  return g;
}

/* ------------------------------------------------------------------ */
/*  Утилиты                                                             */
/* ------------------------------------------------------------------ */

/** Очищает содержимое контейнера и освобождает геометрию. */
function clearGroup(host: THREE.Group) {
  for (const child of [...host.children]) {
    child.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
    });
    host.remove(child);
  }
}

/** Радиальный градиент — мягкая «подложка» под кузовом. */
function makeGroundTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(
      size / 2,
      size / 2,
      10,
      size / 2,
      size / 2,
      size / 2,
    );
    g.addColorStop(0, 'rgba(0,0,0,0.55)');
    g.addColorStop(0.55, 'rgba(0,0,0,0.22)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Читает начальный ракурс из query-параметров (для отладки и превью).
 * r — множитель приближения: 1 — камера ровно по габаритам модели.
 */
function readInitialView() {
  const fallback = { az: 0.62, el: 0.26, r: 1 };
  if (typeof window === 'undefined') return fallback;
  const p = new URLSearchParams(window.location.search);
  const num = (key: string) => {
    const raw = p.get(key);
    if (raw === null) return null;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  };
  const az = num('az');
  const el = num('el');
  const r = num('r');
  return {
    az: az ?? fallback.az,
    el: el ?? fallback.el,
    r: r ?? fallback.r,
  };
}

/* ------------------------------------------------------------------ */
/*  Сцена                                                               */
/* ------------------------------------------------------------------ */

type SceneHandle = {
  camera: THREE.PerspectiveCamera;
  truck: THREE.Group;
  mats: Mats;
  wheelHost: THREE.Group;
  bedHost: THREE.Group;
  barHost: THREE.Group;
  equipHost: THREE.Group;
  resetView: () => void;
  refreshBounds: () => void;
  model?: PoerModel;
  setView: (az: number, el: number) => void;
  zoom: (amount: number) => void;
  setRotating: (value: boolean) => void;
  setLighting: (dark: boolean) => void;
};

export function ConfiguratorCanvas({
  selectedIds,
  paintColor,
  resetSignal = 0,
}: ConfiguratorCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const handleRef = useRef<SceneHandle | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [rotating, setRotating] = useState(false);
  const [darkStudio, setDarkStudio] = useState(false);
  const [activeView, setActiveView] = useState('Обзор');

  /* ---------- создание сцены ---------- */
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let disposed = false;
    setLoaded(false);
    setError('');
    setProgress(0);
    setRotating(false);
    setDarkStudio(false);
    setActiveView('Обзор');

    const scene = new THREE.Scene();
    // тёмная студия: сцена не должна «светиться» на фоне страницы
    const BACKDROP = 0xebe6eb;
    scene.background = new THREE.Color(BACKDROP);
    // Туман подбирает цвет фона: дальние участки пола растворяются в
    // заднике, поэтому линии горизонта (края пола) не видно.
    scene.fog = new THREE.Fog(BACKDROP, 12, 34);

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 200);
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setError('3D не поддерживается в этом браузере. Включите аппаратное ускорение или откройте страницу в другом браузере.');
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;
    renderer.shadowMap.enabled = true;
    // PCFSoftShadowMap удалён в three 0.18x — используем PCFShadowMap
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.style.cursor = 'grab';
    mount.appendChild(renderer.domElement);

    /* ---------- окружение ----------
       Без environment map любой материал с metalness > 0.5 рендерится
       почти чёрным: у металла нет «отражений», если нечего отражать.
       RoomEnvironment даёт мягкий студийный свет, который читается как
       фотостудия с отражающими панелями. */
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const room = new RoomEnvironment();
    const envRT = pmrem.fromScene(room, 0.04);
    room.dispose();
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.85;
    pmrem.dispose();

    /* ---------- свет ---------- */
    scene.add(new THREE.HemisphereLight(0xeaf1f8, 0x6b6152, 0.9));

    // ключевой — мягкий дневной сверху-справа
    const key = new THREE.DirectionalLight(0xfff6e8, 2.6);
    key.position.set(7.5, 10, 5.5);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -8;
    key.shadow.camera.right = 8;
    key.shadow.camera.top = 8;
    key.shadow.camera.bottom = -8;
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 34;
    key.shadow.bias = -0.0006;
    key.shadow.normalBias = 0.022;
    key.shadow.radius = 3;
    scene.add(key);

    // контровой — холодный, отделяет кузов от фона
    const rim = new THREE.DirectionalLight(0xbcd9f2, 1.35);
    rim.position.set(-7, 5.5, -7.5);
    scene.add(rim);

    // заполняющий снизу — отражает «землю», чтобы низ кузова не проваливался
    const fill = new THREE.DirectionalLight(0xffe2b8, 0.6);
    fill.position.set(-3, 1.6, 6);
    scene.add(fill);

    /* ---------- пол: студийный подиум ----------
       Круг радиусом 16 давал резкую границу «пол/фон» на стыке с
       задником сцены. Вместо него — большой квадрат, уходящий за кадр:
       его край не попадает в поле зрения, и стыка не видно. */
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(120, 120),
      new THREE.MeshStandardMaterial({
        color: 0xe3dce3,
        roughness: 0.74,
        metalness: 0.12,
      }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    floor.receiveShadow = true;
    scene.add(floor);

    // мягкое пятно-«затенение» под кузовом
    const blobTex = makeGroundTexture();
    const blob = new THREE.Mesh(
      new THREE.PlaneGeometry(6.6, 4.2),
      new THREE.MeshBasicMaterial({
        map: blobTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.55,
      }),
    );
    blob.rotation.x = -Math.PI / 2;
    blob.position.y = 0.006;
    scene.add(blob);

    // тонкий светящийся контур подиума — отделяет модель от фона.
    // Единичный радиус: размер задаётся масштабом под габариты пикапа
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.965, 1, 96),
      new THREE.MeshBasicMaterial({
        color: 0x8c607c,
        transparent: true,
        opacity: 0.3,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.012;
    scene.add(ring);

    /* ---------- пикап ---------- */
    const mats = createMats(paintColor);
    const truck = new THREE.Group();

    const wheelHost = new THREE.Group();
    const bedHost = new THREE.Group();
    const barHost = new THREE.Group();
    const equipHost = new THREE.Group();
    truck.add(wheelHost, bedHost, barHost, equipHost);
    scene.add(truck);

    /* ---------- камера: ручное вращение ---------- */
    const initial = readInitialView();
    const view = {
      az: initial.az,
      el: initial.el,
      zoom: initial.r,
      azTarget: initial.az,
      elTarget: initial.el,
      zoomTarget: initial.r,
      lastInput: 0,
      dragging: false,
      rotating: false,
    };
    /**
     * Точка обзора — центр габаритов модели. Считается динамически, чтобы
     * с оснащением (кунги, дуги, лебёдка) пикап оставался в центре кадра.
     */
    const target = new THREE.Vector3(0.15, 1.05, 0);
    const syncTarget = () => {
      if (bounds.isEmpty()) return;
      target.set(
        (bounds.min.x + bounds.max.x) / 2,
        // чуть ниже геометрического центра — так кузов встаёт выше кадра
        // и под подиумом не остаётся пустоты
        (bounds.min.y + bounds.max.y) / 2 - 0.18,
        (bounds.min.z + bounds.max.z) / 2,
      );
    };

    /* ---------- габариты модели для подгонки камеры ---------- */
    const bounds = new THREE.Box3();
    const refreshBounds = () => {
      bounds.setFromObject(truck);
    };
    refreshBounds();
    // хост-группы добавляются в сцену позже — считаем габариты по их месту
    syncTarget();
    const refreshBoundsSoon = () => {
      truck.updateMatrixWorld(true);
      refreshBounds();
      syncTarget();
      // контур подиума идёт по габаритам модели: с кунгом или дугой
      // оправа расширяется вместе с машиной
      // кольцо повёрнуто на -90° по X: его локальная ось Y становится мировой Z.
      // Поэтому длину кузова задаём масштабом X, а ширину — масштабом Y.
      // кольцо повёрнуто на -90° по X: его локальная ось Y уходит в мировую Z.
      // Поэтому длину кузова задаём масштабом X, ширину — масштабом Y.
      const size = bounds.getSize(new THREE.Vector3());
      ring.scale.set(size.x * 0.52, size.z * 0.72, 1);
      ring.position.x = (bounds.min.x + bounds.max.x) / 2;
      ring.position.z = (bounds.min.z + bounds.max.z) / 2;
    };

    /**
     * Подгонка камеры: ставим её на trial-дистанцию, проецируем углы
     * габаритного параллелепипеда в NDC и масштабируем дистанцию так,
     * чтобы модель заняла ровно заданную долю кадра. Итерация устойчива
     * при любом ракурсе и любых пропорциях холста.
     */
    const fitDistance = () => {
      if (bounds.isEmpty()) return 10;
      const corners: THREE.Vector3[] = [];
      for (let i = 0; i < 8; i++) {
        corners.push(
          new THREE.Vector3(
            i & 1 ? bounds.max.x : bounds.min.x,
            i & 2 ? bounds.max.y : bounds.min.y,
            i & 4 ? bounds.max.z : bounds.min.z,
          ),
        );
      }

      const cosEl = Math.cos(view.el);
      const dir = new THREE.Vector3(
        cosEl * Math.sin(view.az),
        Math.sin(view.el),
        cosEl * Math.cos(view.az),
      ).normalize();

      // доля кадра, которую занимает модель
      const FILL = 0.82;

      let d = 10;
      for (let iter = 0; iter < 4; iter++) {
        camera.position.copy(target).addScaledVector(dir, d);
        camera.lookAt(target);
        camera.updateMatrixWorld(true);
        camera.updateProjectionMatrix();

        let maxX = 0;
        let maxY = 0;
        for (const c of corners) {
          const p = c.clone().project(camera);
          maxX = Math.max(maxX, Math.abs(p.x));
          maxY = Math.max(maxY, Math.abs(p.y));
        }
        const extent = Math.max(maxX, maxY);
        if (!Number.isFinite(extent) || extent <= 0) break;
        // масштаб дистанции обратно пропорционален видимому размеру
        const next = (d * extent) / FILL;
        if (Math.abs(next - d) < 0.01) {
          d = next;
          break;
        }
        d = next;
      }

      camera.position.copy(target).addScaledVector(dir, d);
      camera.lookAt(target);
      return d;
    };

    const resetView = () => {
      // ракурс «перед-три-четверти»: видно и морду, и кузов с оснащением
      view.azTarget = 0.62;
      view.elTarget = 0.26;
      view.zoomTarget = 1;
      view.lastInput = performance.now();
      setActiveView('Обзор');
    };

    const applyCamera = () => {
      const r = fitDistance() * view.zoom;
      const cosEl = Math.cos(view.el);
      camera.position.set(
        target.x + r * cosEl * Math.sin(view.az),
        target.y + r * Math.sin(view.el),
        target.z + r * cosEl * Math.cos(view.az),
      );
      camera.lookAt(target);
    };
    applyCamera();

    /* ---------- указатель / перетаскивание ---------- */
    const el = renderer.domElement;
    let lastX = 0;
    let lastY = 0;
    const pointers = new Map<number, { x: number; y: number }>();
    let pinchDistance = 0;

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinchDistance = Math.hypot(a.x - b.x, a.y - b.y);
      }
      view.dragging = true;
      setActiveView('');
      view.lastInput = performance.now();
      lastX = e.clientX;
      lastY = e.clientY;
      el.setPointerCapture(e.pointerId);
      el.style.cursor = 'grabbing';
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!view.dragging) return;
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const distance = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinchDistance > 0 && distance > 0) {
          view.zoomTarget = Math.max(0.55, Math.min(2.4, view.zoomTarget * pinchDistance / distance));
        }
        pinchDistance = distance;
        lastX = e.clientX;
        lastY = e.clientY;
        return;
      }
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      view.azTarget -= dx * 0.008;
      view.elTarget = Math.max(
        0.06,
        Math.min(1.05, view.elTarget + dy * 0.005),
      );
      view.lastInput = performance.now();
    };
    const onPointerUp = (e: PointerEvent) => {
      pointers.delete(e.pointerId);
      pinchDistance = 0;
      view.dragging = pointers.size > 0;
      const remaining = [...pointers.values()][0];
      if (remaining) {
        lastX = remaining.x;
        lastY = remaining.y;
      }
      el.style.cursor = 'grab';
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      view.zoomTarget = Math.max(0.55, Math.min(2.4, view.zoomTarget + e.deltaY * 0.0012));
      view.lastInput = performance.now();
    };

    el.addEventListener('pointerdown', onPointerDown);
    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerup', onPointerUp);
    el.addEventListener('pointercancel', onPointerUp);
    el.addEventListener('wheel', onWheel, { passive: false });

    /* ---------- ресайз ---------- */
    const resize = () => {
      const w = mount.clientWidth || 1;
      const h = mount.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    /* ---------- цикл рендера ---------- */
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const now = performance.now();

      // плавное автоповоротное вращение в простое
      if (view.rotating && !view.dragging && now - view.lastInput > 600) {
        view.azTarget += 0.0025;
      }

      view.az += (view.azTarget - view.az) * 0.12;
      view.el += (view.elTarget - view.el) * 0.12;
      view.zoom += (view.zoomTarget - view.zoom) * 0.12;

      applyCamera();
      renderer.render(scene, camera);
    };
    tick();

    handleRef.current = {
      camera,
      truck,
      mats,
      wheelHost,
      bedHost,
      barHost,
      equipHost,
      resetView,
      refreshBounds: refreshBoundsSoon,
      setView: (az, el) => {
        view.azTarget = az;
        view.elTarget = el;
        view.zoomTarget = 1;
        view.rotating = false;
        view.lastInput = performance.now();
        setRotating(false);
      },
      zoom: (amount) => {
        view.zoomTarget = Math.max(0.55, Math.min(2.4, view.zoomTarget + amount));
        view.lastInput = performance.now();
      },
      setRotating: (value) => { view.rotating = value; },
      setLighting: (dark) => {
        const color = dark ? 0x211b25 : BACKDROP;
        scene.background = new THREE.Color(color);
        (scene.fog as THREE.Fog).color.set(color);
        (floor.material as THREE.MeshStandardMaterial).color.set(dark ? 0x302733 : 0xe3dce3);
        scene.environmentIntensity = dark ? 1.1 : 0.85;
        renderer.toneMappingExposure = dark ? 1.05 : 1.16;
      },
    };

    loadPoer(mats, (value) => { if (!disposed) setProgress(value); })
      .then((model) => {
        if (disposed) {
          disposePoer(model);
          return;
        }
        truck.add(model.root);
        if (handleRef.current) handleRef.current.model = model;
        refreshBoundsSoon();
        setLoaded(true);
      })
      .catch(() => {
        if (!disposed) setError('Не удалось загрузить модель Poer. Проверьте соединение и повторите попытку.');
      });

    // Отладочный доступ: позволяет измерить камеру и габариты модели
    // из консоли или из CDP-скриптов проверки вёрстки.
    (window as unknown as Record<string, unknown>).__configurator = {
      camera,
      truck,
      scene,
      target,
      bounds,
      view,
      wheelHost,
      bedHost,
      barHost,
      equipHost,
      size: () => ({
        w: mount.clientWidth,
        h: mount.clientHeight,
        aspect: camera.aspect,
        pos: camera.position.toArray(),
        dist: camera.position.distanceTo(target),
      }),
    };

    return () => {
      disposed = true;
      const allMaterials = new Set<THREE.Material>();
      handleRef.current = null;
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener('pointerdown', onPointerDown);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerup', onPointerUp);
      el.removeEventListener('pointercancel', onPointerUp);
      el.removeEventListener('wheel', onWheel);
      scene.traverse((obj) => {
        const m = obj as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        if (m.material) {
          (Array.isArray(m.material) ? m.material : [m.material]).forEach((material) => allMaterials.add(material));
        }
      });
      Object.values(mats).forEach((material) => allMaterials.add(material));
      allMaterials.forEach((material) => material.dispose());
      delete (window as unknown as Record<string, unknown>).__configurator;
      blobTex.dispose();
      floor.geometry.dispose();
      (floor.material as THREE.Material).dispose();
      blob.geometry.dispose();
      (blob.material as THREE.Material).dispose();
      ring.geometry.dispose();
      (ring.material as THREE.Material).dispose();
      envRT.dispose();
      renderer.dispose();
      if (el.parentNode) el.parentNode.removeChild(el);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  /* ---------- реакция на выбор опций ---------- */
  useEffect(() => {
    const h = handleRef.current;
    if (!h) return;

    const kinds = new Set<ConfiguratorGeometry>();
    for (const id of selectedIds) {
      const opt = configuratorOptionMap[id];
      if (opt) kinds.add(opt.geometry);
    }

    // колёса
    const wheelStyle: ConfiguratorGeometry = kinds.has('wheel-sport')
      ? 'wheel-sport'
      : kinds.has('wheel-offroad')
        ? 'wheel-offroad'
        : 'wheel-stock';
    clearGroup(h.wheelHost);
    h.model?.stockWheels.forEach((wheel) => { wheel.visible = wheelStyle === 'wheel-stock'; });
    if (wheelStyle !== 'wheel-stock') h.wheelHost.add(buildWheels(h.mats, wheelStyle));

    // оснащение кузова (роллета / кунг / крышка) — только одно
    const bedKind: ConfiguratorGeometry | null = kinds.has('canopy-exp')
      ? 'canopy-exp'
      : kinds.has('canopy-tour')
        ? 'canopy-tour'
        : kinds.has('roller-electric')
          ? 'roller-electric'
          : kinds.has('roller-mech')
            ? 'roller-mech'
            : kinds.has('cover-5')
              ? 'cover-5'
              : kinds.has('cover-4')
                ? 'cover-4'
                : kinds.has('cover-3')
                  ? 'cover-3'
                  : null;
    clearGroup(h.bedHost);
    h.bedHost.add(buildBedAttachment(h.mats, bedKind));

    // дуги
    const barKind: ConfiguratorGeometry | null = kinds.has('bar-exp')
      ? 'bar-exp'
      : kinds.has('bar-sport')
        ? 'bar-sport'
        : null;
    clearGroup(h.barHost);
    // A canopy and a roll bar occupy the same physical space.
    const canopy = bedKind === 'canopy-exp' || bedKind === 'canopy-tour';
    h.model?.stockBar.forEach((part) => { part.visible = !barKind && !bedKind; });
    if (!canopy) h.barHost.add(buildBar(h.mats, barKind));

    // оборудование
    const equip = new Set<ConfiguratorGeometry>();
    for (const k of ['winch', 'lightbar', 'steps', 'skid', 'towbar'] as const) {
      if (kinds.has(k)) equip.add(k);
    }
    clearGroup(h.equipHost);
    h.equipHost.add(buildEquipment(h.mats, equip));
    // оснащение меняет габариты — пересчитываем посадку камеры
    h.refreshBounds();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedIds, loaded]);

  /* ---------- реакция на цвет покраски ---------- */
  useEffect(() => {
    const h = handleRef.current;
    if (!h) return;
    h.mats.body.color.set(paintColor);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paintColor, loaded]);

  /* ---------- сброс ракурса ---------- */
  useEffect(() => {
    if (resetSignal === 0) return;
    handleRef.current?.resetView();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetSignal]);

  return (
    <div className={styles.studio} data-dark={darkStudio || undefined} data-loaded={loaded || undefined}>
      <div ref={mountRef} className="h-full w-full" />
      <div className={styles.label}>
        <span>ТАЙГА / 3D СТУДИЯ</span>
        <strong>Great Wall Poer</strong>
        <small>Ваш автомобиль. Ваш характер.</small>
      </div>
      {(!loaded || error) && (
        <div className={styles.loading} role="status" aria-live="polite">
          {error ? (
            <>
              <strong>Не удалось открыть 3D</strong>
              <p>{error}</p>
              <button type="button" className="btn btn-accent" onClick={() => setAttempt((value) => value + 1)}>Повторить загрузку</button>
            </>
          ) : (
            <>
              <span className={styles.spinner} />
              <strong>Готовим ваш Poer</strong>
              <p>{progress < 100 ? `Загрузка модели · ${progress}%` : 'Настраиваем материалы и освещение…'}</p>
            </>
          )}
        </div>
      )}
      <div className={styles.tools} aria-label="Управление 3D-сценой">
        <button type="button" title="Приблизить" aria-label="Приблизить" disabled={!loaded} onClick={() => handleRef.current?.zoom(-0.15)}>+</button>
        <button type="button" title="Отдалить" aria-label="Отдалить" disabled={!loaded} onClick={() => handleRef.current?.zoom(0.15)}>−</button>
        <button type="button" title="Вписать автомобиль в кадр" aria-label="Вписать автомобиль в кадр" disabled={!loaded} onClick={() => handleRef.current?.resetView()}>⛶</button>
        <button type="button" title="Тёмная студия" aria-label="Тёмная студия" aria-pressed={darkStudio} disabled={!loaded} onClick={() => {
          handleRef.current?.setLighting(!darkStudio);
          setDarkStudio(!darkStudio);
        }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg></button>
      </div>
      <div className={styles.bottom}>
        <div className={styles.views} aria-label="Ракурсы автомобиля">
          {[
            { label: 'Обзор', az: 0.85, el: 0.24 },
            { label: 'Спереди', az: Math.PI / 2, el: 0.13 },
            { label: 'Сбоку', az: 0, el: 0.13 },
            { label: 'Сзади', az: -Math.PI / 2, el: 0.2 },
            { label: 'Сверху', az: 0, el: 1.49 },
          ].map((preset) => (
            <button type="button" key={preset.label} aria-pressed={activeView === preset.label} disabled={!loaded} onClick={() => {
              handleRef.current?.setView(preset.az, preset.el);
              setActiveView(preset.label);
            }}>{preset.label}</button>
          ))}
        </div>
        <div className={styles.hints}>
          <span>Вращение — перетаскиванием · масштаб — колесом или двумя пальцами</span>
          <button type="button" aria-pressed={rotating} disabled={!loaded} onClick={() => {
            handleRef.current?.setRotating(!rotating);
            setRotating(!rotating);
            setActiveView('');
          }}>{rotating ? 'Остановить' : 'Вращать 360°'}</button>
        </div>
      </div>
    </div>
  );
}
