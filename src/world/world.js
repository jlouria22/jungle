import * as THREE from "three";

// Warm sun with soft shadows, plus a green sky glow from the canopy.
function addLights(scene) {
  const skyLight = new THREE.HemisphereLight("#d8ecc8", "#2e4a26", 0.85);
  scene.add(skyLight);

  const sunLight = new THREE.DirectionalLight("#ffdf9e", 2.2);
  sunLight.position.set(45, 75, 30);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.left = -90;
  sunLight.shadow.camera.right = 90;
  sunLight.shadow.camera.top = 90;
  sunLight.shadow.camera.bottom = -90;
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 220;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  const glowLight = new THREE.AmbientLight("#bfe0ae", 0.35);
  scene.add(glowLight);
}

// Creates the scene, renderer, and camera used by the game.
export function createWorld() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#a9c29b");
  scene.fog = new THREE.Fog("#a9c29b", 12, 85);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const camera = new THREE.PerspectiveCamera(
    72,
    window.innerWidth / window.innerHeight,
    0.1,
    400,
  );
  camera.rotation.order = "YXZ";

  addLights(scene);

  // Keeps the view matched to the window size.
  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  return { scene, renderer, camera };
}
