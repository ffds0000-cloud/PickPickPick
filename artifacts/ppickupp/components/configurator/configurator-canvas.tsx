'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  configuratorOptionMap,
  type ConfiguratorGeometry,
} from '@/lib/configurator';

/* ------------------------------------------------------------------ */
/*  Константы геометрии                                                */
/* ------------------------------------------------------------------ */

const BODY_W = 1.86;
const BODY_HALF = BODY_W / 2;

const BED_FRONT = 0;
const BED_BACK = -2.55;
const BED_LEN = BED_FRONT - BED_BACK;
const BED_CENTER = (BED_FRONT + BED_BACK) / 2;

const FLOOR_Y = 0.98;
const WALL_TOP = 1.45;

const WHEEL_R = 0.42;
const AXLE_FRONT = 1.86;
const AXLE_REAR = -1.86;
const TRACK = 0.9;

/** Профиль кузова (вид сбоку): [x, y] */
const CAB_PROFILE: Array<[number, number]> = [
  [0, 0.66],
  [2.78, 0.66],
  [2.78, 1.18],
  [2.58, 1.34],
  [2.0, 1.45],
  [1.34, 1.99],
  [0, 1.99],
];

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
      roughness: 0.34,
      metalness: 0.55,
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
      color: 0x16232b,
      roughness: 0.06,
      metalness: 0.1,
      transparent: true,
      opacity: 0.74,
      transmission: 0.35,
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
      color: 0xf5a524,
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
      emissiveIntensity: 1.3,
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

/** Полуокружность-арка в плоскости XY. */
function arch(
  parent: THREE.Object3D,
  radius: number,
  tube: number,
  mat: THREE.Material,
  pos: Vec3,
) {
  const g = new THREE.TorusGeometry(radius, tube, 8, 22, Math.PI);
  return mesh(parent, g, mat, pos);
}

/* ------------------------------------------------------------------ */
/*  Кузов: кабина + капот (экструзия бокового профиля)                 */
/* ------------------------------------------------------------------ */

function buildBody(mats: Mats) {
  const g = new THREE.Group();

  /* --- экструзия бокового профиля --- */
  const shape = new THREE.Shape();
  shape.moveTo(CAB_PROFILE[0][0], CAB_PROFILE[0][1]);
  for (let i = 1; i < CAB_PROFILE.length; i++) {
    shape.lineTo(CAB_PROFILE[i][0], CAB_PROFILE[i][1]);
  }
  shape.closePath();

  const cab = new THREE.ExtrudeGeometry(shape, {
    depth: BODY_W,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 1,
    curveSegments: 4,
  });
  cab.translate(0, 0, -BODY_HALF);
  mesh(g, cab, mats.body);

  /* --- рама, пороги, днище --- */
  box(g, 5.3, 0.16, 1.4, mats.darker, [-0.05, 0.6, 0]);
  box(g, 2.9, 0.14, 1.5, mats.darker, [1.0, 0.63, 0]);
  // пороги вдоль борта
  for (const side of [1, -1]) {
    box(g, 3.1, 0.12, 0.14, mats.dark, [1.2, 0.58, side * 0.86]);
  }

  /* --- крыша --- */
  box(g, 1.3, 0.05, BODY_W + 0.02, mats.body, [0.67, 2.0, 0]);

  /* --- лобовое стекло --- */
  // скат: (1.34, 1.99) → (2.0, 1.45)
  box(g, 0.88, 0.04, 1.58, mats.glass, [1.68, 1.73, 0], [0, 0, -0.686]);

  /* --- боковые окна (двойная кабина) --- */
  for (const side of [1, -1]) {
    box(g, 0.68, 0.4, 0.04, mats.glass, [0.94, 1.7, side * 0.945]);
    box(g, 0.48, 0.4, 0.04, mats.glass, [0.29, 1.68, side * 0.945]);
    // заднее стекло кабины
    box(g, 0.05, 0.38, 1.2, mats.glass, [-0.02, 1.7, 0]);
    // ручки дверей
    box(g, 0.16, 0.04, 0.04, mats.dark, [0.78, 1.4, side * 0.955]);
    box(g, 0.16, 0.04, 0.04, mats.dark, [0.16, 1.4, side * 0.955]);
    // зеркала
    box(g, 0.08, 0.1, 0.18, mats.darker, [1.98, 1.5, side * 1.0]);
    box(g, 0.08, 0.07, 0.14, mats.darker, [2.04, 1.5, side * 0.93]);
  }

  /* --- передок --- */
  box(g, 0.22, 0.26, 1.9, mats.dark, [2.86, 0.72, 0]); // бампер
  box(g, 0.1, 0.36, 1.1, mats.darker, [2.76, 0.98, 0]); // решётка
  for (let i = 0; i < 4; i++) {
    box(g, 0.05, 0.035, 1.06, mats.steel, [2.82, 0.87 + i * 0.075, 0]);
  }
  // фары
  for (const side of [1, -1]) {
    box(g, 0.12, 0.22, 0.3, mats.lamp, [2.72, 1.04, side * 0.62]);
    box(g, 0.07, 0.24, 0.32, mats.dark, [2.66, 1.04, side * 0.62]);
  }

  /* --- задок --- */
  box(g, 0.2, 0.24, 1.9, mats.dark, [-2.63, 0.7, 0]);
  for (const side of [1, -1]) {
    box(g, 0.08, 0.2, 0.16, mats.amberGlow, [-2.56, 1.02, side * 0.72]);
  }

  /* --- акцентная полоса по всему борту --- */
  for (const side of [1, -1]) {
    box(g, 5.1, 0.05, 0.025, mats.amber, [-0.05, 1.3, side * 0.945]);
  }

  /* --- арки колёс --- */
  for (const ax of [AXLE_FRONT, AXLE_REAR]) {
    for (const side of [1, -1]) {
      arch(g, 0.53, 0.06, mats.darker, [ax, WHEEL_R - 0.02, side * 0.93]);
    }
  }

  return g;
}

