import { getGroundHeight, getRiverCenter } from "../terrain/terrain.js";
import { waterHeight } from "../terrain/river.js";

// Same random sequence every visit, so the valley layout stays stable.
function createRandom() {
  let seedValue = 987654321;
  return function nextRandom() {
    seedValue = (seedValue * 1664525 + 1013904223) >>> 0;
    return seedValue / 4294967296;
  };
}

// Finds random clear ground spots away from the river and spawn.
export function createSpots() {
  const randomNext = createRandom();
  const takenSpots = [];

  function isTooSteep(spotX, spotZ) {
    const centerHeight = getGroundHeight(spotX, spotZ);
    const heights = [
      getGroundHeight(spotX + 1.5, spotZ),
      getGroundHeight(spotX - 1.5, spotZ),
      getGroundHeight(spotX, spotZ + 1.5),
      getGroundHeight(spotX, spotZ - 1.5),
    ];
    for (const sampleHeight of heights) {
      if (Math.abs(sampleHeight - centerHeight) > 1.4) {
        return true;
      }
    }
    return false;
  }

  function isClearSpot(spotX, spotZ, minimumGap) {
    const spawnDistance = (spotX + 20) ** 2 + (spotZ - 28) ** 2;
    if (spawnDistance < 81) {
      return false;
    }
    for (const takenSpot of takenSpots) {
      const gapX = spotX - takenSpot.placeX;
      const gapZ = spotZ - takenSpot.placeZ;
      if (gapX ** 2 + gapZ ** 2 < minimumGap ** 2) {
        return false;
      }
    }
    return true;
  }

  function findSpots(spotCount, minimumGap, riverGap) {
    const foundSpots = [];
    let attemptCount = 0;
    while (foundSpots.length < spotCount && attemptCount < spotCount * 60) {
      attemptCount += 1;
      const spotX = -100 + randomNext() * 200;
      const spotZ = -100 + randomNext() * 200;
      const riverDistance = Math.abs(spotX - getRiverCenter(spotZ));
      if (riverDistance < riverGap) {
        continue;
      }
      if (getGroundHeight(spotX, spotZ) < waterHeight + 0.3) {
        continue;
      }
      if (!isClearSpot(spotX, spotZ, minimumGap)) {
        continue;
      }
      if (isTooSteep(spotX, spotZ)) {
        continue;
      }
      const newSpot = { placeX: spotX, placeZ: spotZ, bodyRadius: 0 };
      foundSpots.push(newSpot);
      takenSpots.push(newSpot);
    }
    return foundSpots;
  }

  const treeSpots = findSpots(280, 4, 10);
  const rockSpots = findSpots(150, 3, 6);
  const fernSpots = findSpots(650, 1.8, 7);

  for (const treeSpot of treeSpots) {
    treeSpot.bodyRadius = 0.65;
  }
  for (const rockSpot of rockSpots) {
    rockSpot.bodyRadius = 1.2;
  }

  return { treeSpots, fernSpots, rockSpots };
}
