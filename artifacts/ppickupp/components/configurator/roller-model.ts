import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

type RollerMaterials = {
  darker: THREE.Material;
  dark: THREE.Material;
  rubber: THREE.Material;
  steel: THREE.Material;
  lamp: THREE.Material;
  stop: THREE.Material;
};

/**
 * Original, unbranded geometry informed by the user's roller photographs.
 * No vendor meshes, textures or logos are used. This is not a PT CAD model
 * and does not establish that the Sollers product fits a Poer.
 *
 * Coordinates measured on the normalized Nieve5677 Poer mesh:
 * bed-side upper surfaces: (-1.05, 1.312, ±0.850),
 * (-2.40, 1.333, ±0.857); tailgate top: y=1.338.
 * Mount sits above those surfaces with clearance, not at the old y=1.28.
 * Dimensions are scene metres, not manufacturing measurements.
 */
export const POER_ROLLER_MOUNT = Object.freeze({
  front: -1.025,
  rear: -2.515,
  frontHeight: 1.325,
  rearHeight: 1.345,
  halfWidth: 0.85,
});

function roundedRect(width: number, height: number, radius: number) {
  const s = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  s.moveTo(x + radius, y);
  s.lineTo(x + width - radius, y);
  s.quadraticCurveTo(x + width, y, x + width, y + radius);
  s.lineTo(x + width, y + height - radius);
  s.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  s.lineTo(x + radius, y + height);
  s.quadraticCurveTo(x, y + height, x, y + height - radius);
  s.lineTo(x, y + radius);
  s.quadraticCurveTo(x, y, x + radius, y);
  return s;
}