/* ------------------------------------------------------------------ */
/*  Кузов: платформа и борта                                           */
/* ------------------------------------------------------------------ */

function buildBedFrame(mats: Mats) {
  const g = new THREE.Group();

  // пол
  box(g, BED_LEN, 0.1, BODY_W, mats.dark, [BED_CENTER, FLOOR_Y, 0]);
  // рёбра жёсткости пола
  for (let i = 0; i < 7; i++) {
    box(
      g,
      0.05,
      0.025,
      BODY_W - 0.18,
      mats.steel,
      [BED_BACK + 0.2 + i * ((BED_LEN - 0.4) / 6), FLOOR_Y + 0.06, 0],
    );
  }
  // борта
  const wallH = WALL_TOP - FLOOR_Y;
  for (const side of [1, -1]) {
    box(g, BED_LEN, wallH, 0.09, mats.body, [BED_CENTER, FLOOR_Y + wallH / 2, side * 0.885]);
    // верхний кант
    box(g, BED_LEN, 0.06, 0.14, mats.dark, [BED_CENTER, WALL_TOP, side * 0.885]);
    // продольное ребро жёсткости
    box(g, BED_LEN - 0.1, 0.04, 0.05, mats.dark, [BED_CENTER, FLOOR_Y + wallH * 0.45, side * 0.935]);
  }
  // передний борт (перегородка кабины)
  box(g, 0.09, wallH + 0.06, BODY_W, mats.body, [BED_FRONT, FLOOR_Y + wallH / 2, 0]);
  // задний борт (открывающаяся дверь)
  box(g, 0.09, wallH, BODY_W, mats.body, [BED_BACK, FLOOR_Y + wallH / 2, 0]);
  box(g, 0.05, 0.06, BODY_W, mats.dark, [BED_BACK, WALL_TOP, 0]);
  for (const side of [1, -1]) {
    box(g, 0.06, 0.12, 0.05, mats.dark, [BED_BACK - 0.06, FLOOR_Y + wallH * 0.6, side * 0.4]);
  }

  return g;
}

/* ------------------------------------------------------------------ */
/*  Колёса                                                             */
/* ------------------------------------------------------------------ */

