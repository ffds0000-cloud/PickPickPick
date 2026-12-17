import * as THREE from 'three';

export function addLicensePlates(truck: THREE.Group, body: THREE.Group) {
  const image = document.createElement('canvas');
  image.width = 768;
  image.height = 192;
  const context = image.getContext('2d');
  if (!context) return;
  context.fillStyle = '#f6f5f2';
  context.fillRect(0, 0, image.width, image.height);
  context.strokeStyle = '#202020';
  context.lineWidth = 9;
  context.strokeRect(12, 12, image.width - 24, image.height - 24);
  context.fillStyle = '#19191b';
  context.font = 'bold 102px Arial, sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText('Pickupking.ru', image.width / 2, image.height / 2 + 5, image.width - 80);

  const texture = new THREE.CanvasTexture(image);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.MeshBasicMaterial({ map: texture });
  const geometry = new THREE.PlaneGeometry(0.42, 0.105);
  const ray = new THREE.Raycaster();
  const plates = new THREE.Group();
  plates.name = 'Pickupking.ru plates';
  truck.updateMatrixWorld(true);
  for (const [direction, height] of [[1, 0.62], [-1, 0.66]] as const) {
    ray.set(truck.localToWorld(new THREE.Vector3(direction * 5, height, 0)), new THREE.Vector3(-direction, 0, 0));
    const surface = ray.intersectObject(body, true)[0];
    const plate = new THREE.Mesh(geometry, material);
    plate.name = direction === 1 ? 'front-license-plate' : 'rear-license-plate';
    const x = surface ? truck.worldToLocal(surface.point).x : direction * 2.67;
    plate.position.set(x + direction * 0.025, height, 0);
    plate.userData.mountX = plate.position.x;
    plate.rotation.y = direction * Math.PI / 2;
    plates.add(plate);
  }
  truck.add(plates);
  return { plates, texture };
}
