// Slides a strip of direction labels so the facing direction stays centred.
export function createCompass() {
  const compassBar = document.getElementById("compass-bar");
  const compassStrip = document.getElementById("compass-strip");
  const pixelsPerDegree = 2;
  const tickWidth = 90;
  const cardinalNames = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

  for (let i = -8; i < 24; i++) {
    const tickElement = document.createElement("span");
    const nameIndex = ((i % 8) + 8) % 8;
    tickElement.className = "compass-tick";
    tickElement.textContent = cardinalNames[nameIndex];
    compassStrip.appendChild(tickElement);
  }

  function showCompass() {
    compassBar.classList.remove("hidden");
  }

  function hideCompass() {
    compassBar.classList.add("hidden");
  }

  // Moves the strip from the camera yaw, where north is straight ahead.
  function updateCompass(camera) {
    let headingDegrees = (-camera.rotation.y * 180) / Math.PI;
    headingDegrees = ((headingDegrees % 360) + 360) % 360;
    const viewWidth = compassBar.clientWidth;
    const stripX = viewWidth / 2 - ((headingDegrees + 360) * pixelsPerDegree + tickWidth / 2);
    compassStrip.style.transform = `translateX(${stripX}px)`;
  }

  return { showCompass, hideCompass, updateCompass };
}
