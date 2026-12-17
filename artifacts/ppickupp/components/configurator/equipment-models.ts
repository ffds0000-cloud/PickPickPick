import * as THREE from 'three';
import { ModelBuilder, type EquipmentMaterials } from './model-builder.ts';
import { buildPickupBox } from './pickupbox-model.ts';
import type { ConfiguratorGeometry } from '../../lib/configurator.ts';

/** Original, unbranded hardware. No purchased or third-party model files. */
export function buildDetailedEquipment(m: EquipmentMaterials, keys: Set<ConfiguratorGeometry>) {
  const b = new ModelBuilder();
  if (keys.has('pickupbox-left') || keys.has('pickupbox-both')) b.group.add(buildPickupBox(m, true));
  if (keys.has('pickupbox-right') || keys.has('pickupbox-both')) b.group.add(buildPickupBox(m, false));
  if (keys.has('steps')) {
    for (const side of [-1, 1]) {
      const z = side * 0.96;
      b.tube([[-0.84, 0.49, z * 0.94], [-0.74, 0.43, z],
        [0.94, 0.43, z], [1.06, 0.49, z * 0.94]], 0.031, m.darker);
      for (const x of [-0.61, 0.70]) b.rod([x, 0.43, z], [x, 0.45, side * 0.77], 0.018, m.steel);
    }
  }
  if (keys.has('molle')) {
    for (const side of [-1, 1]) {
      const z = side * 0.81;
      for (let i = 0; i < 13; i++) b.box([0.031, 0.28, 0.012], m.darker, [-1.04 - i * 0.10, 1.11, z]);
      for (const y of [0.98, 1.05, 1.12, 1.19, 1.24]) b.box([1.23, 0.023, 0.013], m.darker, [-1.65, y, z]);
    }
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
  return b.finish('detailed-equipment');
}
