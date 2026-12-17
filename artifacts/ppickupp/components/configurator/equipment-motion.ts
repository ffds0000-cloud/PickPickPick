import type * as THREE from 'three';

export type EquipmentAction = 'roller' | 'cover' | 'canopy-side' | 'canopy-rear' | 'canopy-roof' | 'box';

type Joint = { axis: 'x' | 'y' | 'z'; closed: number; maxAngle: number };

function stage(progress: number, start: number, end: number) {
  const fraction = Math.min(1, Math.max(0, (progress - start) / (end - start)));
  return fraction * fraction * (3 - 2 * fraction);
}

export function pickupBoxTailgate(progress: number) {
  return stage(progress, 0, 0.19);
}

export function animateEquipment(
  root: THREE.Object3D,
  progress: Partial<Record<EquipmentAction, number>>,
) {
  const box = progress.box ?? 0;
  root.traverse(object => {
    const motion = object.userData.motion as
      { action: EquipmentAction; update: (progress: number) => void } | undefined;
    if (motion) motion.update(progress[motion.action] ?? 0);

    const joint = object.userData.joint as Joint | undefined;
    if (!joint) return;
    const name = object.name;
    const amount = name === 'canopy-door-rear' ? (progress['canopy-rear'] ?? 0)
      : name === 'canopy-roof-hatch' ? (progress['canopy-roof'] ?? 0)
      : name.startsWith('canopy-door-') ? (progress['canopy-side'] ?? 0)
      : name === 'pickupbox-swing' ? stage(box, 0.19, 0.72)
      : name === 'pickupbox-lid' ? stage(box, 0.77, 1)
      : undefined;
    if (amount !== undefined) object.rotation[joint.axis] = joint.closed + joint.maxAngle * amount;
  });
}
