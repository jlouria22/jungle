// Shows how many idols the player has found so far.
export function createCounter(totalCount) {
  const idolCounter = document.getElementById("idol-counter");
  const foundCount = document.getElementById("found-count");

  function showCount(newCount) {
    foundCount.textContent = `${newCount} / ${totalCount}`;
  }

  function showCounter() {
    idolCounter.classList.remove("hidden");
  }

  function hideCounter() {
    idolCounter.classList.add("hidden");
  }

  showCount(0);
  return { showCount, showCounter, hideCounter };
}
