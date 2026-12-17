import * as THREE from 'three';
import { ModelBuilder, polygon, type EquipmentMaterials } from './model-builder.ts';

const RADIUS = 0.352;

/** Unbranded aftermarket equivalents. Stock wheels retain the licensed Poer mesh. */
export function buildDetailedWheels(m: EquipmentMaterials, beadlock?: THREE.Material) {
  const b = new ModelBuilder();
  const rimRadius = beadlock ? 0.224 : 0.254;
  const treadCount = beadlock ? 40 : 56;
  const tyreProfile = [
    [rimRadius, -0.128], [0.28, -0.147], [0.32, -0.14],
    [RADIUS - 0.007, -0.092], [RADIUS, -0.06], [RADIUS, 0.06],
    [RADIUS - 0.007, 0.092], [0.32, 0.14], [0.28, 0.147],
    [rimRadius, 0.128], [rimRadius, -0.128],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  b.geometry(new THREE.LatheGeometry(tyreProfile, 48), m.rubber, [0, 0, 0], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < treadCount; i++) {
    const angle = i * Math.PI * 2 / treadCount;
    for (const side of [-1, 1]) {
      b.box([beadlock ? 0.032 : 0.019, 0.009, 0.09], m.darker,
        [Math.cos(angle) * 0.345, Math.sin(angle) * 0.345, side * 0.054],
        [0, 0, angle - Math.PI / 2 + side * 0.12]);
    }
  }
  for (const side of [-1, 1]) {
    // Rim lips, sidewall bead and embossed concentric tyre mould lines.
    for (const [radius, tube, material] of [
      [rimRadius, 0.009, beadlock ?? m.alloy], [rimRadius - 0.018, 0.004, m.chrome],
      [0.291, 0.0015, m.darker], [0.309, 0.0015, m.darker],
    ] as const) {
      b.geometry(new THREE.TorusGeometry(radius, tube, 6, 48), material, [0, 0, side * 0.14]);
    }
    // Visible brake rotor behind the open spokes, with drilled holes.
    const rotor = new THREE.Shape();
    rotor.absarc(0, 0, 0.168, 0, Math.PI * 2, false);
    const hubHole = new THREE.Path();
    hubHole.absarc(0, 0, 0.048, 0, Math.PI * 2, true);
    rotor.holes.push(hubHole);
    for (let i = 0; i < 18; i++) {
      const angle = i * Math.PI * 2 / 18;
      const hole = new THREE.Path();
      hole.absarc(Math.cos(angle) * 0.143, Math.sin(angle) * 0.143, 0.0045, 0, Math.PI * 2, true);
      rotor.holes.push(hole);
    }
    b.geometry(new THREE.ShapeGeometry(rotor, 5), m.steel, [0, 0, side * 0.095],
      side < 0 ? [0, Math.PI, 0] : undefined);
    b.box([0.045, 0.10, 0.035], m.dark, [0.12, 0.04, side * 0.105], [0, 0, -0.4]);
    const count = beadlock ? 6 : 10;
    for (let i = 0; i < count; i++) {
      const angle = i * Math.PI * 2 / count;
      b.geometry(polygon([
        [0.046, -0.018], [rimRadius - 0.012, -0.026],
        [rimRadius - 0.004, -0.005], [0.115, 0.026], [0.046, 0.016],
      ], 0.023, 0.002), beadlock ?? m.alloy,
      [0, 0, side * 0.139], [0, 0, angle]);
    }
    b.geometry(new THREE.CylinderGeometry(0.053, 0.057, 0.035, 24),
      m.alloy, [0, 0, side * 0.154], [Math.PI / 2, 0, 0]);
    b.geometry(new THREE.CylinderGeometry(0.026, 0.026, 0.004, 24),
      m.darker, [0, 0, side * 0.174], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 6; i++) {
      const angle = i * Math.PI / 3;
      b.geometry(new THREE.CylinderGeometry(0.007, 0.007, 0.012, 6),
        m.chrome, [Math.cos(angle) * 0.039, Math.sin(angle) * 0.039, side * 0.177],
        [Math.PI / 2, 0, 0]);
    }
    b.rod([0, rimRadius - 0.008, side * 0.142], [0, rimRadius - 0.026, side * 0.154], 0.003, m.rubber);
    if (beadlock) {
      for (let i = 0; i < 20; i++) {
        const a = i * Math.PI * 2 / 20;
        b.geometry(new THREE.CylinderGeometry(0.0035, 0.0035, 0.003, 6), m.steel,
          [Math.cos(a) * (rimRadius - 0.003), Math.sin(a) * (rimRadius - 0.003), side * 0.152],
          [Math.PI / 2, 0, 0]);
      }
    }
  }
  const prototype = b.finish('aftermarket-wheel');
  const root = new THREE.Group();
  for (const x of [1.747, -1.494]) {
    for (const side of [-1, 1]) {
      const wheel = prototype.clone(true);
      wheel.position.set(x, RADIUS, side * 0.9);
      root.add(wheel);
    }
  }
  return root;
}
