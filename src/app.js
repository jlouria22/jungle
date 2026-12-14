import * as THREE from "three";
import { createWorld } from "./world/world.js";
import { createTerrain } from "./terrain/terrain.js";
import { createRiver } from "./terrain/river.js";
import { createPlayer } from "./player/player.js";
import { createScreen } from "./screen/screen.js";

// Wires the world, terrain, player, and start screen together.
export function createApp() {
  const { scene, renderer, camera } = createWorld();
  const gameCanvas = renderer.domElement;
  const gameContainer = document.getElementById("game");
  gameContainer.appendChild(gameCanvas);

  scene.add(createTerrain());
  scene.add(createRiver());

  let screen = null;
  let player = null;

  function handleLockChange(isLocked) {
    if (isLocked) {
      screen.hideScreen();
    } else {
      screen.showScreen();
    }
  }

  function handleStartClick() {
    player.lockPointer();
  }

  screen = createScreen(handleStartClick);
  player = createPlayer(camera, gameCanvas, handleLockChange);

  const gameClock = new THREE.Clock();

  function renderFrame() {
    const elapsedSeconds = gameClock.getDelta();
    const frameSeconds = Math.min(elapsedSeconds, 0.05);
    player.updateMovement(frameSeconds);
    renderer.render(scene, camera);
    requestAnimationFrame(renderFrame);
  }

  requestAnimationFrame(renderFrame);
}
