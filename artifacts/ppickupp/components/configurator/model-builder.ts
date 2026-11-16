import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export type EquipmentMaterials = {
  body: THREE.Material;
  dark: THREE.Material;
  darker: THREE.Material;
  rubber: THREE.Material;
  glass: THREE.Material;
  steel: THREE.Material;
  chrome: THREE.Material;
  alloy: THREE.Material;
  lamp: THREE.Material;
  stop: THREE.Material;
};
export type Point = [number, number, number];

/** Batch static detail by material, independently for each articulated part. */
export class ModelBuilder {
  private parts = new Map<THREE.Material, THREE.BufferGeometry[]>();
  readonly group: THREE.Group;
  constructor(group = new THREE.Group()) { this.group = group; }

  geometry(geometry: THREE.BufferGeometry, material: THREE.Material, position: Point = [0, 0, 0], rotation?: Point) {
    if (geometry.index) {
      const indexed = geometry;
      geometry = indexed.toNonIndexed();
      indexed.dispose();
    }
    if (rotation) geometry.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rotation)));
    geometry.translate(...position);
    const list = this.parts.get(material) ?? [];
    list.push(geometry);
    this.parts.set(material, list);
  }

  box(size: Point, material: THREE.Material, position: Point, rotation?: Point) {
    this.geometry(new THREE.BoxGeometry(...size), material, position, rotation);
  }

  rod(a: Point, b: Point, radius: number, material: THREE.Material, segments = 10) {
    const from = new THREE.Vector3(...a);
    const to = new THREE.Vector3(...b);
    const delta = to.clone().sub(from);
    const geometry = new THREE.CylinderGeometry(radius, radius, delta.length(), segments);
    geometry.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize()));
    this.geometry(geometry, material, from.add(to).multiplyScalar(0.5).toArray() as Point);
  }

  tube(points: Point[], radius: number, material: THREE.Material, segments = 24) {
    this.geometry(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), segments, radius, 8, false), material);
  }

  bolt(position: Point, material: THREE.Material, rotation?: Point) {
    this.geometry(new THREE.CylinderGeometry(0.004, 0.004, 0.004, 6), material, position, rotation);
  }

  finish(name: string) {
    for (const [material, list] of this.parts) {
      const geometry = mergeGeometries(list, false);
      list.forEach((g) => g.dispose());
      if (!geometry) throw new Error(`Не удалось собрать модель: ${name}`);
      const mesh = new THREE.Mesh(geometry, material);
      mesh.castShadow = mesh.receiveShadow = true;
      this.group.add(mesh);
    }
    this.parts.clear();
    this.group.name = name;
    return this.group;
  }
}

export function polygon(points: [number, number][], depth: number, bevel = 0) {
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel,
    bevelSegments: 2, steps: 1, curveSegments: 6,
  });
  geometry.translate(0, 0, -depth / 2);
  return geometry;
}

export function movingPart(parent: THREE.Group, name: string, pivot: Point, axis: 'x' | 'y' | 'z', maxAngle: number) {
  const group = new THREE.Group();
  group.name = name;
  group.position.set(...pivot);
  group.userData.joint = { axis, closed: 0, maxAngle };
  parent.add(group);
  return new ModelBuilder(group);
}
