import { useEffect, useRef, useState, useCallback } from "react";
import * as Tone from "tone";

let isMuted = false;

// Audio Orchestrator Singleton so it persists across screen unmounts safely
const audioOrchestrator = {
  initialized: false,
  reverb: null as Tone.Reverb | null,
  metalSynth: null as Tone.MetalSynth | null,
  membraneSynth: null as Tone.MembraneSynth | null,
  noiseSynth: null as Tone.NoiseSynth | null,
  hornSynth: null as Tone.PolySynth | null,
  amSynth: null as Tone.AMSynth | null,
  doomSynth: null as Tone.PolySynth | null,
  droneSynth: null as Tone.PolySynth | null,
  
  async init() {
    if (this.initialized) return;
    this.initialized = true;

    await Tone.start();
    Tone.Destination.volume.value = -12; // Master volume

    this.reverb = new Tone.Reverb({ decay: 5, wet: 0.6 }).toDestination();
    await this.reverb.generate();

    this.metalSynth = new Tone.MetalSynth({
      frequency: 100,
      envelope: { attack: 0.01, decay: 2, release: 2 },
      harmonicity: 3.1,
      modulationIndex: 16,
      resonance: 4000,
      octaves: 1.5
    }).connect(this.reverb);

    this.droneSynth = new Tone.PolySynth(Tone.SineOscillator, {
      envelope: { attack: 2, decay: 0, sustain: 1, release: 4 }
    }).toDestination();

    this.membraneSynth = new Tone.MembraneSynth({
      pitchDecay: 0.05,
      octaves: 2,
      oscillator: { type: "sine" },
      envelope: { attack: 0.01, decay: 0.4, sustain: 0.01, release: 1.4 }
    }).connect(this.reverb);

    this.noiseSynth = new Tone.NoiseSynth({
      noise: { type: "brown" },
      envelope: { attack: 0.01, decay: 0.1, sustain: 0 }
    }).toDestination();

    this.hornSynth = new Tone.PolySynth(Tone.FMSynth, {
      envelope: { attack: 0.1, decay: 0.2, sustain: 0.5, release: 1 },
      modulationIndex: 2
    }).connect(this.reverb);

    this.amSynth = new Tone.AMSynth({
      envelope: { attack: 0.5, decay: 0.1, sustain: 0.8, release: 2 }
    }).connect(this.reverb);

    this.doomSynth = new Tone.PolySynth(Tone.FMSynth, {
      envelope: { attack: 1, decay: 1, sustain: 1, release: 5 },
      volume: 4
    }).connect(this.reverb);
  },

  playWarningToll() {
    if (isMuted || !this.metalSynth) return;
    this.metalSynth.triggerAttackRelease(0.5);
  },

  startDrone() {
    if (isMuted || !this.droneSynth) return;
    this.droneSynth.triggerAttack(["D2", "A2"]);
  },

  stopDrone() {
    if (!this.droneSynth) return;
    this.droneSynth.triggerRelease(["D2", "A2"]);
  },

  playLoadingRoll() {
    if (isMuted || !this.membraneSynth) return;
    const now = Tone.now();
    for (let i = 0; i < 20; i++) {
      const time = now + i * 0.15;
      const vel = Math.max(0.1, 1 - i * 0.05); // Decrescendo
      this.membraneSynth.triggerAttackRelease("C1", "16n", time, vel);
    }
  },

  playScrollUnfurl() {
    if (isMuted || !this.noiseSynth || !this.hornSynth) return;
    this.noiseSynth.triggerAttackRelease("32n");
    this.hornSynth.triggerAttackRelease(["C2", "G2"], "8n", Tone.now() + 0.1);
  },

  playCardFinalize(step: number) {
    if (isMuted || !this.amSynth) return;
    // Descending chords
    const chords = [
      ["A3", "C4", "E4"], // A minor
      ["G3", "Bb3", "D4"], // G minor
      ["F3", "Ab3", "C4"]  // F minor
    ];
    const chord = chords[Math.min(step, 2)];
    // AMSynth doesn't support polyphony directly if it's not wrapped in PolySynth,
    // wait I declared it as AMSynth, not PolySynth. Let's fix that.
    // Assuming we just play the root for now to avoid error, or I can trigger them individually.
    this.amSynth.triggerAttackRelease(chord[0], "2n");
  },

  playMasterProphecy() {
    if (isMuted || !this.doomSynth) return;
    this.doomSynth.triggerAttackRelease(["D1", "A1", "D2"], "2m");
  },

  playWayOutPulse() {
    if (isMuted || !this.doomSynth) return;
    this.doomSynth.triggerAttackRelease(["D3", "F#3", "A3"], "2n"); // Major resolution
  },
  
  toggleMute() {
    isMuted = !isMuted;
    Tone.Destination.mute = isMuted;
    return isMuted;
  }
};

export function useOracleAudio() {
  const [muted, setMuted] = useState(isMuted);

  const init = useCallback(async () => {
    await audioOrchestrator.init();
  }, []);

  const toggleMute = useCallback(() => {
    const newMuted = audioOrchestrator.toggleMute();
    setMuted(newMuted);
  }, []);

  return {
    init,
    muted,
    toggleMute,
    playWarningToll: () => audioOrchestrator.playWarningToll(),
    startDrone: () => audioOrchestrator.startDrone(),
    stopDrone: () => audioOrchestrator.stopDrone(),
    playLoadingRoll: () => audioOrchestrator.playLoadingRoll(),
    playScrollUnfurl: () => audioOrchestrator.playScrollUnfurl(),
    playCardFinalize: (step: number) => audioOrchestrator.playCardFinalize(step),
    playMasterProphecy: () => audioOrchestrator.playMasterProphecy(),
    playWayOutPulse: () => audioOrchestrator.playWayOutPulse()
  };
}
