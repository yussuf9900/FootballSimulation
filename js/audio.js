// Futuristic audio synthesis using the browser's Web Audio API
// No static asset loading, 100% responsive, high-performance sound design

import { state } from "./state.js";

let audioCtx = null;
let ambientSource = null;
let ambientGain = null;
let fxGain = null;
let voiceGain = null;
let masterGain = null;

function initAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  // Create master and sub gains if not already created
  if (!masterGain) {
    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(1.0, audioCtx.currentTime);
    masterGain.connect(audioCtx.destination);
  }
  if (!ambientGain) {
    ambientGain = audioCtx.createGain();
    ambientGain.connect(masterGain);
  }
  if (!fxGain) {
    fxGain = audioCtx.createGain();
    fxGain.connect(masterGain);
  }
  if (!voiceGain) {
    voiceGain = audioCtx.createGain();
    voiceGain.connect(masterGain);
  }
}

// 1. Sleek sci-fi hover sound effect (high-pass quick blip)
export function playHover() {
  if (!state.config.soundEnabled) return;
  try {
    initAudioContext();
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    osc.type = "triangle";
    osc.frequency.setValueAtTime(800, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1400, audioCtx.currentTime + 0.08);
    
    gainNode.gain.setValueAtTime(0.015, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.08);
    
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    osc.start();
    osc.stop(audioCtx.currentTime + 0.08);
  } catch (e) {
    console.warn("Audio synth failed", e);
  }
}

// 2. Futuristic tactile click sound
export function playClick() {
  if (!state.config.soundEnabled) return;
  try {
    initAudioContext();
    const osc = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    osc.type = "sine";
    osc.frequency.setValueAtTime(1000, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(200, audioCtx.currentTime + 0.15);
    
    osc2.type = "square";
    osc2.frequency.setValueAtTime(120, audioCtx.currentTime);
    
    gainNode.gain.setValueAtTime(0.04, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.15);
    
    osc.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    osc.start();
    osc2.start();
    
    osc.stop(audioCtx.currentTime + 0.15);
    osc2.stop(audioCtx.currentTime + 0.15);
  } catch (e) {
    console.warn("Audio synth failed", e);
  }
}

// 3. Synthesized Referee Double Whistle (High pitch FM frequencies)
export function playWhistle() {
  if (!state.config.soundEnabled) return;
  try {
    initAudioContext();
    const now = audioCtx.currentTime;
    
    const triggerWhistlePulse = (startTime, duration) => {
      const osc = audioCtx.createOscillator();
      const oscMod = audioCtx.createOscillator();
      const modGain = audioCtx.createGain();
      const gainNode = audioCtx.createGain();
      
      osc.type = "sine";
      osc.frequency.setValueAtTime(2000, startTime);
      
      oscMod.type = "sine";
      oscMod.frequency.setValueAtTime(150, startTime);
      
      modGain.gain.setValueAtTime(120, startTime); // Frequency modulation depth
      
      gainNode.gain.setValueAtTime(0.0, startTime);
      gainNode.gain.linearRampToValueAtTime(0.08, startTime + 0.02);
      gainNode.gain.setValueAtTime(0.08, startTime + duration - 0.05);
      gainNode.gain.linearRampToValueAtTime(0.0, startTime + duration);
      
      oscMod.connect(modGain);
      modGain.connect(osc.frequency);
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      oscMod.start(startTime);
      osc.start(startTime);
      
      oscMod.stop(startTime + duration);
      osc.stop(startTime + duration);
    };
    
    // Play two quick whistle blasts
    triggerWhistlePulse(now, 0.12);
    triggerWhistlePulse(now + 0.18, 0.28);
  } catch (e) {
    console.warn("Audio synth failed", e);
  }
}

// 4. Futuristic Goal Siren & Rising cheer
export function playGoal() {
  if (!state.config.soundEnabled) return;
  try {
    initAudioContext();
    const now = audioCtx.currentTime;
    
    // Sub-bass kick impact
    const kickOsc = audioCtx.createOscillator();
    const kickGain = audioCtx.createGain();
    kickOsc.frequency.setValueAtTime(150, now);
    kickOsc.frequency.exponentialRampToValueAtTime(30, now + 0.5);
    kickGain.gain.setValueAtTime(0.3, now);
    kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    kickOsc.connect(kickGain);
    kickGain.connect(audioCtx.destination);
    kickOsc.start(now);
    kickOsc.stop(now + 0.6);
    
    // Futuristic siren sweep
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.linearRampToValueAtTime(900, now + 0.8);
    osc.frequency.linearRampToValueAtTime(450, now + 1.6);
    osc.frequency.linearRampToValueAtTime(1000, now + 2.4);
    osc.frequency.exponentialRampToValueAtTime(100, now + 3.5);
    
    gainNode.gain.setValueAtTime(0.0, now);
    gainNode.gain.linearRampToValueAtTime(0.06, now + 0.2);
    gainNode.gain.setValueAtTime(0.06, now + 2.5);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 3.5);
    
    // Add bandpass filter to give "arena stadium echo" effect
    const filter = audioCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(600, now);
    filter.Q.setValueAtTime(1.0, now);
    
    osc.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    osc.start(now);
    osc.stop(now + 3.5);
  } catch (e) {
    console.warn("Audio synth failed", e);
  }
}

