import * as THREE from 'three';

export interface SkidTrailsSystem {
  group: THREE.Group;
  pushMarks: (wheelWorldPositions: THREE.Vector3[], yaw: number, intensity: number) => void;
  reset: () => void;
  dispose: () => void;
}

/** Instanced wet hydroplane / displaced-water skid marks left behind all 4 tires during blowout & slide */
export function buildSkidTrails(maxMarks = 180): SkidTrailsSystem {
  const group = new THREE.Group();
  const geo = new THREE.PlaneGeometry(0.32, 0.72);
  geo.rotateX(-Math.PI / 2);

  const mat = new THREE.MeshBasicMaterial({
    color: 0x05070a,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  const mesh = new THREE.InstancedMesh(geo, mat, maxMarks);
  mesh.frustumCulled = false;
  mesh.count = 0;
  group.add(mesh);

  const dummy = new THREE.Object3D();
  let cursor = 0;
  let totalPlaced = 0;

  const pushMarks = (wheelWorldPositions: THREE.Vector3[], yaw: number, intensity: number) => {
    if (intensity < 0.08) return;
    for (let i = 0; i < wheelWorldPositions.length; i++) {
      const wp = wheelWorldPositions[i];
      dummy.position.set(wp.x, 0.017, wp.z);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.set(0.85 + intensity * 0.4, 1, 0.9 + intensity * 0.65);
      dummy.updateMatrix();
      mesh.setMatrixAt(cursor % maxMarks, dummy.matrix);
      cursor++;
      if (totalPlaced < maxMarks) totalPlaced++;
    }
    mesh.count = totalPlaced;
    mesh.instanceMatrix.needsUpdate = true;
  };

  const reset = () => {
    cursor = 0;
    totalPlaced = 0;
    mesh.count = 0;
  };

  const dispose = () => {
    geo.dispose();
    mat.dispose();
  };

  return { group, pushMarks, reset, dispose };
}
