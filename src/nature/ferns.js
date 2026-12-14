import * as THREE from "three";
import { getGroundHeight } from "../terrain/terrain.js";

// Builds fern tufts as two instanced cones per spot.
export function createFerns(fernSpots) {
  const fernGroup = new THREE.Group();

  const outerGeometry = new THREE.ConeGeometry(0.95, 0.9, 7);
  outerGeometry.translate(0, 0.38, 0);
  outerGeometry.scale(1.15, 1, 0.8);
  const fernMaterial = new THREE.MeshStandardMaterial({
    color: "#ffffff",
    roughness: 0.95,
    flatShading: true,
  });
  const outerMesh = new THREE.InstancedMesh(
    outerGeometry,
    fernMaterial,
    fernSpots.length,
  );

  const innerGeometry = new THREE.ConeGeometry(0.55, 0.65, 6);
  innerGeometry.translate(0, 0.3, 0);
  const innerMesh = new THREE.InstancedMesh(
    innerGeometry,
    fernMaterial,
    fernSpots.length,
  );

  const dummyObject = new THREE.Object3D();
  const fernColor = new THREE.Color();

  for (let i = 0; i < fernSpots.length; i++) {
    const fernSpot = fernSpots[i];
    const fernScale = 0.7 + Math.random() * 0.9;
    const groundY = getGroundHeight(fernSpot.placeX, fernSpot.placeZ);
    const yawAngle = Math.random() * Math.PI * 2;

    dummyObject.position.set(fernSpot.placeX, groundY - 0.05, fernSpot.placeZ);
    dummyObject.rotation.set(0, yawAngle, 0);
    dummyObject.scale.set(fernScale, fernScale, fernScale);
    dummyObject.updateMatrix();
    outerMesh.setMatrixAt(i, dummyObject.matrix);
    fernColor.setHSL(0.3 + Math.random() * 0.04, 0.5, 0.24 + Math.random() * 0.16);
    outerMesh.setColorAt(i, fernColor);

    dummyObject.position.y = groundY + 0.22 * fernScale;
    dummyObject.updateMatrix();
    innerMesh.setMatrixAt(i, dummyObject.matrix);
    innerMesh.setColorAt(i, fernColor);
  }

  outerMesh.instanceMatrix.needsUpdate = true;
  innerMesh.instanceMatrix.needsUpdate = true;
  outerMesh.instanceColor.needsUpdate = true;
  innerMesh.instanceColor.needsUpdate = true;
  outerMesh.castShadow = true;
  innerMesh.castShadow = true;

  fernGroup.add(outerMesh);
  fernGroup.add(innerMesh);
  return fernGroup;
}
