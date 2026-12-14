import * as THREE from "three";
import { getGroundHeight } from "../terrain/terrain.js";

// Builds rocks as one instanced mesh of dented-looking stones.
export function createRocks(rockSpots) {
  const rockGroup = new THREE.Group();

  const rockGeometry = new THREE.DodecahedronGeometry(1.1, 0);
  const rockMaterial = new THREE.MeshStandardMaterial({
    color: "#ffffff",
    roughness: 1,
    flatShading: true,
  });
  const rockMesh = new THREE.InstancedMesh(
    rockGeometry,
    rockMaterial,
    rockSpots.length,
  );

  const dummyObject = new THREE.Object3D();
  const rockColor = new THREE.Color();

  for (let i = 0; i < rockSpots.length; i++) {
    const rockSpot = rockSpots[i];
    const scaleX = 0.7 + Math.random() * 1.3;
    const scaleY = 0.5 + Math.random() * 0.8;
    const scaleZ = 0.7 + Math.random() * 1.3;
    const groundY = getGroundHeight(rockSpot.placeX, rockSpot.placeZ);
    rockSpot.bodyRadius = Math.max(scaleX, scaleZ) * 0.95;

    dummyObject.position.set(rockSpot.placeX, groundY + scaleY * 0.35, rockSpot.placeZ);
    dummyObject.rotation.set(Math.random() * 0.5, Math.random() * Math.PI * 2, Math.random() * 0.5);
    dummyObject.scale.set(scaleX, scaleY, scaleZ);
    dummyObject.updateMatrix();
    rockMesh.setMatrixAt(i, dummyObject.matrix);
    rockColor.setHSL(0.25, 0.06, 0.36 + Math.random() * 0.24);
    rockMesh.setColorAt(i, rockColor);
  }

  rockMesh.instanceMatrix.needsUpdate = true;
  rockMesh.instanceColor.needsUpdate = true;
  rockMesh.castShadow = true;
  rockMesh.receiveShadow = true;

  rockGroup.add(rockMesh);
  return rockGroup;
}
