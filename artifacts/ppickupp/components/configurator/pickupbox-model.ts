import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { ModelBuilder, movingPart, polygon, type EquipmentMaterials } from './model-builder.ts';

/** Original unbranded swing-box, 750 × 370 × 210 mm reference envelope. */
export function buildPickupBox(m: EquipmentMaterials, left: boolean) {
  // Vehicle faces +X with Y up: driver's left is -Z.
  const side = left ? -1 : 1;
  const root = new THREE.Group();
  root.name = left ? 'pickupbox-left' : 'pickupbox-right';
  const mount = new ModelBuilder(root);
  const pivot: [number, number, number] = [-2.57, 0.875, side * 0.79];
  const hinge = movingPart(root, 'pickupbox-swing', pivot, 'y', side * Math.PI * 0.92);
  const swing = new ModelBuilder();
  swing.group.position.z = -side * 0.08;
  hinge.group.add(swing.group);
  // Shaped underside clears the rear wheel housing, unlike a rectangular box.
  const outline: [number, number][] = [
    [0, 0.02], [0.34, 0.02], [0.42, 0.09], [0.51, 0.20],
    [0.73, 0.20], [0.75, 0.33], [0.73, 0.35], [0.02, 0.35],
  ];
  for (const z of [-0.105, 0.105]) {
    swing.geometry(polygon(outline, 0.009, 0.003), m.darker, [0, 0, z]);
    // Moulded ribs and recessed label plate without vendor wordmarks.
    for (let i = 0; i < 4; i++) {
      swing.box([0.012, 0.14, 0.008], m.dark, [0.08 + i * 0.075, 0.12, z * 1.055]);
    }
    swing.box([0.28, 0.065, 0.008], m.rubber, [0.4, 0.275, z * 1.055]);
    for (const x of [0.04, 0.70]) {
      swing.box([0.047, 0.029, 0.014], m.dark, [x, 0.32, z * 1.06]);
    }
  }
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i];
    const b = outline[(i + 1) % outline.length];
    if (a[1] >= 0.33 && b[1] >= 0.33) continue; // leave the top open
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    swing.box([length, 0.009, 0.21], m.darker,
      [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0],
      [0, 0, Math.atan2(b[1] - a[1], b[0] - a[0])]);
  }
  const lid = movingPart(swing.group, 'pickupbox-lid', [0.375, 0.35, side * 0.105], 'x', side * Math.PI * 0.38);
  lid.geometry(new RoundedBoxGeometry(0.76, 0.03, 0.228, 2, 0.01), m.dark,
    [0, 0.015, -side * 0.105]);
  lid.box([0.64, 0.008, 0.15], m.darker, [0, 0.034, -side * 0.105]);
  for (const x of [-0.25, 0.25]) {
    lid.rod([x - 0.035, 0, 0], [x + 0.035, 0, 0], 0.008, m.darker);
  }
  lid.geometry(new THREE.CylinderGeometry(0.008, 0.008, 0.004, 12),
    m.steel, [0, 0.04, -side * 0.18]);
  lid.box([0.016, 0.003, 0.045], m.rubber, [0, 0.041, -side * 0.14]);
  lid.finish(lid.group.name);
  swing.finish('pickupbox-shell');
  // Vertical pin, two hinge leaves and pull-to-release rod.
  mount.box([0.04, 0.31, 0.018], m.darker, [-2.42, 1.08, side * 0.72]);
  mount.rod([-2.57, 0.91, side * 0.79], [-2.57, 1.17, side * 0.79], 0.009, m.steel);
  for (const y of [0.93, 1.14]) {
    mount.rod([-2.57, y, side * 0.79], [-2.42, y, side * 0.72], 0.013, m.darker);
  }
  mount.rod([-2.35, 1.05, side * 0.71], [-2.22, 1.05, side * 0.71], 0.004, m.steel);
  mount.box([0.048, 0.027, 0.018], m.rubber, [-2.22, 1.05, side * 0.71]);
  return mount.finish(root.name);
}
