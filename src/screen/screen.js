// Controls the start screen shown before and after pointer lock.
export function createScreen(handleStartClick) {
  const startScreen = document.getElementById("start-screen");
  const startButton = document.getElementById("start-button");

  function showScreen() {
    startScreen.classList.remove("hidden");
  }

  function hideScreen() {
    startScreen.classList.add("hidden");
  }

  startButton.addEventListener("click", handleStartClick);

  return { showScreen, hideScreen };
}