// 5. Ambient Stadium Crowd murmur (Synthesized noise filter)
export function startStadiumAmbient() {
  if (!state.config.soundEnabled) return;
  try {
    initAudioContext();
    if (ambientSource) return; // Already running
    
    const bufferSize = 2 * audioCtx.sampleRate;
    const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    
    // Generate pink noise
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      output[i] *= 0.11; // normalise scale
      b6 = white * 0.115926;
    }
    
    ambientSource = audioCtx.createBufferSource();
    ambientSource.buffer = noiseBuffer;
    ambientSource.loop = true;
    
    // High-quality bandpass filter to sound like an acoustic stadium background
    const filter = audioCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(180, audioCtx.currentTime); // Low baritone murmur
    filter.Q.setValueAtTime(0.8, audioCtx.currentTime);
    
    ambientGain = audioCtx.createGain();
    ambientGain.gain.setValueAtTime(0.0, audioCtx.currentTime);
    ambientGain.gain.linearRampToValueAtTime(0.04, audioCtx.currentTime + 1.5); // Fade in smoothly
    
    ambientSource.connect(filter);
    filter.connect(ambientGain);
    ambientGain.connect(audioCtx.destination);
    
    ambientSource.start();
  } catch (e) {
    console.warn("Ambient crowd synthesis failed", e);
  }
}

export function stopStadiumAmbient() {
  try {
    if (ambientSource && ambientGain) {
      const currentGain = ambientGain.gain.value;
      ambientGain.gain.setValueAtTime(currentGain, audioCtx.currentTime);
      ambientGain.gain.linearRampToValueAtTime(0.0, audioCtx.currentTime + 1.0); // Smooth fade out
      
      const sourceToStop = ambientSource;
      setTimeout(() => {
        try {
          sourceToStop.stop();
        } catch (e) {}
      }, 1100);
      
      ambientSource = null;
      ambientGain = null;
    }
  } catch (e) {
    console.warn("Ambient stop failed", e);
  }
}
export function adjustAmbientVolume(intensity) {
  // Dynamic crowd cheer volume according to team momentum/attacks!
  if (!ambientGain) return;
  try {
    const baseVal = 0.03;
    const targetGain = baseVal + (intensity * 0.08); // scale up dynamically!
    ambientGain.gain.linearRampToValueAtTime(targetGain, audioCtx.currentTime + 0.3);
  } catch(e){}
}

// 6. Synthesized Stadium Goal Chant repeating "Goal! Goal! Goal!"
export function playGoalChant() {
  if (!state.config.soundEnabled) return;
  try {
    initAudioContext();
    const now = audioCtx.currentTime;
    
    // Repeat 3 times, spaced by 0.25 seconds
    for (let i = 0; i < 3; i++) {
      const startTime = now + (i * 0.25);
      const duration = 0.18;
      
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      // Sawtooth oscillator modulated in frequency for aggressive sounding voice synthesizer
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220, startTime); // Base baritone frequency (A3)
      osc.frequency.linearRampToValueAtTime(150, startTime + duration); // pitch decay
      
      gainNode.gain.setValueAtTime(0.0, startTime);
      gainNode.gain.linearRampToValueAtTime(0.12, startTime + 0.02);
      gainNode.gain.setValueAtTime(0.12, startTime + duration - 0.04);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
      
      // Low-pass filter to sound like stadium acoustic reverberation
      const filter = audioCtx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1000, startTime);
      filter.Q.setValueAtTime(3.0, startTime);
      
      osc.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      osc.start(startTime);
      osc.stop(startTime + duration);
    }
  } catch (e) {
    console.warn("Audio chant failed", e);
  }
}

