// Node 24: node scripts/verify-equipment.mts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { buildCanopy, buildDoubleGan, buildSectionCover } from '../components/configurator/bed-models.ts';
import { buildPickupBox } from '../components/configurator/pickupbox-model.ts';
import { buildDetailedWheels } from '../components/configurator/wheel-model.ts';
import { buildDetailedEquipment } from '../components/configurator/equipment-models.ts';
import { buildRoller } from '../components/configurator/roller-model.ts';
import type { EquipmentMaterials } from '../components/configurator/model-builder.ts';

const materials = Object.fromEntries(
  ['body', 'dark', 'darker', 'rubber', 'glass', 'steel', 'chrome', 'alloy', 'lamp', 'stop']
    .map((name) => [name, new THREE.MeshStandardMaterial()]),
) as EquipmentMaterials;

function check(root: THREE.Group, maxCalls: number, maxTriangles: number) {
  root.updateMatrixWorld(true);
  let calls = 0;
  let triangles = 0;
  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    calls++;
    const geometry = object.geometry;
    for (const n of geometry.attributes.position.array) assert.ok(Number.isFinite(n));
    triangles += (geometry.index?.count ?? geometry.attributes.position.count) / 3
      * (object instanceof THREE.InstancedMesh ? object.count : 1);
  });
  assert.ok(calls <= maxCalls, `${root.name}: ${calls} calls exceeds ${maxCalls}`);
  assert.ok(triangles <= maxTriangles, `${root.name}: ${triangles} triangles exceeds ${maxTriangles}`);
  return new THREE.Box3().setFromObject(root);
}

test('canopies have one or three distinct top-hinged doors and measured bed fit', () => {
  for (const aluminium of [false, true]) {
    const root = buildCanopy(materials, aluminium);
    const bounds = check(root, 18, 3500);
    assert.ok(bounds.min.x > -2.55 && bounds.max.x < -0.99, 'cab / tailgate clearance');
    assert.ok(bounds.min.z > -0.87 && bounds.max.z < 0.87);
    const doors: THREE.Object3D[] = [];
    root.traverse((o) => { if (o.userData.joint) doors.push(o); });
    assert.equal(doors.length, aluminium ? 3 : 1);
    assert.ok(root.getObjectByName('canopy-door-rear'));
    assert.equal(Boolean(root.getObjectByName('canopy-door-left')), aluminium);
    assert.equal(Boolean(root.getObjectByName('canopy-door-right')), aluminium);
    for (const door of doors) assert.ok(Number.isFinite(door.userData.joint.closed));
  }
});

test('NORD cover has three separate panels; historical 4/5-section IDs remain modelled', () => {
  for (const count of [3, 4, 5]) {
    const root = buildSectionCover(materials, count);
    check(root, 4 * count + 1, 2500);
    const parts: THREE.Object3D[] = [];
    root.traverse((o) => { if (o.userData.joint) parts.push(o); });
    assert.equal(parts.length, count);
    for (let i = 1; i <= count; i++) assert.ok(root.getObjectByName(`cover-section-${i}`));
  }
});

test('DOUBLE GAN is clear of the closed roller curtain', () => {
  const bar = buildDoubleGan(materials);
  // Compare heights in the shared sloping bed frame, not world AABBs
  // whose extrema occur at different longitudinal points.
  bar.position.set(0, 0, 0);
  bar.rotation.set(0, 0, 0);
  const barBounds = check(bar, 6, 3000);
  const roller = buildRoller(materials, false);
  roller.position.set(0, 0, 0);
  roller.rotation.set(0, 0, 0);
  roller.updateMatrixWorld(true);
  const curtain = roller.getObjectByName('roller-curtain')!;
  const curtainBounds = new THREE.Box3().setFromObject(curtain);
  assert.ok(barBounds.min.y > curtainBounds.max.y);
});

test('box sides mirror correctly and fit below roller / cover without reaching wheel housing front', () => {
  for (const left of [true, false]) {
    const root = buildPickupBox(materials, left);
    const bounds = check(root, 10, 1400);
    assert.ok(bounds.max.y < 1.325);
    assert.ok(bounds.min.x > -2.45 && bounds.max.x < -1.64);
    assert.ok(left ? bounds.max.z < 0 : bounds.min.z > 0, 'left = -Z, right = +Z');
    const swing = root.getObjectByName('pickupbox-swing')!;
    assert.equal(swing.userData.joint.axis, 'y');
    assert.ok(Math.abs(swing.userData.joint.maxAngle) > 3);
    assert.ok(root.getObjectByName('pickupbox-lid'));
  }
});

test('detailed wheels and equipment stay within bounded geometry budgets', () => {
  for (const offroad of [false, true]) {
    const bounds = check(buildDetailedWheels(materials, offroad), 24, 45000);
    assert.ok(bounds.min.y > -0.001, 'tyres must not sink below the floor');
  }
  check(buildDetailedEquipment(materials, new Set(['winch', 'lightbar', 'skid', 'towbar', 'pickupbox-left'])), 17, 11000);
});

test('pair option renders exactly two separate boxes without overlaps or duplicates', () => {
  const root = buildDetailedEquipment(materials, new Set(['pickupbox-both']));
  check(root, 20, 2800);
  const left = root.getObjectByName('pickupbox-left')!;
  const right = root.getObjectByName('pickupbox-right')!;
  assert.ok(left && right);
  assert.equal(root.children.length, 2);
  assert.equal(new THREE.Box3().setFromObject(left).intersectsBox(new THREE.Box3().setFromObject(right)), false);
  const mixed = buildDetailedEquipment(materials, new Set(['pickupbox-left', 'pickupbox-right', 'pickupbox-both']));
  assert.equal(mixed.children.length, 2);
});
