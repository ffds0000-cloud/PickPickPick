import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { ModelBuilder, movingPart, polygon, type EquipmentMaterials, type Point } from './model-builder.ts';
import { POER_ROLLER_MOUNT } from './roller-model.ts';

export const BED_LENGTH = POER_ROLLER_MOUNT.front - POER_ROLLER_MOUNT.rear;
export function bedMount(name: string) {
  const root = new THREE.Group();
  root.name = name;
  const m = POER_ROLLER_MOUNT;
  root.position.set(m.front, m.frontHeight, 0);
  root.rotation.z = Math.atan2(m.frontHeight - m.rearHeight, BED_LENGTH);
  return root;
}

/** Original SKAT-inspired shell / three-door aluminium equivalent; no vendor assets. */
export type CanopyFinish = 'solid' | 'glass' | 'two' | 'four' | 'hatch' | 'shutter';

export function buildCanopy(m: EquipmentMaterials, aluminium: boolean, finish: CanopyFinish = 'solid') {
  const glazed = finish === 'glass';
  const endGlazing = glazed || finish === 'two' || finish === 'four';
  const root = bedMount(aluminium ? 'canopy-aluminium-three-door' : 'canopy-fibreglass-rear-door');
  const fixed = new ModelBuilder(root);
  const h = 0.475;
  const roofHalf = 0.705;
  const baseHalf = 0.835;
  const shell = aluminium ? m.darker : m.body;
  // Thin, hollow shell: there is no solid box behind the opening doors.
  for (const side of [-1, 1]) {
    fixed.box([BED_LENGTH, 0.012, 0.09], m.rubber, [-BED_LENGTH / 2, 0.006, side * 0.79]);
    fixed.box([BED_LENGTH, 0.035, 0.065], shell, [-BED_LENGTH / 2, 0.028, side * 0.796]);
    const edge: Point[] = [
      [-0.015, 0.05, side * baseHalf], [-0.05, h - 0.03, side * roofHalf],
      [-BED_LENGTH + 0.085, h - 0.03, side * roofHalf],
      [-BED_LENGTH + 0.008, 0.05, side * baseHalf],
    ];
    for (let i = 0; i < edge.length - 1; i++) fixed.rod(edge[i], edge[i + 1], aluminium ? 0.02 : 0.027, shell);
    if (!aluminium) {
      // Moulded one-piece side wall, with a shallow recessed blank panel.
      fixed.geometry(polygon([
        [-0.018, 0.05], [-0.055, h - 0.025],
        [-BED_LENGTH + 0.1, h - 0.025], [-BED_LENGTH + 0.012, 0.05],
      ], 0.018, 0.009), shell, [0, 0, side * 0.765]);
      fixed.geometry(polygon([
        [-0.14, 0.105], [-0.17, h - 0.09],
        [-BED_LENGTH + 0.21, h - 0.09], [-BED_LENGTH + 0.16, 0.105],
      ], 0.009, 0.012), glazed ? m.glass : shell, [0, 0, side * 0.781]);
    } else {
      // Separate top-hinged side doors, sloped inward to follow the shell.
      const door = movingPart(root, side === -1 ? 'canopy-door-left' : 'canopy-door-right',
        [-BED_LENGTH / 2, h - 0.035, side * 0.728], 'x', -side * Math.PI / 2);
      door.group.rotation.x = side * -Math.atan2(baseHalf - roofHalf, h);
      door.group.userData.joint.closed = door.group.rotation.x;
      door.geometry(new RoundedBoxGeometry(BED_LENGTH - 0.17, 0.373, 0.018, 2, 0.018),
        shell, [0, -0.195, 0]);
      for (const x of [-0.44, 0.44]) {
        door.box([0.07, 0.026, 0.026], m.steel, [x, 0, 0.014 * side]);
        door.box([0.074, 0.045, 0.012], m.rubber, [x, -0.32, side * 0.017]);
        door.box([0.042, 0.015, 0.014], m.steel, [x, -0.32, side * 0.027]);
      }
      // Pressed ribs make the door read as fabricated sheet, not a plain cube.
      for (const y of [-0.13, -0.22]) {
        for (const x of [-0.35, 0, 0.35]) {
          door.box([0.23, 0.012, 0.012], m.dark, [x, y, side * 0.016]);
        }
      }
      if (finish === 'four') {
        door.geometry(new RoundedBoxGeometry(BED_LENGTH - 0.39, 0.185, 0.023, 2, 0.012),
          m.rubber, [0, -0.15, side * 0.018]);
        door.geometry(new RoundedBoxGeometry(BED_LENGTH - 0.45, 0.145, 0.014, 2, 0.01),
          m.glass, [0, -0.15, side * 0.033]);
      }
      door.finish(door.group.name);
    }
  }
  if (finish === 'hatch' || finish === 'shutter') {
    const openingFront = -0.34;
    const openingRear = -BED_LENGTH + 0.36;
    const openingLength = openingFront - openingRear;
    for (const side of [-1, 1]) {
      fixed.box([BED_LENGTH - 0.06, 0.045, 0.23], shell, [-BED_LENGTH / 2, h, side * 0.607]);
      fixed.box([openingLength, 0.02, 0.028], m.rubber, [(openingFront + openingRear) / 2, h + 0.023, side * 0.49]);
    }
    fixed.box([0.31, 0.045, 1.45], shell, [-0.185, h, 0]);
    fixed.box([0.33, 0.045, 1.45], shell, [-BED_LENGTH + 0.195, h, 0]);
    if (finish === 'hatch') {
      const hatch = movingPart(root, 'canopy-roof-hatch', [openingFront, h + 0.025, 0], 'z', -Math.PI * 0.36);
      hatch.geometry(new RoundedBoxGeometry(openingLength, 0.025, 1, 2, 0.01),
        shell, [-openingLength / 2, 0, 0]);
      hatch.box([0.12, 0.021, 0.22], m.dark, [-openingLength + 0.08, 0.015, 0]);
      hatch.finish(hatch.group.name);
    } else {
      const slats = 18;
      const pitch = openingLength / slats;
      const shutter = new THREE.InstancedMesh(new THREE.BoxGeometry(pitch * 0.94, 0.015, 0.96), m.dark, slats);
      shutter.name = 'canopy-roof-shutter';
      for (let i = 0; i < slats; i++) {
        shutter.setMatrixAt(i, new THREE.Matrix4().makeTranslation(openingFront - (i + 0.5) * pitch, h + 0.015, 0));
      }
      shutter.instanceMatrix.needsUpdate = true;
      shutter.userData.motion = {
        action: 'canopy-roof',
        update: (progress: number) => { shutter.count = Math.round(slats * (1 - progress)); },
      };
      root.add(shutter);
      fixed.box([0.15, 0.065, 1.02], m.darker, [openingFront + 0.045, h + 0.035, 0]);
    }
  } else {
    fixed.geometry(new RoundedBoxGeometry(BED_LENGTH - 0.06, 0.052, 1.465, 3, 0.024),
      shell, [-BED_LENGTH / 2, h, 0]);
  }
  // Front wall, separated from the cab by the measured bed-front gap.
  fixed.geometry(polygon([[-0.83, 0.04], [0.83, 0.04], [0.70, h - 0.02], [-0.70, h - 0.02]], 0.018),
    shell, [-0.035, 0, 0], [0, Math.PI / 2, 0]);
  if (endGlazing) {
    fixed.geometry(new RoundedBoxGeometry(0.018, 0.20, 1.09, 2, 0.008), m.glass, [-0.052, 0.29, 0]);
  }

  const rear = movingPart(root, 'canopy-door-rear', [-BED_LENGTH + 0.075, h - 0.026, 0], 'z', -Math.PI / 2);
  rear.group.rotation.z = -Math.atan2(0.065, h - 0.065);
  rear.group.userData.joint.closed = rear.group.rotation.z;
  rear.geometry(polygon([[-0.69, 0], [0.69, 0], [0.80, -h + 0.065], [-0.80, -h + 0.065]], 0.019, aluminium ? 0.004 : 0.012),
    glazed ? m.glass : shell, [0, 0, 0], [0, Math.PI / 2, 0]);
  if (endGlazing && !glazed) {
    rear.geometry(new RoundedBoxGeometry(0.019, 0.20, 1.09, 2, 0.008), m.glass, [-0.019, -0.15, 0]);
  }
  // Rubber frame follows the rear opening, rather than covering it.
  for (const side of [-1, 1]) {
    fixed.rod([-BED_LENGTH + 0.065, h - 0.035, side * 0.705],
      [-BED_LENGTH + 0.009, 0.06, side * 0.814], 0.011, m.rubber);
    rear.box([0.03, 0.018, 0.09], aluminium ? m.steel : shell, [0.013, -0.008, side * 0.49]);
    // Closed gas-lifts: body cylinder and piston, kept clear of the door skin.
    const lower: Point = [-BED_LENGTH + 0.13, 0.12, side * 0.73];
    const upper: Point = [-BED_LENGTH + 0.11, 0.37, side * 0.69];
    fixed.rod(lower, upper, 0.009, m.darker);
    fixed.rod(upper, [-BED_LENGTH + 0.08, 0.405, side * 0.69], 0.004, m.chrome);
  }
  fixed.box([0.02, 0.012, 1.60], m.rubber, [-BED_LENGTH + 0.005, 0.055, 0]);
  if (aluminium) {
    rear.box([0.018, 0.052, 0.12], m.rubber, [-0.018, -h + 0.12, 0]);
    rear.box([0.022, 0.019, 0.075], m.steel, [-0.027, -h + 0.12, 0]);
    for (const side of [-1, 1]) {
      fixed.box([BED_LENGTH - 0.15, 0.024, 0.04], m.dark, [-BED_LENGTH / 2, h + 0.038, side * 0.61]);
      for (const x of [-0.2, -0.62, -1.12]) fixed.bolt([x, h + 0.052, side * 0.61], m.steel);
      for (const x of [-0.2, -1.24]) {
        fixed.rod([x, 0.12, side * 0.755], [x, 0.37, side * 0.694], 0.008, m.darker);
        fixed.rod([x, 0.37, side * 0.694], [x, 0.42, side * 0.69], 0.004, m.chrome);
      }
    }
  } else {
    // Stock lockless SKAT has no invented rear locks or side opening doors.
    rear.box([0.021, 0.025, 0.22], shell, [-0.025, -h + 0.10, 0]);
  }
  fixed.box([0.025, 0.022, 0.24], m.stop, [-BED_LENGTH + 0.077, h + 0.006, 0]);
  for (const x of [-0.16, -0.72, -1.31]) {
    for (const side of [-1, 1]) {
      fixed.box([0.045, 0.07, 0.02], m.darker, [x, -0.02, side * 0.742]);
      fixed.bolt([x, -0.055, side * 0.74], m.steel);
    }
  }
  rear.finish(rear.group.name);
  return fixed.finish(root.name);
}

