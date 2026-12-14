import * as THREE from "three";
import { createWorld } from "./world/world.js";
import { createTerrain } from "./terrain/terrain.js";
import { createRiver } from "./terrain/river.js";
import { createNature } from "./nature/nature.js";
import { createIdols, idolCount } from "./idols/idols.js";
import { createPlayer } from "./player/player.js";
import { createScreen } from "./screen/screen.js";
import { createCounter } from "./counter/counter.js";
import { createCompass } from "./compass/compass.js";
import { createSound } from "./sound/sound.js";

// Wires every game system together and runs the frame loop.
export function createApp() {
  const { scene, renderer, camera } = createWorld();
  const gameCanvas = renderer.domElement;
  const gameContainer = document.getElementById("game");
  gameContainer.appendChild(gameCanvas);

  scene.add(createTerrain());
  scene.add(createRiver());

  const nature = createNature();
  scene.add(nature.natureGroup);

  const sound = createSound();
  const counter = createCounter(idolCount);
  const compass = createCompass();

  let foundCount = 0;
  function handleCollect() {
    foundCount += 1;
    counter.showCount(foundCount);
    sound.playCollect();
  }

  const idols = createIdols(nature.blockedSpots);
  scene.add(idols.idolsGroup);

  let screen = null;
  let player = null;

  function handleLockChange(isLocked) {
    if (isLocked) {
      screen.hideScreen();
      counter.showCounter();
      compass.showCompass();
    } else {
      screen.showScreen();
      counter.hideCounter();
      compass.hideCompass();
      sound.stopSound();
    }
  }

  function handleStartClick() {
    sound.startSound();
    player.lockPointer();
  }

  screen = createScreen(handleStartClick);
  player = createPlayer(camera, gameCanvas, handleLockChange, nature.blockedSpots);

  const gameClock = new THREE.Clock();
  let totalSeconds = 0;

  function renderFrame() {
    const elapsedSeconds = gameClock.getDelta();
    const frameSeconds = Math.min(elapsedSeconds, 0.05);
    totalSeconds += frameSeconds;
    player.updateMovement(frameSeconds);
    idols.updateIdols(totalSeconds);
    idols.checkCollect(camera, handleCollect);
    compass.updateCompass(camera);
    sound.updateRiver(camera.position);
    renderer.render(scene, camera);
    requestAnimationFrame(renderFrame);
  }

  requestAnimationFrame(renderFrame);
}
