import { getGroundHeight, worldSize } from "../terrain/terrain.js";
import { waterHeight } from "../terrain/river.js";

// Creates the first-person camera, mouse look, and walking movement.
export function createPlayer(camera, gameCanvas, handleLockChange, blockedSpots) {
  const eyeHeight = 1.7;
  const walkSpeed = 7;
  const sprintSpeed = 12.5;
  const jumpSpeed = 7.8;
  const gravity = 22;
  const lookSensitivity = 0.0022;
  const worldLimit = worldSize / 2 - 3;
  const playerRadius = 0.55;
  const kneeDepth = 0.55;

  let yawAngle = -Math.PI / 2 + 0.45;
  let pitchAngle = 0;
  let fallSpeed = 0;
  let velocityX = 0;
  let velocityZ = 0;
  let isOnGround = true;
  let pressedKeys = {};

  const startX = -20;
  const startZ = 28;
  const startY = getGroundHeight(startX, startZ) + eyeHeight;
  camera.position.set(startX, startY, startZ);
  camera.rotation.set(pitchAngle, yawAngle, 0);

  // Mouse movement turns the view while the pointer is locked.
  function handleMouseMove(mouseEvent) {
    const isLocked = document.pointerLockElement === gameCanvas;
    if (!isLocked) {
      return;
    }
    yawAngle -= mouseEvent.movementX * lookSensitivity;
    pitchAngle -= mouseEvent.movementY * lookSensitivity;
    pitchAngle = Math.max(-1.45, Math.min(1.45, pitchAngle));
  }

  function handleKeyDown(keyEvent) {
    pressedKeys[keyEvent.code] = true;
    if (keyEvent.code === "Space") {
      keyEvent.preventDefault();
    }
  }

  function handleKeyUp(keyEvent) {
    pressedKeys[keyEvent.code] = false;
  }

  // Clears held keys whenever the player leaves pointer lock.
  function handlePointerLock() {
    const isLocked = document.pointerLockElement === gameCanvas;
    if (!isLocked) {
      pressedKeys = {};
      velocityX = 0;
      velocityZ = 0;
    }
    handleLockChange(isLocked);
  }

  document.addEventListener("mousemove", handleMouseMove);
  document.addEventListener("keydown", handleKeyDown);
  document.addEventListener("keyup", handleKeyUp);
  document.addEventListener("pointerlockchange", handlePointerLock);

  function lockPointer() {
    gameCanvas.requestPointerLock();
  }

  // Pushes the player out of every tree and rock circle nearby.
  function resolveCollisions() {
    for (const blockedSpot of blockedSpots) {
      const awayX = camera.position.x - blockedSpot.placeX;
      const awayZ = camera.position.z - blockedSpot.placeZ;
      const blockedRadius = blockedSpot.bodyRadius + playerRadius;
      const distanceSquared = awayX ** 2 + awayZ ** 2;
      if (distanceSquared >= blockedRadius ** 2 || distanceSquared < 0.0001) {
        continue;
      }
      const awayDistance = Math.sqrt(distanceSquared);
      camera.position.x = blockedSpot.placeX + (awayX / awayDistance) * blockedRadius;
      camera.position.z = blockedSpot.placeZ + (awayZ / awayDistance) * blockedRadius;
    }
  }

  // Moves the player each frame from the currently pressed keys.
  function updateMovement(elapsedSeconds) {
    const isLocked = document.pointerLockElement === gameCanvas;
    let forwardInput = 0;
    let sideInput = 0;

    if (isLocked) {
      if (pressedKeys.KeyW || pressedKeys.ArrowUp) {
        forwardInput += 1;
      }
      if (pressedKeys.KeyS || pressedKeys.ArrowDown) {
        forwardInput -= 1;
      }
      if (pressedKeys.KeyD || pressedKeys.ArrowRight) {
        sideInput += 1;
      }
      if (pressedKeys.KeyA || pressedKeys.ArrowLeft) {
        sideInput -= 1;
      }
      if (pressedKeys.Space && isOnGround) {
        fallSpeed = jumpSpeed;
        isOnGround = false;
      }
    }

    const inputLength = Math.sqrt(forwardInput ** 2 + sideInput ** 2);
    if (inputLength > 1) {
      forwardInput /= inputLength;
      sideInput /= inputLength;
    }

    const groundBefore = getGroundHeight(camera.position.x, camera.position.z);
    const wadingDepth = Math.max(0, waterHeight - groundBefore);
    const isShallowBefore = groundBefore >= waterHeight - kneeDepth;
    const isSprinting = pressedKeys.ShiftLeft || pressedKeys.ShiftRight;
    let moveSpeed = isSprinting ? sprintSpeed : walkSpeed;
    if (wadingDepth > 0.05) {
      moveSpeed *= 0.55;
    }

    const forwardX = -Math.sin(yawAngle);
    const forwardZ = -Math.cos(yawAngle);
    const rightX = Math.cos(yawAngle);
    const rightZ = -Math.sin(yawAngle);
    const targetVelocityX = (forwardX * forwardInput + rightX * sideInput) * moveSpeed;
    const targetVelocityZ = (forwardZ * forwardInput + rightZ * sideInput) * moveSpeed;
    const smoothBlend = 1 - Math.exp(-10 * elapsedSeconds);
    velocityX += (targetVelocityX - velocityX) * smoothBlend;
    velocityZ += (targetVelocityZ - velocityZ) * smoothBlend;

    const positionBeforeX = camera.position.x;
    const positionBeforeZ = camera.position.z;
    camera.position.x += velocityX * elapsedSeconds;
    camera.position.z += velocityZ * elapsedSeconds;
    camera.position.x = Math.max(-worldLimit, Math.min(worldLimit, camera.position.x));
    camera.position.z = Math.max(-worldLimit, Math.min(worldLimit, camera.position.z));
    resolveCollisions();

    // Walking into water deeper than the knees turns the step back.
    const groundAfter = getGroundHeight(camera.position.x, camera.position.z);
    const isDeepNow = groundAfter < waterHeight - kneeDepth;
    if (isDeepNow && isShallowBefore && isOnGround) {
      camera.position.x = positionBeforeX;
      camera.position.z = positionBeforeZ;
      velocityX = 0;
      velocityZ = 0;
    }

    fallSpeed -= gravity * elapsedSeconds;
    camera.position.y += fallSpeed * elapsedSeconds;
    const groundY = getGroundHeight(camera.position.x, camera.position.z) + eyeHeight;
    if (camera.position.y <= groundY) {
      camera.position.y = groundY;
      fallSpeed = 0;
      isOnGround = true;
    } else if (camera.position.y > groundY + 0.05) {
      isOnGround = false;
    }

    camera.rotation.set(pitchAngle, yawAngle, 0);
  }

  return { camera, lockPointer, updateMovement };
}
