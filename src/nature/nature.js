import * as THREE from "three";
import { createSpots } from "./spots.js";
import { createTrees } from "./trees.js";
import { createFerns } from "./ferns.js";
import { createRocks } from "./rocks.js";

// Places trees, rocks, and ferns, and reports spots that block walking.
export function createNature() {
  const { treeSpots, fernSpots, rockSpots } = createSpots();
  const natureGroup = new THREE.Group();

  natureGroup.add(createTrees(treeSpots));
  natureGroup.add(createRocks(rockSpots));
  natureGroup.add(createFerns(fernSpots));

  const blockedSpots = [...treeSpots, ...rockSpots];
  return { natureGroup, blockedSpots };
}