/** NORD-style folding panels: each joint stays a separate local pivot. */
export function buildSectionCover(m: EquipmentMaterials, sections = 3) {
  const root = bedMount('folding-cover');
  const fixed = new ModelBuilder(root);
  const segment = BED_LENGTH / sections;
  const panels: THREE.Group[] = [];
  for (const side of [-1, 1]) {
    fixed.box([BED_LENGTH, 0.01, 0.08], m.rubber, [-BED_LENGTH / 2, 0.006, side * 0.79]);
    fixed.box([BED_LENGTH, 0.024, 0.038], m.darker, [-BED_LENGTH / 2, 0.019, side * 0.79]);
  }
  for (let i = 0; i < sections; i++) {
    const panel = movingPart(root, `cover-section-${i + 1}`, [-segment * i, 0.04, 0], 'z', Math.PI);
    panels.push(panel.group);
    panel.geometry(new RoundedBoxGeometry(segment - 0.009, 0.026, 1.67, 2, 0.009),
      m.darker, [-segment / 2, 0, 0]);
    panel.box([segment - 0.04, 0.006, 1.57], m.dark, [-segment / 2, 0.016, 0]);
    for (const side of [-1, 1]) {
      panel.box([segment - 0.02, 0.008, 0.022], m.rubber, [-segment / 2, -0.017, side * 0.8]);
      if (i === 0 || i === sections - 1) {
        panel.box([0.04, 0.055, 0.04], m.darker, [-segment / 2, -0.04, side * 0.72]);
      }
    }
    if (i > 0) {
      panel.rod([0, 0.004, -0.80], [0, 0.004, 0.80], 0.012, m.rubber);
      for (const side of [-1, 1]) {
        panel.rod([0, 0.004, side * 0.74 - 0.032], [0, 0.004, side * 0.74 + 0.032], 0.014, m.steel);
      }
    }
    panel.finish(panel.group.name);
  }
  root.userData.motion = {
    action: 'cover',
    update: (progress: number) => {
      const step = progress * (sections - 1);
      for (let i = 1; i < sections; i++) {
        let x = -segment * i;
        let y = 0.04;
        let angle = 0;
        for (let hinge = sections - 1; hinge >= 1; hinge--) {
          if (i < hinge) continue;
          const fold = THREE.MathUtils.clamp(step - (sections - 1 - hinge), 0, 1);
          const radians = -Math.PI * fold;
          const pivot = -segment * hinge;
          const offset = x - pivot;
          const height = y - 0.04;
          x = pivot + offset * Math.cos(radians) - height * Math.sin(radians);
          y = 0.04 + offset * Math.sin(radians) + height * Math.cos(radians) + 0.028 * fold;
          angle += radians;
        }
        panels[i].position.set(x, y, 0);
        panels[i].rotation.z = angle;
      }
    },
  };
  return fixed.finish(root.name);
}

