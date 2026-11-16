import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export type PoerModel = {
  root: THREE.Group;
  stockWheels: THREE.Mesh[];
  stockBar: THREE.Mesh[];
  stockSteps: THREE.Mesh[];
};

type VehicleMaterials = {
  body: THREE.Material;
  dark: THREE.Material;
  darker: THREE.Material;
  rubber: THREE.Material;
  glass: THREE.Material;
  chrome: THREE.Material;
  alloy: THREE.Material;
  steel: THREE.Material;
  lamp: THREE.Material;
};

/** Original vehicle: Nieve5677, CC BY 4.0. See page attribution. */
export function loadPoer(
  materials: VehicleMaterials,
  onProgress: (value: number) => void,
): Promise<PoerModel> {
  return new Promise((resolve, reject) => {
    new GLTFLoader().load(
      '/configurator/model',
      (gltf) => {
        const root = gltf.scene;
        root.name = 'Great Wall Poer';
        const stockWheels: THREE.Mesh[] = [];
        const stockBar: THREE.Mesh[] = [];
        const stockSteps: THREE.Mesh[] = [];
        const replaced = new Set<THREE.Material>();
        const rearLamp = new THREE.MeshPhysicalMaterial({
          color: '#a51127',
          emissive: '#85081c',
          emissiveIntensity: 0.35,
          metalness: 0.1,
          roughness: 0.18,
          clearcoat: 1,
        });
        root.traverse((object) => {
          if (!(object instanceof THREE.Mesh)) return;
          const name = object.name.toLowerCase();
          const originals = Array.isArray(object.material)
            ? object.material
            : [object.material];
          originals.forEach((material) => replaced.add(material));
          let material = materials.dark;
          if (/^(01_car_body|0[2-6]_car_.*door|06_car_trunk)/.test(name)) {
            material = materials.body;
          } else if (/tire/.test(name)) {
            material = materials.rubber;
          } else if (/taillight/.test(name)) {
            material = /glass|red/.test(name) ? rearLamp : materials.darker;
          } else if (/headlamp_glass|headlamp_metal/.test(name)) {
            material = materials.lamp;
          } else if (/glass|mirror/.test(name)) {
            material = materials.glass;
          } else if (/black_metal|hub_black|chassis/.test(name)) {
            material = materials.darker;
          } else if (/metal/.test(name)) {
            material = materials.chrome;
          } else if (/brake_disc/.test(name)) {
            material = materials.steel;
          } else if (/line|black_plastic|inner/.test(name)) {
            material = materials.darker;
          }
          object.material = material;
          object.castShadow = true;
          object.receiveShadow = true;
          if (/^(19_|20_|21_|22_|23_)/.test(name)) stockWheels.push(object);
          if (/^47_/.test(name)) stockBar.push(object);
          // Reuse the detailed, licensed running boards at their exact
          // source mounts instead of replacing them with rectangular boxes.
          if (/^46_/.test(name)) {
            stockSteps.push(object);
            object.visible = false;
          }
        });
        replaced.forEach((material) => material.dispose());

        // Undo the exporter's 15.502 scale. Source nose points toward -X;
        // equipment is authored with the nose toward +X.
        root.scale.setScalar(1 / 15.502095222473145);
        root.rotation.y = Math.PI;
        root.updateMatrixWorld(true);
        const bounds = new THREE.Box3().setFromObject(root);
        root.position.y -= bounds.min.y;
        root.position.x -= (bounds.min.x + bounds.max.x) / 2;
        root.position.z -= (bounds.min.z + bounds.max.z) / 2;
        resolve({ root, stockWheels, stockBar, stockSteps });
      },
      (event) => {
        if (event.total > 0) onProgress(Math.round((event.loaded / event.total) * 100));
      },
      reject,
    );
  });
}

export function disposePoer(model: PoerModel) {
  const materials = new Set<THREE.Material>();
  model.root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    object.geometry.dispose();
    const list = Array.isArray(object.material) ? object.material : [object.material];
    list.forEach((material) => materials.add(material));
  });
  materials.forEach((material) => material.dispose());
}
