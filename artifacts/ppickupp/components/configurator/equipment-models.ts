import * as THREE from 'three';
import { ModelBuilder, type EquipmentMaterials } from './model-builder.ts';
import { buildPickupBox } from './pickupbox-model.ts';
import type { ConfiguratorGeometry } from '../../lib/configurator.ts';

/** Original, unbranded hardware. No purchased or third-party model files. */
export function buildDetailedEquipment(m: EquipmentMaterials, keys: Set<ConfiguratorGeometry>) {
  const b = new ModelBuilder();
  if (keys.has('pickupbox-left') || keys.has('pickupbox-both')) b.group.add(buildPickupBox(m, true));
  if (keys.has('pickupbox-right') || keys.has('pickupbox-both')) b.group.add(buildPickupBox(m, false));
  if (keys.has('winch')) {
    b.box([0.26, 0.018, 0.72], m.darker, [2.67, 0.475, 0]);
    b.rod([2.72, 0.565, -0.21], [2.72, 0.565, 0.21], 0.055, m.steel, 24);
    for (const side of [-1, 1]) {
      b.box([0.16, 0.17, 0.035], m.darker, [2.71, 0.565, side * 0.23]);
      b.rod([2.71, 0.565, side * 0.25], [2.71, 0.565, side * 0.36], 0.06, m.dark, 16);
      b.bolt([2.72, 0.66, side * 0.23], m.steel);
    }
    for (let i = 0; i < 24; i++) {
      b.geometry(new THREE.TorusGeometry(0.059, 0.0035, 5, 20), m.darker,
        [2.72, 0.565, -0.20 + i * 0.017]);
    }
    b.box([0.15, 0.065, 0.16], m.dark, [2.72, 0.68, 0.1]);
    // Hawse fairlead has an actual open slot, not a dark painted rectangle.
    for (const side of [-1, 1]) b.rod([2.82, 0.54, side * 0.15], [2.82, 0.60, side * 0.15], 0.012, m.chrome);
    for (const y of [0.54, 0.60]) b.rod([2.82, y, -0.15], [2.82, y, 0.15], 0.012, m.chrome);
    b.tube([[2.82, 0.57, 0], [2.86, 0.53, 0], [2.86, 0.49, 0.02]], 0.004, m.darker, 8);
    b.geometry(new THREE.TorusGeometry(0.021, 0.006, 6, 12, Math.PI * 1.65), m.steel,
      [2.86, 0.48, 0.02], [0, Math.PI / 2, 0]);
  }
  if (keys.has('lightbar')) {
    // 20-inch unit, rather than the former 1.42 m wide solid lamp.
    b.box([0.085, 0.072, 0.53], m.darker, [0.64, 1.92, 0]);
    b.box([0.012, 0.055, 0.495], m.dark, [0.687, 1.92, 0]);
    for (let i = 0; i < 12; i++) {
      const z = -0.227 + i * 0.0413;
      b.geometry(new THREE.CylinderGeometry(0.018, 0.015, 0.008, 10),
        m.chrome, [0.695, 1.92, z], [0, 0, Math.PI / 2]);
      b.geometry(new THREE.CylinderGeometry(0.009, 0.009, 0.009, 8),
        m.lamp, [0.699, 1.92, z], [0, 0, Math.PI / 2]);
    }
    for (let i = 0; i < 7; i++) b.box([0.07, 0.068, 0.006], m.dark, [0.606, 1.92, -0.23 + i * 0.077]);
    for (const side of [-1, 1]) {
      b.box([0.065, 0.06, 0.022], m.darker, [0.64, 1.865, side * 0.24]);
      b.box([0.095, 0.008, 0.06], m.rubber, [0.64, 1.839, side * 0.24]);
      b.bolt([0.64, 1.966, side * 0.256], m.steel);
    }
  }
  if (keys.has('skid')) {
    for (const [x, length, width] of [[1.85, 0.78, 0.72], [0.95, 0.62, 0.62], [0.22, 0.62, 0.52]]) {
      const shape = new THREE.Shape([
        new THREE.Vector2(-length / 2 + 0.06, -width / 2),
        new THREE.Vector2(length / 2 - 0.06, -width / 2),
        new THREE.Vector2(length / 2, -width / 2 + 0.06),
        new THREE.Vector2(length / 2, width / 2 - 0.06),
        new THREE.Vector2(length / 2 - 0.06, width / 2),
        new THREE.Vector2(-length / 2 + 0.06, width / 2),
        new THREE.Vector2(-length / 2, width / 2 - 0.06),
        new THREE.Vector2(-length / 2, -width / 2 + 0.06),
      ]);
      for (const side of [-1, 1]) {
        for (const end of [-1, 1]) {
          const hole = new THREE.Path();
          hole.absarc(end * (length / 2 - 0.08), side * (width / 2 - 0.06), 0.012, 0, Math.PI * 2, true);
          shape.holes.push(hole);
          b.bolt([x + end * (length / 2 - 0.08), 0.31, side * (width / 2 - 0.06)], m.steel);
        }
      }
      const drain = new THREE.Path();
      drain.absarc(0, 0, 0.035, 0, Math.PI * 2, true);
      shape.holes.push(drain);
      b.geometry(new THREE.ExtrudeGeometry(shape, {depth: 0.004, bevelEnabled: false, curveSegments: 8}),
        m.alloy, [x, 0.30, 0], [Math.PI / 2, 0, 0]);
      for (const side of [-1, 1]) b.box([length - 0.16, 0.025, 0.004], m.alloy, [x, 0.311, side * (width / 2 - 0.015)]);
    }
  }
  if (keys.has('towbar')) {
    b.box([0.12, 0.085, 1.02], m.darker, [-2.56, 0.355, 0]);
    for (const side of [-1, 1]) {
      b.box([0.24, 0.055, 0.07], m.dark, [-2.50, 0.37, side * 0.46]);
      for (const x of [-2.43, -2.58]) b.bolt([x, 0.40, side * 0.46], m.steel);
    }
    b.box([0.29, 0.06, 0.06], m.darker, [-2.75, 0.345, 0]);
    b.tube([[-2.83, 0.345, 0], [-2.89, 0.37, 0], [-2.91, 0.43, 0]], 0.018, m.darker, 10);
    b.geometry(new THREE.SphereGeometry(0.025, 16, 10), m.chrome, [-2.91, 0.45, 0]);
    b.rod([-2.78, 0.345, -0.06], [-2.78, 0.345, 0.06], 0.006, m.steel);
    b.geometry(new THREE.CylinderGeometry(0.027, 0.027, 0.028, 16), m.rubber, [-2.77, 0.37, 0.13], [0, 0, Math.PI / 2]);
  }
  return b.finish('detailed-equipment');
}
