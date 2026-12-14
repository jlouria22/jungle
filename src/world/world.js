import * as THREE from "three";

// Plain starter light so the ground is visible in this first stage.
function addBaseLight(scene) {
  const ambientLight = new THREE.AmbientLight("#cfe8c8", 0.9);
  scene.add(ambientLight);

  const sunLight = new THREE.DirectionalLight("#fff2cf", 1.6);
  sunLight.position.set(40, 70, 25);
  scene.add(sunLight);
}

// Creates the scene, renderer, and camera used by the game.
export function createWorld() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#9dbfa4");

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const camera = new THREE.PerspectiveCamera(
    72,
    window.innerWidth / window.innerHeight,
    0.1,
    400,
  );
  camera.rotation.order = "YXZ";

  addBaseLight(scene);

  // Keeps the view matched to the window size.
  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  return { scene, renderer, camera };
}
