/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Web Audio API Synthesizer for Rehan Aviator
// Provides real-time dynamic sound effects without external file dependencies.

class AudioEngine {
  private ctx: AudioContext | null = null;
  private engineOsc: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private isMuted: boolean = false;

  constructor() {
    // AudioContext is initialized on first user interaction to comply with browser autoplay policies.
  }

  private initContext() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setMuted(muted: boolean) {
    this.isMuted = muted;
    if (muted && this.engineGain) {
      this.engineGain.gain.setValueAtTime(0, this.ctx?.currentTime || 0);
    }
  }

  getMuted(): boolean {
    return this.isMuted;
  }

  // Synthesizes a premium aircraft turbine engine hum that pitches up with the multiplier
  startEngine() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    this.stopEngine();

    try {
      this.engineOsc = this.ctx.createOscillator();
      this.engineGain = this.ctx.createGain();

      // Combined saw and triangle wave characteristics for an authentic jet turbine feel
      this.engineOsc.type = 'sawtooth';
      this.engineOsc.frequency.setValueAtTime(80, this.ctx.currentTime); // Low frequency rumble on runway

      // Low pass filter to make the engine sound smooth and bassy, less harsh
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(150, this.ctx.currentTime);

      this.engineOsc.connect(filter);
      filter.connect(this.engineGain);
      this.engineGain.connect(this.ctx.destination);

      this.engineGain.gain.setValueAtTime(0.01, this.ctx.currentTime);
      this.engineGain.gain.linearRampToValueAtTime(0.12, this.ctx.currentTime + 1.5); // Smooth fade in

      this.engineOsc.start();
    } catch (e) {
      console.error('Failed to start engine audio synthesis', e);
    }
  }

  // Pitch bends the engine hum based on multiplier (up to 3.0x pitch scaling)
  updateEnginePitch(multiplier: number) {
    if (this.isMuted || !this.engineOsc || !this.ctx) return;
    try {
      // Scale frequency from 80Hz up to 350Hz as multiplier increases
      const minFreq = 80;
      const maxFreq = 380;
      const progress = Math.min((multiplier - 1) / 5, 1); // Max pitch at 6x multiplier
      const targetFreq = minFreq + progress * (maxFreq - minFreq);
      
      this.engineOsc.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 0.15);
    } catch (e) {
      // Safe fallback
    }
  }

  stopEngine() {
    if (this.engineOsc) {
      try {
        this.engineOsc.stop();
        this.engineOsc.disconnect();
      } catch (e) {}
      this.engineOsc = null;
    }
    if (this.engineGain) {
      try {
        this.engineGain.disconnect();
      } catch (e) {}
      this.engineGain = null;
    }
  }

  // Synthesizes a beautiful ascending golden casino chime for successful cashout
  playCashout() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      
      // Chime chord sequence: C5 (523.25 Hz) -> E5 (659.25 Hz) -> G5 (783.99 Hz) -> C6 (1046.50 Hz)
      const notes = [523.25, 659.25, 783.99, 1046.50];
      
      notes.forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        
        gain.gain.setValueAtTime(0, now + idx * 0.08);
        gain.gain.linearRampToValueAtTime(0.15, now + idx * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.4);
        
        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.5);
      });
    } catch (e) {
      console.error(e);
    }
  }

  // Synthesizes a powerful cinematic bass drop explosion sound for crash event
  playCrash() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    this.stopEngine();

    try {
      const now = this.ctx.currentTime;
      
      // 1. Noise Generator for debris explosion crackle
      const bufferSize = this.ctx.sampleRate * 1.5; // 1.5 seconds
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      
      const noiseNode = this.ctx.createBufferSource();
      noiseNode.buffer = buffer;
      
      const noiseFilter = this.ctx.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.frequency.setValueAtTime(100, now);
      noiseFilter.frequency.exponentialRampToValueAtTime(10, now + 1.2);
      
      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.3, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
      
      noiseNode.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(this.ctx.destination);
      
      // 2. Sub-bass boom oscillator
      const subOsc = this.ctx.createOscillator();
      const subGain = this.ctx.createGain();
      
      subOsc.type = 'sawtooth';
      subOsc.frequency.setValueAtTime(120, now);
      subOsc.frequency.exponentialRampToValueAtTime(10, now + 0.8);
      
      const subFilter = this.ctx.createBiquadFilter();
      subFilter.type = 'lowpass';
      subFilter.frequency.setValueAtTime(80, now);
      
      subGain.gain.setValueAtTime(0.4, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
      
      subOsc.connect(subFilter);
      subFilter.connect(subGain);
      subGain.connect(this.ctx.destination);
      
      // Start sounds
      noiseNode.start(now);
      subOsc.start(now);
      
      noiseNode.stop(now + 1.5);
      subOsc.stop(now + 1.5);
    } catch (e) {
      console.error(e);
    }
  }

  // Dynamic ticking count up chime (soft synth bleep)
  playTick() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, now);

      gain.gain.setValueAtTime(0.015, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.06);
    } catch (e) {}
  }
}

export const audio = new AudioEngine();
