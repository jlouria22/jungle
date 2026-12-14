import * as THREE from "three";
import { getGroundHeight, getRiverCenter } from "../terrain/terrain.js";
import { waterHeight } from "../terrain/river.js";

export const idolCount = 10;

// Builds one golden idol from simple shapes with glowing eyes.
function createIdol(spotX, spotZ, materialSet) {
  const idolGroup = new THREE.Group();
  const groundY = getGroundHeight(spotX, spotZ);

  const baseMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.75, 0.95, 0.35, 8),
    materialSet.stoneMaterial,
  );
  baseMesh.position.y = 0.17;
  idolGroup.add(baseMesh);

  const bodyMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.52, 1.15, 7),
    materialSet.goldMaterial,
  );
  bodyMesh.position.y = 0.92;
  bodyMesh.castShadow = true;
  idolGroup.add(bodyMesh);

  const headMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.55, 0.58),
    materialSet.goldMaterial,
  );
  headMesh.position.y = 1.75;
  headMesh.castShadow = true;
  idolGroup.add(headMesh);

  const crestMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.3, 0.14),
    materialSet.stoneMaterial,
  );
  crestMesh.position.y = 2.15;
  idolGroup.add(crestMesh);

  for (const eyeSide of [-1, 1]) {
    const eyeMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 10, 8),
      materialSet.glowMaterial,
    );
    eyeMesh.position.set(eyeSide * 0.17, 1.82, 0.3);
    idolGroup.add(eyeMesh);
  }

  const glowLight = new THREE.PointLight("#ffb347", 5, 7, 2);
  glowLight.position.y = 1.4;
  idolGroup.add(glowLight);

  idolGroup.position.set(spotX, groundY, spotZ);
  idolGroup.rotation.y = Math.random() * Math.PI * 2;
  return { idolGroup, baseY: groundY, isFound: false, spinPhase: Math.random() * 6 };
}

// Hides glowing idols on clear land and checks when the player reaches one.
export function createIdols(blockedSpots) {
  const materialSet = {
    goldMaterial: new THREE.MeshStandardMaterial({
      color: "#c9992e",
      emissive: "#ff9d2e",
      emissiveIntensity: 0.55,
      metalness: 0.65,
      roughness: 0.35,
    }),
    stoneMaterial: new THREE.MeshStandardMaterial({
      color: "#5c5c52",
      roughness: 1,
    }),
    glowMaterial: new THREE.MeshStandardMaterial({
      color: "#ffe27a",
      emissive: "#ffd94d",
      emissiveIntensity: 2.2,
    }),
  };

  function isClearOf(spots, spotX, spotZ, clearance) {
    for (const otherSpot of spots) {
      const gapX = spotX - otherSpot.placeX;
      const gapZ = spotZ - otherSpot.placeZ;
      const neededGap = clearance + (otherSpot.bodyRadius || 0);
      if (gapX ** 2 + gapZ ** 2 < neededGap ** 2) {
        return false;
      }
    }
    return true;
  }

  const idolsGroup = new THREE.Group();
  const idolList = [];
  const idolSpots = [];
  let attemptCount = 0;

  while (idolSpots.length < idolCount && attemptCount < 800) {
    attemptCount += 1;
    const spotX = -95 + Math.random() * 190;
    const spotZ = -95 + Math.random() * 190;
    const riverDistance = Math.abs(spotX - getRiverCenter(spotZ));
    if (riverDistance < 11) {
      continue;
    }
    if (getGroundHeight(spotX, spotZ) < waterHeight + 0.5) {
      continue;
    }
    const spawnDistance = (spotX + 20) ** 2 + (spotZ - 28) ** 2;
    if (spawnDistance < 144) {
      continue;
    }
    if (!isClearOf(blockedSpots, spotX, spotZ, 2.5)) {
      continue;
    }
    if (!isClearOf(idolSpots, spotX, spotZ, 18)) {
      continue;
    }
    idolSpots.push({ placeX: spotX, placeZ: spotZ, bodyRadius: 1 });
  }

  for (const idolSpot of idolSpots) {
    const idol = createIdol(idolSpot.placeX, idolSpot.placeZ, materialSet);
    idolList.push(idol);
    idolsGroup.add(idol.idolGroup);
  }

  // Spins and gently bobs every idol that has not been found yet.
  function updateIdols(totalSeconds) {
    for (const idol of idolList) {
      if (idol.isFound) {
        continue;
      }
      idol.idolGroup.rotation.y = totalSeconds * 0.6 + idol.spinPhase;
      const bobAmount = Math.sin(totalSeconds * 1.4 + idol.spinPhase) * 0.12;
      idol.idolGroup.position.y = idol.baseY + 0.18 + bobAmount;
    }
  }

  // Hides an idol and reports the find when the player walks into it.
  function checkCollect(camera, handleCollect) {
    for (const idol of idolList) {
      if (idol.isFound) {
        continue;
      }
      const gapX = camera.position.x - idol.idolGroup.position.x;
      const gapZ = camera.position.z - idol.idolGroup.position.z;
      const gapY = camera.position.y - (idol.idolGroup.position.y + 1.2);
      if (gapX ** 2 + gapZ ** 2 + gapY ** 2 < 4.41) {
        idol.isFound = true;
        idol.idolGroup.visible = false;
        handleCollect();
      }
    }
  }

  return { idolsGroup, updateIdols, checkCollect };
}
