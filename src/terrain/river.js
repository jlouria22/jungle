import * as THREE from "three";
import { worldSize } from "./terrain.js";

export const waterHeight = -0.35;

// A flat water sheet that fills the carved river channel.
export function createRiver() {
  const riverGeometry = new THREE.PlaneGeometry(worldSize, worldSize);
  riverGeometry.rotateX(-Math.PI / 2);

  const riverMaterial = new THREE.MeshStandardMaterial({
    color: "#23707a",
    transparent: true,
    opacity: 0.74,
    roughness: 0.18,
    metalness: 0.05,
  });
  const riverMesh = new THREE.Mesh(riverGeometry, riverMaterial);
  riverMesh.position.y = waterHeight;
  return riverMesh;
}