/** Extruded aluminium profile, centered along Z. */
function profile(width: number, height: number, depth: number, radius: number) {
  const geo = new THREE.ExtrudeGeometry(roundedRect(width, height, radius), {
    depth, steps: 1, bevelEnabled: false, curveSegments: 3,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

/**
 * Closed roller with individually instanced crowned slats. Static profiles
 * are merged by material: detail does not add one draw call per fastener.
 * Keep the curtain, cassette and end rail separate for future animation.
 */
export function buildRoller(mats: RollerMaterials, variant: 'standard' | 'premium' | 'd3') {
  const electric = variant === 'd3';
  const mount = POER_ROLLER_MOUNT;
  const length = mount.front - mount.rear;
  const root = new THREE.Group();
  root.name = variant === 'premium' ? 'roller-premium-original'
    : electric ? 'roller-electric-original' : 'roller-mech-original';
  root.position.set(mount.front, mount.frontHeight, 0);
  root.rotation.z = Math.atan2(mount.frontHeight - mount.rearHeight, length);
  const fixed = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const add = (
    geo: THREE.BufferGeometry, mat: THREE.Material,
    x: number, y: number, z: number, rotation?: THREE.Euler,
  ) => {
    if (geo.index) {
      const indexed = geo;
      geo = indexed.toNonIndexed();
      indexed.dispose();
    }
    if (rotation) geo.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(rotation));
    geo.translate(x, y, z);
    const list = fixed.get(mat) ?? [];
    list.push(geo);
    fixed.set(mat, list);
  };
  const box = (
    w: number, h: number, d: number, mat: THREE.Material,
    x: number, y: number, z: number,
  ) => add(new THREE.BoxGeometry(w, h, d), mat, x, y, z);
  const screw = (x: number, y: number, z: number) => {
    add(new THREE.CylinderGeometry(0.0035, 0.0035, 0.002, 6), mats.steel, x, y, z);
    box(0.004, 0.0005, 0.0008, mats.darker, x, y + 0.0012, z);
  };

  // Two hollow-looking longitudinal guide profiles with a recessed T-slot,
  // inner gutter, rubber bed seal and moulded end caps.
  for (const side of [-1, 1]) {
    const z = side * (mount.halfWidth - 0.047);
    box(length, 0.006, 0.094, mats.rubber, -length / 2, 0.003, z);
    box(length, 0.023, 0.094, mats.darker, -length / 2, 0.0175, z);
    for (const edge of [-1, 1]) {
      box(length - 0.026, 0.010, 0.018, mats.dark,
        -length / 2, 0.034, z + edge * 0.032);
    }
    box(length - 0.032, 0.003, 0.017, mats.rubber, -length / 2, 0.03, z);
    // Curtain weatherstrip sits under the overhanging guide lip.
    box(length - 0.04, 0.009, 0.010, mats.rubber,
      -length / 2, 0.016, side * 0.755);
    for (const x of [-0.015, -length + 0.015]) {
      box(0.03, 0.036, 0.094, mats.darker, x, 0.021, z);
    }
    for (const x of [-0.1, -0.56, -1.05, -length + 0.05]) {
      screw(x, 0.040, z + side * 0.03);
    }
    // Bed clamps are inside the opening, never outside the truck body.
    for (const x of [-0.28, -0.76, -length + 0.18]) {
      box(0.048, 0.055, 0.012, mats.darker, x, -0.026, side * 0.737);
      box(0.048, 0.012, 0.04, mats.darker, x, -0.048, side * 0.72);
      add(new THREE.CylinderGeometry(0.005, 0.005, 0.038, 6),
        mats.steel, x, -0.025, side * 0.713);
    }
  }

  const cassette = new THREE.Group();
  cassette.name = 'roller-cassette';
  const caseMesh = new THREE.Mesh(profile(0.235, 0.185, 1.493, 0.035), mats.darker);
  caseMesh.position.set(-0.132, -0.062, 0);
  cassette.add(caseMesh);
  root.add(cassette);
  // Wide removable cassette lid and its seam / fasteners.
  box(0.241, 0.012, 1.495, mats.dark, -0.132, 0.035, 0);
  box(0.003, 0.002, 1.46, mats.rubber, -0.25, 0.042, 0);
  for (const z of [-0.69, -0.35, 0.35, 0.69]) screw(-0.041, 0.042, z);
  for (const side of [-1, 1]) {
    add(profile(0.229, 0.178, 0.012, 0.032), mats.dark,
      -0.132, -0.062, side * 0.749);
    const hose = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.17, -0.135, side * 0.7),
      new THREE.Vector3(-0.18, -0.19, side * 0.70),
      new THREE.Vector3(-0.24, -0.25, side * 0.69),
    ]);
    add(new THREE.TubeGeometry(hose, 8, 0.008, 6, false), mats.rubber, 0, 0, 0);
  }

  // Slightly crowned, interlocking lamella profile instead of flat boxes.
  const start = -0.267;
  const end = -length + 0.069;
  const count = variant === 'premium' ? 34 : 28;
  const pitch = (start - end) / count;
  const slat = new THREE.Shape();
  slat.moveTo(-pitch / 2 + 0.0007, -0.009);
  slat.lineTo(pitch / 2 - 0.0007, -0.009);
  slat.lineTo(pitch / 2 - 0.0007, -0.001);
  slat.quadraticCurveTo(0, 0.004, -pitch / 2 + 0.0007, -0.001);
  slat.closePath();
  const slatGeometry = new THREE.ExtrudeGeometry(slat, {
    depth: 1.522, bevelEnabled: false, curveSegments: 3, steps: 1,
  });
  slatGeometry.translate(0, 0, -0.761);
  const curtain = new THREE.InstancedMesh(slatGeometry, mats.darker, count);
  curtain.name = 'roller-curtain';
  for (let i = 0; i < count; i++) {
    curtain.setMatrixAt(i, new THREE.Matrix4().makeTranslation(
      start - pitch * (i + 0.5), 0.026, 0,
    ));
  }
  curtain.instanceMatrix.needsUpdate = true;
  curtain.computeBoundingBox();
  curtain.computeBoundingSphere();
  root.add(curtain);

  const endRail = new THREE.Group();
  endRail.name = 'roller-pull-rail';
  endRail.position.set(-length + 0.037, 0.024, 0);
  const endMesh = new THREE.Mesh(profile(0.064, 0.028, 1.52, 0.007), mats.dark);
  endRail.add(endMesh);
  const handle = new THREE.Mesh(profile(0.044, 0.013, variant === 'premium' ? 0.22 : 0.14, 0.005), mats.rubber);
  handle.position.set(0, variant === 'premium' ? 0.011 : 0.019, 0);
  endRail.add(handle);
  if (variant === 'premium') {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.18, 0.022), mats.rubber);
    strap.position.set(-0.02, -0.084, -0.28);
    strap.rotation.z = -0.15;
    endRail.add(strap);
  }
  if (electric) {
    const brakeLight = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.017, 1.26), mats.stop);
    brakeLight.position.set(-0.032, 0, 0);
    endRail.add(brakeLight);
  }
  // Recessed grip, metallic lock barrel and visible key slot.
  const lock = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.003, 12), mats.steel);
  lock.position.set(0, 0.027, 0.055);
  endRail.add(lock);
  box(0.018, 0.015, 1.5, mats.rubber, -length + 0.005, 0.014, 0);
  root.add(endRail);
  const closedRail = endRail.position.x;
  root.userData.motion = {
    action: 'roller',
    update: (progress: number) => {
      curtain.count = Math.round(count * (1 - progress));
      curtain.position.x = pitch * (count * progress - Math.round(count * progress));
      endRail.position.x = THREE.MathUtils.lerp(closedRail, start, progress);
    },
  };
  if (electric) {
    box(0.055, 0.055, 0.19, mats.darker, -0.14, -0.095, 0.65);
    box(0.018, 0.014, 0.28, mats.lamp, -0.26, -0.045, 0);
  }

  for (const [material, geometries] of fixed) {
    const merged = mergeGeometries(geometries, false);
    geometries.forEach((geo) => geo.dispose());
    if (!merged) throw new Error('Не удалось собрать профили роллеты');
    const part = new THREE.Mesh(merged, material);
    part.name = 'roller-fixed-profiles';
    root.add(part);
  }
  root.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      object.castShadow = true;
      object.receiveShadow = true;
    }
  });
  return root;
}