export function buildDoubleGan(m: EquipmentMaterials, variant: 'double' | 'chrome' | 'chp' = 'double') {
  const root = bedMount('double-gan-original');
  const b = new ModelBuilder(root);
  if (variant !== 'double') {
    const chrome = variant === 'chrome';
    const material = chrome ? m.chrome : m.darker;
    for (const side of [-1, 1]) {
      const z = side * 0.78;
      b.box([0.76, 0.036, 0.09], m.dark, [-0.47, 0.035, z]);
      if (chrome) {
        b.tube([[-0.12, 0.06, z], [-0.15, 0.49, z], [-0.31, 0.53, z * 0.95]], 0.044, material);
        b.rod([-0.32, 0.46, z], [-0.86, 0.08, z], 0.035, material);
      } else {
        b.box([0.10, 0.41, 0.09], material, [-0.16, 0.265, z], [0, 0, -0.20]);
        b.box([0.11, 0.57, 0.085], material, [-0.46, 0.27, z], [0, 0, -0.92]);
      }
      b.bolt([-0.18, 0.064, z], m.steel);
      b.bolt([-0.77, 0.064, z], m.steel);
    }
    if (chrome) {
      b.tube([[-0.3, 0.53, -0.74], [-0.35, 0.55, -0.55], [-0.35, 0.55, 0.55], [-0.3, 0.53, 0.74]], 0.044, material);
    } else {
      b.box([0.10, 0.075, 1.6], material, [-0.12, 0.48, 0]);
    }
    return b.finish(root.name);
  }
  for (const side of [-1, 1]) {
    const z = side * 0.804;
    b.box([1.20, 0.018, 0.087], m.rubber, [-0.67, 0.05, z]);
    b.box([1.18, 0.027, 0.078], m.darker, [-0.67, 0.071, z]);
    // Twin sweeping tubes and rearward tails, as in the supplied product.
    for (const offset of [0, -0.12]) {
      b.tube([
        [-0.13, 0.10, z + side * offset], [-0.13, 0.36, z + side * offset],
        [-0.23, 0.43, z + side * offset], [-0.39, 0.41, z + side * offset],
        [-0.61, 0.19, z + side * offset], [-0.87, 0.15, z + side * offset],
        [-1.23, 0.15, z + side * offset],
      ], 0.035, m.darker);
    }
    b.geometry(polygon([[-0.17, 0.14], [-0.2, 0.35], [-0.33, 0.35], [-0.51, 0.16]], 0.012, 0.008),
      m.alloy, [0, 0, z + side * 0.006]);
    for (const x of [-0.23, -0.41, -1.12]) {
      b.bolt([x, 0.165, z + side * 0.042], m.steel, [Math.PI / 2, 0, 0]);
    }
    b.box([0.22, 0.10, 0.018], m.dark, [-1.1, 0.14, z + side * 0.037]);
    for (let i = 0; i < 3; i++) b.box([0.012, 0.055, 0.002], m.rubber, [-1.04 - i * 0.04, 0.14, z + side * 0.048]);
    for (const x of [-0.15, -1.19]) b.bolt([x, 0.089, z], m.steel);
  }
  b.tube([[-0.2, 0.42, -0.79], [-0.17, 0.465, -0.65], [-0.17, 0.465, 0.65], [-0.2, 0.42, 0.79]], 0.035, m.darker);
  b.rod([-0.29, 0.30, -0.68], [-0.29, 0.30, 0.68], 0.018, m.dark);
  // A small unbranded brake-light insert; no copied wordmarks.
  b.box([0.024, 0.026, 0.28], m.stop, [-0.2, 0.455, 0]);
  return b.finish(root.name);
}
