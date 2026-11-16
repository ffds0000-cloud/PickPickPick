// Run with Node 24: node scripts/verify-roller.mts
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { buildRoller, POER_ROLLER_MOUNT } from '../components/configurator/roller-model.ts';

for (const electric of [false, true]) {
  test(`${electric ? 'electric' : 'mechanical'} roller: fit and geometry budget`, () => {
    const materials = Object.fromEntries(
      ['darker', 'dark', 'rubber', 'steel', 'lamp'].map((name) => [
        name, new THREE.MeshStandardMaterial(),
      ]),
    ) as Record<'darker' | 'dark' | 'rubber' | 'steel' | 'lamp', THREE.Material>;
    const root = buildRoller(materials, electric);
    root.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromObject(root);
    assert.ok(bounds.min.x > -2.55, 'must not reach the tailgate exterior');
    assert.ok(bounds.max.x < -0.99, 'must stay behind the cab');
    assert.ok(bounds.min.z >= -0.851 && bounds.max.z <= 0.851, 'must fit bed rails');
    const curtain = root.getObjectByName('roller-curtain') as THREE.InstancedMesh;
    assert.equal(curtain.count, 28);
    assert.ok(new THREE.Box3().setFromObject(curtain).min.y > 1.33);
    assert.ok(root.getObjectByName('roller-cassette'));
    assert.ok(root.getObjectByName('roller-pull-rail'));
    let calls = 0;
    let triangles = 0;
    root.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      calls++;
      const geometry = object.geometry;
      for (const n of geometry.attributes.position.array) assert.ok(Number.isFinite(n));
      const count = geometry.index?.count ?? geometry.attributes.position.count;
      triangles += count / 3 * (object instanceof THREE.InstancedMesh ? object.count : 1);
      geometry.dispose();
      if (object instanceof THREE.InstancedMesh) object.dispose();
    });
    assert.ok(calls <= 9, `draw call budget exceeded: ${calls}`);
    assert.ok(triangles < 5000, `triangle budget exceeded: ${triangles}`);
    assert.ok(POER_ROLLER_MOUNT.rearHeight > 1.338, 'tailgate clearance required');
    Object.values(materials).forEach((material) => material.dispose());
  });
}
