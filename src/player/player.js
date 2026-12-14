import { getGroundHeight, worldSize } from "../terrain/terrain.js";

// Creates the first-person camera, mouse look, and walking movement.
export function createPlayer(camera, gameCanvas, handleLockChange) {
  const eyeHeight = 1.7;
  const walkSpeed = 7;
  const sprintSpeed = 12.5;
  const jumpSpeed = 7.8;
  const gravity = 22;
  const lookSensitivity = 0.0022;
  const worldLimit = worldSize / 2 - 3;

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

    const isSprinting = pressedKeys.ShiftLeft || pressedKeys.ShiftRight;
    const moveSpeed = isSprinting ? sprintSpeed : walkSpeed;
    const forwardX = -Math.sin(yawAngle);
    const forwardZ = -Math.cos(yawAngle);
    const rightX = Math.cos(yawAngle);
    const rightZ = -Math.sin(yawAngle);
    const targetVelocityX = (forwardX * forwardInput + rightX * sideInput) * moveSpeed;
    const targetVelocityZ = (forwardZ * forwardInput + rightZ * sideInput) * moveSpeed;
    const smoothBlend = 1 - Math.exp(-10 * elapsedSeconds);
    velocityX += (targetVelocityX - velocityX) * smoothBlend;
    velocityZ += (targetVelocityZ - velocityZ) * smoothBlend;

    camera.position.x += velocityX * elapsedSeconds;
    camera.position.z += velocityZ * elapsedSeconds;
    camera.position.x = Math.max(-worldLimit, Math.min(worldLimit, camera.position.x));
    camera.position.z = Math.max(-worldLimit, Math.min(worldLimit, camera.position.z));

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