function buildWheel(mats: Mats, style: ConfiguratorGeometry) {
  const g = new THREE.Group();

  // покрышка
  tubeZ(g, WHEEL_R, WHEEL_R, 0.34, 30, mats.rubber);
  // боковины
  for (const side of [1, -1]) {
    const t = new THREE.TorusGeometry(0.33, 0.09, 8, 26);
    mesh(g, t, mats.rubber, [0, 0, side * 0.15]);
  }
  // протектор
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    box(g, 0.07, 0.05, 0.3, mats.darker, [
      Math.cos(a) * (WHEEL_R - 0.01),
      Math.sin(a) * (WHEEL_R - 0.01),
      0,
    ]).rotation.z = a;
  }

  if (style === 'wheel-offroad') {
    // оффроид: 6 массивных спиц, чёрный диск
    tubeZ(g, 0.27, 0.27, 0.3, 24, mats.darker);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const spoke = box(g, 0.11, 0.25, 0.32, mats.dark, [
        Math.cos(a) * 0.15,
        Math.sin(a) * 0.15,
        0,
      ]);
      spoke.rotation.z = a;
    }
    tubeZ(g, 0.09, 0.09, 0.36, 16, mats.amber, [0, 0, 0]);
  } else if (style === 'wheel-sport') {
    // спорт: 5 машинных спиц, светлый металл
    tubeZ(g, 0.29, 0.29, 0.28, 26, mats.chrome);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      for (const off of [-0.08, 0.08]) {
        const spoke = box(g, 0.04, 0.25, 0.3, mats.chrome, [
          Math.cos(a + off) * 0.17,
          Math.sin(a + off) * 0.17,
          0,
        ]);
        spoke.rotation.z = a + off;
      }
    }
    tubeZ(g, 0.08, 0.08, 0.36, 16, mats.amber, [0, 0, 0]);
  } else {
    // штатные: стальной диск с заглушками
    tubeZ(g, 0.27, 0.27, 0.3, 24, mats.steel);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.3;
      tubeZ(g, 0.05, 0.05, 0.34, 12, mats.darker, [
        Math.cos(a) * 0.16,
        Math.sin(a) * 0.16,
        0,
      ]);
    }
    tubeZ(g, 0.1, 0.1, 0.35, 18, mats.dark, [0, 0, 0]);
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
    // корпус роллеты над задним бортом
    box(g, 0.28, 0.24, BODY_W + 0.06, electric ? mats.alloy : mats.dark, [
      BED_BACK + 0.02,
      WALL_TOP + 0.1,
      0,
    ]);
    // барабан
    tubeZ(g, 0.13, 0.13, BODY_W + 0.08, 18, electric ? mats.steel : mats.darker, [
      BED_BACK + 0.02,
      WALL_TOP + 0.1,
      0,
    ]);
    // ламели, свёрнутые в рулон
    const slats = electric ? 5 : 4;
    for (let i = 0; i < slats; i++) {
      box(g, BED_LEN - 0.1, 0.04, BODY_W - 0.08, electric ? mats.alloy : mats.dark, [
        BED_CENTER,
        WALL_TOP + 0.03 + i * 0.05,
        0,
      ]);
    }
    if (electric) {
      box(g, 0.05, 0.05, 0.16, mats.amberGlow, [BED_BACK + 0.18, WALL_TOP + 0.12, 0.72]);
      box(g, 0.1, 0.08, 0.1, mats.dark, [BED_BACK + 0.18, WALL_TOP + 0.12, -0.72]);
    }
  } else if (kind === 'canopy-exp' || kind === 'canopy-tour') {
    const exp = kind === 'canopy-exp';
    const h = exp ? 0.98 : 0.76;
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
  const top = exp ? 2.34 : 2.24;
  const base = 1.0;

  for (const side of [1, -1]) {
    // стойка
    const post = new THREE.CylinderGeometry(r, r, top - base, 14);
    mesh(g, post, mat, [0.2, (top + base) / 2, side * 0.6]);
    // раскос к полу кузова
    tubeX(g, r * 0.75, r * 0.75, 0.95, 10, mat, [0.48, 1.18, side * 0.6], [0, 0, 0.52]);
  }
  // верхняя поперечина
  tubeZ(g, r, r, 1.3, 14, mat, [0.2, top, 0]);

  if (exp) {
    // площадка под ящики
    box(g, 1.24, 0.06, 0.74, mats.steel, [0.2, top + 0.05, 0]);
    // прожекторы
    for (const side of [1, -1]) {
      const lamp = new THREE.CylinderGeometry(0.11, 0.13, 0.16, 16);
      mesh(g, lamp, mats.dark, [0.2, top + 0.16, side * 0.48]);
      const lens = new THREE.CylinderGeometry(0.1, 0.1, 0.03, 16);
      mesh(g, lens, mats.lamp, [0.2, top + 0.25, side * 0.48]);
    }
    // растяжки назад
    for (const side of [1, -1]) {
      tubeX(g, r * 0.55, r * 0.55, 1.05, 8, mat, [-0.16, 1.3, side * 0.68], [0, 0, -0.48]);
    }
  } else {
    // хромированная дуга с поперечкой
    box(g, 0.06, 0.06, 1.16, mat, [0.2, top - 0.2, 0]);
    box(g, 0.6, 0.05, 0.05, mat, [0.2, top - 0.02, 0]);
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
    tubeZ(g, 0.15, 0.15, 0.54, 20, mats.darker, [2.86, 0.94, 0]);
    tubeZ(g, 0.1, 0.1, 0.58, 16, mats.steel, [2.88, 0.94, 0]);
    box(g, 0.12, 0.18, 0.16, mats.amber, [2.92, 0.94, 0.36]);
    box(g, 0.16, 0.14, 0.52, mats.dark, [2.94, 0.8, 0]);
  }

  if (keys.has('lightbar')) {
    // балка на крышу кабины
    box(g, 1.46, 0.11, 0.22, mats.lightBody, [0.67, 2.13, 0]);
    box(g, 1.34, 0.05, 0.15, mats.amberGlow, [0.67, 2.07, 0]);
    for (const side of [1, -1]) {
      box(g, 0.07, 0.12, 0.07, mats.dark, [0.67, 2.06, side * 0.44]);
    }
  }

  if (keys.has('steps')) {
    // боковые пороги
    for (const side of [1, -1]) {
      box(g, 2.0, 0.1, 0.22, mats.dark, [0.9, 0.52, side * 0.98]);
      box(g, 2.0, 0.035, 0.16, mats.steel, [0.9, 0.58, side * 0.98]);
      for (const x of [0.2, 1.55]) {
        box(g, 0.08, 0.24, 0.18, mats.dark, [x, 0.66, side * 0.94]);
      }
    }
  }

  if (keys.has('skid')) {
    // защита днища
    box(g, 1.05, 0.06, 1.42, mats.alloy, [1.9, 0.47, 0]);
    box(g, 0.75, 0.06, 1.42, mats.alloy, [-1.9, 0.47, 0]);
  }

  if (keys.has('towbar')) {
    // фаркоп
    box(g, 0.58, 0.09, 0.09, mats.dark, [-2.96, 0.6, 0]);
    const ball = new THREE.SphereGeometry(0.075, 14, 10);
    mesh(g, ball, mats.chrome, [-3.22, 0.66, 0]);
    box(g, 0.1, 0.14, 0.1, mats.dark, [-3.16, 0.54, 0]);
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
};

export function ConfiguratorCanvas({
  selectedIds,
  paintColor,
  resetSignal = 0,
}: ConfiguratorCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const handleRef = useRef<SceneHandle | null>(null);

  /* ---------- создание сцены ---------- */
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    // тёмная студия: сцена не должна «светиться» на фоне страницы
    const BACKDROP = 0x0e1113;
    scene.background = new THREE.Color(BACKDROP);
    // Туман подбирает цвет фона: дальние участки пола растворяются в
    // заднике, поэтому линии горизонта (края пола) не видно.
    scene.fog = new THREE.Fog(BACKDROP, 12, 34);

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 200);
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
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
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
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
        color: 0x14181c,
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
        color: 0xf5a524,
        transparent: true,
        opacity: 0.5,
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
    truck.add(buildBody(mats));
    truck.add(buildBedFrame(mats));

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
      const FILL = 0.92;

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

    const onPointerDown = (e: PointerEvent) => {
      view.dragging = true;
      view.lastInput = performance.now();
      lastX = e.clientX;
      lastY = e.clientY;
      el.setPointerCapture(e.pointerId);
      el.style.cursor = 'grabbing';
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!view.dragging) return;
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
      view.dragging = false;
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
      if (!view.dragging && now - view.lastInput > 2600) {
        view.azTarget += 0.0032;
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
    };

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
      });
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
  }, []);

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
    h.wheelHost.add(buildWheels(h.mats, wheelStyle));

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
    h.barHost.add(buildBar(h.mats, barKind));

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
  }, [selectedIds]);

  /* ---------- реакция на цвет покраски ---------- */
  useEffect(() => {
    const h = handleRef.current;
    if (!h) return;
    h.mats.body.color.set(paintColor);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paintColor]);

  /* ---------- сброс ракурса ---------- */
  useEffect(() => {
    if (resetSignal === 0) return;
    handleRef.current?.resetView();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetSignal]);

  return (
    <div className="relative h-full w-full overflow-hidden">
      <div ref={mountRef} className="h-full w-full" />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
        <div className="rounded-lg border border-white/15 bg-ink-950/80 px-3 py-2 text-[11px] text-ink-300 backdrop-blur">
          <span className="text-accent">●</span> Перетащите для вращения · колесо —
          приближение
        </div>
      </div>
    </div>
  );
}
