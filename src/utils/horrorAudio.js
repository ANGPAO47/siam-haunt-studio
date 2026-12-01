/**
 * Web Audio API Thai Horror Soundscape Synthesizer.
 * Generates dark cinematic sub-drone, eerie metallic Thai bell/chime resonances,
 * and horror flash stingers — works 100% offline and can be recorded into Video Export.
 */

export class HorrorAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.streamDest = null;
    this.droneNodes = [];
    this.isRunning = false;
    this.chimeTimer = null;
    this.activeVoiceEl = null;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.7;

      // Connect to speakers
      this.masterGain.connect(this.ctx.destination);

      // Connect to MediaStreamDestination for Video Export recording
      this.streamDest = this.ctx.createMediaStreamDestination();
      this.masterGain.connect(this.streamDest);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.streamDest.stream;
  }

  startAmbience(volume = 0.55) {
    this.init();
    this.stopAmbience();
    this.isRunning = true;

    const now = this.ctx.currentTime;
    const ambGain = this.ctx.createGain();
    ambGain.gain.setValueAtTime(0.001, now);
    ambGain.gain.exponentialRampToValueAtTime(Math.max(0.01, volume * 0.45), now + 1.2);
    ambGain.connect(this.masterGain);

    // 1. Deep dark sub-bass drone (55Hz & 58.2Hz beating dissonance)
    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.value = 55;

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = 57.8;

    const lowpass = this.ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 135;
    lowpass.Q.value = 3.5;

    osc1.connect(lowpass);
    osc2.connect(lowpass);
    lowpass.connect(ambGain);

    osc1.start(now);
    osc2.start(now);

    // 2. Eerie ghostly wind noise
    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    const bandpass = this.ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = 420;
    bandpass.Q.value = 5;

    const windGain = this.ctx.createGain();
    windGain.gain.value = 0.08;

    whiteNoise.connect(bandpass);
    bandpass.connect(windGain);
    windGain.connect(ambGain);
    whiteNoise.start(now);

    this.droneNodes = [osc1, osc2, whiteNoise, ambGain];

    // 3. Periodic eerie Thai metallic bell/chime resonance
    this.triggerEerieChime(0.18);
    this.chimeTimer = setInterval(() => {
      if (this.isRunning) {
        this.triggerEerieChime(0.16);
      }
    }, 5200);
  }

  triggerEerieChime(volume = 0.22) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    // Thai pentatonic-ish dissonant metallic partials
    const freqs = [587.33, 880, 1244.5];
    const baseFreq = freqs[Math.floor(Math.random() * freqs.length)];

    const osc = this.ctx.createOscillator();
    const oscOver = this.ctx.createOscillator();
    osc.type = 'sine';
    oscOver.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    oscOver.frequency.setValueAtTime(baseFreq * 2.71, now); // inharmonic metallic bell

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 3.8);

    osc.connect(g);
    oscOver.connect(g);
    g.connect(this.masterGain);

    osc.start(now);
    oscOver.start(now);
    osc.stop(now + 4.0);
    oscOver.stop(now + 4.0);
  }

  triggerFlashStinger() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    // Low cinematic boom
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 1.1);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.65, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.3);

    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 1.4);

    // High metallic screech accent
    const screech = this.ctx.createOscillator();
    screech.type = 'sawtooth';
    screech.frequency.setValueAtTime(1480, now);
    screech.frequency.exponentialRampToValueAtTime(920, now + 0.45);

    const sg = this.ctx.createGain();
    sg.gain.setValueAtTime(0.14, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

    screech.connect(sg);
    sg.connect(this.masterGain);
    screech.start(now);
    screech.stop(now + 0.55);
  }

  async playVoiceoverUrl(audioUrl) {
    if (!audioUrl) return;
    this.init();
    this.stopVoiceover();

    try {
      const response = await fetch(audioUrl);
      const arrayBuf = await response.arrayBuffer();
      const decoded = await this.ctx.decodeAudioData(arrayBuf);
      const source = this.ctx.createBufferSource();
      source.buffer = decoded;

      const voiceGain = this.ctx.createGain();
      voiceGain.gain.value = 1.05;
      source.connect(voiceGain);
      voiceGain.connect(this.masterGain);
      source.start(0);
      this.activeVoiceEl = source;
    } catch (err) {
      console.warn('Voiceover decode fallback:', err);
    }
  }

  stopVoiceover() {
    if (this.activeVoiceEl) {
      try {
        this.activeVoiceEl.stop();
      } catch {
        // ignore
      }
      this.activeVoiceEl = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  speakThaiBrowserTTS(text) {
    if (!text || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'th-TH';
    utter.rate = 0.88; // slower eerie narration
    utter.pitch = 0.82; // slightly deeper tone
    const voices = window.speechSynthesis.getVoices();
    const thVoice = voices.find((v) => v.lang.toLowerCase().includes('th'));
    if (thVoice) utter.voice = thVoice;
    window.speechSynthesis.speak(utter);
  }

  stopAmbience() {
    this.isRunning = false;
    if (this.chimeTimer) {
      clearInterval(this.chimeTimer);
      this.chimeTimer = null;
    }
    this.droneNodes.forEach((node) => {
      try {
        if (typeof node.stop === 'function') node.stop();
        if (typeof node.disconnect === 'function') node.disconnect();
      } catch {
        // ignore
      }
    });
    this.droneNodes = [];
    this.stopVoiceover();
  }
}

export const horrorAudio = new HorrorAudioEngine();
