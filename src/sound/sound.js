import { getRiverCenter } from "../terrain/terrain.js";

// Makes jungle ambience with the Web Audio API, using no audio files.
export function createSound() {
  let audioContext = null;
  let masterGain = null;
  let waterGain = null;
  let birdTimer = null;
  let isRunning = false;

  function makeNoiseBuffer() {
    const bufferLength = audioContext.sampleRate * 2;
    const noiseBuffer = audioContext.createBuffer(1, bufferLength, audioContext.sampleRate);
    const soundData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferLength; i++) {
      soundData[i] = Math.random() * 2 - 1;
    }
    return noiseBuffer;
  }

  // Layers rustling leaves and flowing river water from looped noise.
  function buildLayers() {
    const noiseBuffer = makeNoiseBuffer();

    const leafSource = audioContext.createBufferSource();
    leafSource.buffer = noiseBuffer;
    leafSource.loop = true;
    const leafFilter = audioContext.createBiquadFilter();
    leafFilter.type = "bandpass";
    leafFilter.frequency.value = 650;
    leafFilter.Q.value = 0.6;
    const leafGain = audioContext.createGain();
    leafGain.gain.value = 0.16;
    leafSource.connect(leafFilter);
    leafFilter.connect(leafGain);
    leafGain.connect(masterGain);
    leafSource.start();

    const leafWobble = audioContext.createOscillator();
    leafWobble.frequency.value = 0.13;
    const wobbleGain = audioContext.createGain();
    wobbleGain.gain.value = 0.07;
    leafWobble.connect(wobbleGain);
    wobbleGain.connect(leafGain.gain);
    leafWobble.start();

    const riverSource = audioContext.createBufferSource();
    riverSource.buffer = noiseBuffer;
    riverSource.loop = true;
    riverSource.playbackRate.value = 0.7;
    const riverFilter = audioContext.createBiquadFilter();
    riverFilter.type = "lowpass";
    riverFilter.frequency.value = 420;
    waterGain = audioContext.createGain();
    waterGain.gain.value = 0;
    riverSource.connect(riverFilter);
    riverFilter.connect(waterGain);
    waterGain.connect(masterGain);
    riverSource.start();
  }

  // Plays one short bird call of a few chirps at a random spot in the mix.
  function playBirdCall() {
    if (!audioContext || !isRunning) {
      return;
    }
    const chirpCount = 2 + Math.floor(Math.random() * 3);
    const baseFrequency = 2200 + Math.random() * 900;
    for (let i = 0; i < chirpCount; i++) {
      const chirpStart = audioContext.currentTime + i * 0.22;
      const chirpSound = audioContext.createOscillator();
      chirpSound.type = "sine";
      chirpSound.frequency.setValueAtTime(baseFrequency, chirpStart);
      chirpSound.frequency.exponentialRampToValueAtTime(baseFrequency * 1.35, chirpStart + 0.07);
      chirpSound.frequency.exponentialRampToValueAtTime(baseFrequency * 0.9, chirpStart + 0.16);
      const chirpGain = audioContext.createGain();
      chirpGain.gain.setValueAtTime(0, chirpStart);
      chirpGain.gain.linearRampToValueAtTime(0.11, chirpStart + 0.05);
      chirpGain.gain.linearRampToValueAtTime(0, chirpStart + 0.18);
      chirpSound.connect(chirpGain);
      chirpGain.connect(masterGain);
      chirpSound.start(chirpStart);
      chirpSound.stop(chirpStart + 0.2);
    }
  }

  function scheduleBird() {
    if (!isRunning) {
      return;
    }
    const waitTime = 1500 + Math.random() * 5000;
    birdTimer = window.setTimeout(() => {
      playBirdCall();
      scheduleBird();
    }, waitTime);
  }

  function startSound() {
    if (!window.AudioContext) {
      return;
    }
    if (!audioContext) {
      audioContext = new window.AudioContext();
      masterGain = audioContext.createGain();
      masterGain.gain.value = 0;
      masterGain.connect(audioContext.destination);
      buildLayers();
    }
    audioContext.resume();
    masterGain.gain.setTargetAtTime(0.9, audioContext.currentTime, 0.4);
    if (!isRunning) {
      isRunning = true;
      scheduleBird();
    }
  }

  function stopSound() {
    isRunning = false;
    window.clearTimeout(birdTimer);
    if (audioContext && masterGain) {
      masterGain.gain.setTargetAtTime(0.0001, audioContext.currentTime, 0.25);
    }
  }

  // Bright two-note chime when an idol is collected.
  function playCollect() {
    if (!audioContext) {
      return;
    }
    const noteFrequencies = [1318.5, 1760];
    for (let i = 0; i < noteFrequencies.length; i++) {
      const noteStart = audioContext.currentTime + i * 0.09;
      const noteSound = audioContext.createOscillator();
      noteSound.type = "sine";
      noteSound.frequency.value = noteFrequencies[i];
      const noteGain = audioContext.createGain();
      noteGain.gain.setValueAtTime(0.18, noteStart);
      noteGain.gain.exponentialRampToValueAtTime(0.001, noteStart + 0.5);
      noteSound.connect(noteGain);
      noteGain.connect(masterGain);
      noteSound.start(noteStart);
      noteSound.stop(noteStart + 0.55);
    }
  }

  // Turns the river layer up as the player walks closer to the water.
  function updateRiver(playerPosition) {
    if (!audioContext || !waterGain) {
      return;
    }
    const riverDistance = Math.abs(playerPosition.x - getRiverCenter(playerPosition.z));
    const waterAmount = Math.max(0, Math.min(1, 1 - riverDistance / 32));
    waterGain.gain.setTargetAtTime(waterAmount * 0.22, audioContext.currentTime, 0.2);
  }

  return { startSound, stopSound, playCollect, updateRiver };
}
