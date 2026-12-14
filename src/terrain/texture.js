import * as THREE from "three";

// Makes the repeating ground speckles on a canvas, with no image files.
export function createGroundTexture() {
  const textureCanvas = document.createElement("canvas");
  const textureSize = 512;
  textureCanvas.width = textureSize;
  textureCanvas.height = textureSize;

  const textureContext = textureCanvas.getContext("2d");
  textureContext.fillStyle = "#5a7a3a";
  textureContext.fillRect(0, 0, textureSize, textureSize);

  const patchColors = [
    "#668548",
    "#4d6f36",
    "#77683f",
    "#3f622f",
    "#86754a",
  ];
  const patchCount = 900;

  for (let i = 0; i < patchCount; i++) {
    const patchColorIndex = Math.floor(Math.random() * patchColors.length);
    const patchSize = 8 + Math.random() * 34;
    const patchX = Math.random() * textureSize;
    const patchY = Math.random() * textureSize;
    textureContext.fillStyle = patchColors[patchColorIndex];
    textureContext.beginPath();
    textureContext.arc(patchX, patchY, patchSize, 0, Math.PI * 2);
    textureContext.fill();
  }

  const groundTexture = new THREE.CanvasTexture(textureCanvas);
  groundTexture.wrapS = THREE.RepeatWrapping;
  groundTexture.wrapT = THREE.RepeatWrapping;
  groundTexture.repeat.set(28, 28);
  groundTexture.colorSpace = THREE.SRGBColorSpace;
  return groundTexture;
}
