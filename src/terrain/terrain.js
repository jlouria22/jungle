import * as THREE from "three";
import { createGroundTexture } from "./texture.js";

export const worldSize = 220;

// The river winds north to south through the middle of the valley.
export function getRiverCenter(alongZ) {
  const wideBend = 16 * Math.sin(alongZ * 0.032);
  const narrowBend = 6 * Math.sin(alongZ * 0.011 + 1.3);
  return wideBend + narrowBend;
}

// Turns a value into a smooth 0 to 1 ramp between two edges.
function smoothStep(edgeStart, edgeEnd, inputValue) {
  let ratio = (inputValue - edgeStart) / (edgeEnd - edgeStart);
  ratio = Math.max(0, Math.min(1, ratio));
  return ratio * ratio * (3 - 2 * ratio);
}

// One height used by both the ground mesh and the walking player.
export function getGroundHeight(worldX, worldZ) {
  let hillHeight = 2.6;
  hillHeight += 1.35 * Math.sin(worldX * 0.045) * Math.cos(worldZ * 0.05);
  hillHeight += 0.7 * Math.sin(worldX * 0.11 + 1.7) * Math.sin(worldZ * 0.09 + 0.6);
  hillHeight += 0.25 * Math.sin(worldX * 0.28) * Math.cos(worldZ * 0.24);

  const riverDistance = Math.abs(worldX - getRiverCenter(worldZ));
  const calmFactor = 0.3 + 0.7 * smoothStep(4, 20, riverDistance);
  hillHeight *= calmFactor;

  const edgeDistance = Math.max(Math.abs(worldX), Math.abs(worldZ));
  hillHeight += 7 * smoothStep(72, 108, edgeDistance);

  const riverFactor = 1 - smoothStep(3, 13, riverDistance);
  const riverBedHeight = -1.35 + 0.12 * Math.sin(worldZ * 0.18);
  const groundHeight = hillHeight * (1 - riverFactor) + riverBedHeight * riverFactor;
  return groundHeight;
}

// Builds the hilly ground and paints sandy banks beside the river.
export function createTerrain() {
  const groundTexture = createGroundTexture();
  const groundGeometry = new THREE.PlaneGeometry(worldSize, worldSize, 160, 160);
  groundGeometry.rotateX(-Math.PI / 2);

  const positionArray = groundGeometry.attributes.position;
  const colorArray = new Float32Array(positionArray.count * 3);
  const grassColor = new THREE.Color("#6d8c46");
  const sandColor = new THREE.Color("#b3a06e");
  const wetColor = new THREE.Color("#46543a");
  const vertexColor = new THREE.Color();

  for (let i = 0; i < positionArray.count; i++) {
    const arrayIndex = i * 3;
    const worldX = positionArray.getX(i);
    const worldZ = positionArray.getZ(i);
    const groundHeight = getGroundHeight(worldX, worldZ);
    positionArray.setY(i, groundHeight);

    const riverDistance = Math.abs(worldX - getRiverCenter(worldZ));
    const sandAmount = 1 - smoothStep(4, 10, riverDistance);
    const wetAmount = Math.max(0, Math.min(1, (0.4 - groundHeight) * 1.4));
    vertexColor.copy(grassColor);
    vertexColor.lerp(sandColor, sandAmount);
    vertexColor.lerp(wetColor, wetAmount);

    colorArray[arrayIndex] = vertexColor.r;
    colorArray[arrayIndex + 1] = vertexColor.g;
    colorArray[arrayIndex + 2] = vertexColor.b;
  }

  groundGeometry.setAttribute("color", new THREE.BufferAttribute(colorArray, 3));
  groundGeometry.computeVertexNormals();

  const groundMaterial = new THREE.MeshStandardMaterial({
    map: groundTexture,
    vertexColors: true,
    roughness: 1,
    metalness: 0,
  });
  const terrainMesh = new THREE.Mesh(groundGeometry, groundMaterial);
  terrainMesh.receiveShadow = true;
  return terrainMesh;
}
