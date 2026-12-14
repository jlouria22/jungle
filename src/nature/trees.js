import * as THREE from "three";
import { getGroundHeight } from "../terrain/terrain.js";

// Builds many trees as three instanced meshes: trunks and two canopy layers.
export function createTrees(treeSpots) {
  const treeGroup = new THREE.Group();

  const trunkGeometry = new THREE.CylinderGeometry(0.18, 0.36, 3.4, 7);
  trunkGeometry.translate(0, 1.7, 0);
  const trunkMaterial = new THREE.MeshStandardMaterial({
    color: "#ffffff",
    roughness: 1,
  });
  const trunkMesh = new THREE.InstancedMesh(
    trunkGeometry,
    trunkMaterial,
    treeSpots.length,
  );

  const canopyGeometry = new THREE.IcosahedronGeometry(2, 1);
  canopyGeometry.scale(1.15, 0.72, 1.15);
  const canopyMaterial = new THREE.MeshStandardMaterial({
    color: "#ffffff",
    roughness: 0.9,
    flatShading: true,
  });
  const canopyMesh = new THREE.InstancedMesh(
    canopyGeometry,
    canopyMaterial,
    treeSpots.length,
  );

  const topGeometry = new THREE.IcosahedronGeometry(1.35, 1);
  topGeometry.scale(1.1, 0.7, 1.1);
  const topMesh = new THREE.InstancedMesh(
    topGeometry,
    canopyMaterial,
    treeSpots.length,
  );

  const dummyObject = new THREE.Object3D();
  const trunkColor = new THREE.Color();
  const leafColor = new THREE.Color();

  for (let i = 0; i < treeSpots.length; i++) {
    const treeSpot = treeSpots[i];
    const scaleWidth = 0.85 + Math.random() * 0.7;
    const scaleHeight = 0.85 + Math.random() * 0.8;
    const groundY = getGroundHeight(treeSpot.placeX, treeSpot.placeZ);
    const yawAngle = Math.random() * Math.PI * 2;
    treeSpot.bodyRadius = 0.3 + scaleWidth * 0.4;

    dummyObject.position.set(treeSpot.placeX, groundY - 0.15, treeSpot.placeZ);
    dummyObject.rotation.set(0, yawAngle, 0);
    dummyObject.scale.set(scaleWidth, scaleHeight, scaleWidth);
    dummyObject.updateMatrix();
    trunkMesh.setMatrixAt(i, dummyObject.matrix);
    trunkColor.setHSL(0.07, 0.35, 0.26 + Math.random() * 0.12);
    trunkMesh.setColorAt(i, trunkColor);

    const canopyY = groundY + 3.3 * scaleHeight + 0.7 * scaleWidth;
    dummyObject.position.set(treeSpot.placeX, canopyY, treeSpot.placeZ);
    dummyObject.scale.set(scaleWidth, scaleWidth, scaleWidth);
    dummyObject.updateMatrix();
    canopyMesh.setMatrixAt(i, dummyObject.matrix);
    leafColor.setHSL(0.29 + Math.random() * 0.05, 0.45, 0.27 + Math.random() * 0.14);
    canopyMesh.setColorAt(i, leafColor);

    const sideX = treeSpot.placeX + Math.cos(yawAngle) * 1.2 * scaleWidth;
    const sideZ = treeSpot.placeZ - Math.sin(yawAngle) * 1.2 * scaleWidth;
    dummyObject.position.set(sideX, canopyY + 0.9 * scaleWidth, sideZ);
    dummyObject.scale.set(scaleWidth, scaleWidth, scaleWidth);
    dummyObject.updateMatrix();
    topMesh.setMatrixAt(i, dummyObject.matrix);
    topMesh.setColorAt(i, leafColor);
  }

  trunkMesh.instanceMatrix.needsUpdate = true;
  canopyMesh.instanceMatrix.needsUpdate = true;
  topMesh.instanceMatrix.needsUpdate = true;
  trunkMesh.instanceColor.needsUpdate = true;
  canopyMesh.instanceColor.needsUpdate = true;
  topMesh.instanceColor.needsUpdate = true;
  trunkMesh.castShadow = true;
  canopyMesh.castShadow = true;
  topMesh.castShadow = true;
  trunkMesh.receiveShadow = true;
  canopyMesh.receiveShadow = true;

  treeGroup.add(trunkMesh);
  treeGroup.add(canopyMesh);
  treeGroup.add(topMesh);
  return treeGroup;
}
