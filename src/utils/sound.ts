import { useCallback, useEffect, useState } from 'react';
import { bind, CUES, enable, enabled, play, type Cue } from 'hearmotion';

const SOUND_EVENT = 'sp-sound-change';

/**
 * Warmer, damped tactile cues replacing hearmotion's bright default synth swooshes.
 * Built around short wooden/marimba envelopes and low brown-noise clicks.
 */
const WARM_CUES: Partial<Record<keyof typeof CUES, Cue>> = {
  tap: {
    gain: 0.65,
    layers: [
      { noise: 900, color: 'brown', q: 1.0, decay: 0.008, peak: 0.08 },
      { tone: 240, glide: 135, glideTime: 0.022, decay: 0.026, peak: 0.09 },
    ],
  },
  type: {
    minInterval: 0.035,
    gain: 0.6,
    layers: [
      { noise: 1150, color: 'brown', q: 1.1, decay: 0.009, peak: 0.085 },
      { tone: 185, glide: 120, glideTime: 0.012, decay: 0.016, peak: 0.045 },
    ],
  },
  select: {
    gain: 0.6,
    layers: [
      { tone: 410, glide: 470, glideTime: 0.035, decay: 0.045, peak: 0.085, partials: [[2, 0.12, 0.4]] },
      { noise: 1400, color: 'brown', decay: 0.006, peak: 0.035, from: 'normal' },
    ],
  },
  on: {
    gain: 0.6,
    layers: [
      { tone: 392, decay: 0.06, peak: 0.08, partials: [[2, 0.12, 0.3]] },
      { tone: 523, offset: 0.035, decay: 0.09, peak: 0.08, partials: [[2, 0.12, 0.3]] },
    ],
  },
  off: {
    gain: 0.6,
    layers: [
      { tone: 523, decay: 0.055, peak: 0.075 },
      { tone: 392, offset: 0.035, decay: 0.085, peak: 0.075 },
    ],
  },
  open: {
    moves: true,
    gain: 0.6,
    layers: [
      { tone: 280, glide: 420, glideTime: 0.07, decay: 0.08, peak: 0.085 },
      { noise: 850, color: 'brown', q: 0.9, decay: 0.025, peak: 0.04 },
    ],
  },
  close: {
    moves: true,
    gain: 0.6,
    layers: [
      { tone: 400, glide: 245, glideTime: 0.07, decay: 0.075, peak: 0.08 },
      { noise: 700, color: 'brown', q: 0.9, decay: 0.02, peak: 0.035 },
    ],
  },
  navigate: {
    moves: true,
    gain: 0.58,
    layers: [
      { tone: 330, glide: 410, glideTime: 0.055, decay: 0.065, peak: 0.08, partials: [[2, 0.1, 0.3]] },
      { noise: 850, color: 'brown', glide: 1150, q: 0.8, decay: 0.035, peak: 0.04 },
    ],
  },
  spring: {
    moves: true,
    gain: 0.65,
    layers: [
      { tone: 330, glide: 440, bend: 3, glideTime: 0.08, decay: 0.11, peak: 0.085, partials: [[2, 0.15, 0.35]] },
      { tone: 587, offset: 0.055, decay: 0.095, peak: 0.055 },
    ],
  },
  send: {
    moves: true,
    gain: 0.6,
    layers: [
      { tone: 440, decay: 0.08, peak: 0.075, partials: [[2, 0.1, 0.3]] },
      { tone: 659, offset: 0.045, decay: 0.12, peak: 0.075, partials: [[2, 0.1, 0.3]] },
    ],
  },
  success: {
    room: 0.6,
    gain: 0.6,
    layers: [
      { tone: 523, decay: 0.12, peak: 0.08, partials: [[2, 0.12, 0.3]] },
      { tone: 659, offset: 0.06, decay: 0.18, peak: 0.08, partials: [[2, 0.12, 0.3]] },
    ],
  },
  error: {
    gain: 0.6,
    layers: [
      { tone: 210, wave: 'triangle', decay: 0.09, peak: 0.09 },
      { tone: 165, wave: 'triangle', offset: 0.08, decay: 0.12, peak: 0.09 },
    ],
  },
};

Object.assign(CUES, WARM_CUES);
CUES.toggle = CUES.on;

export { bind, play };

export function useSound() {
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() =>
    typeof window !== 'undefined' ? enabled() : false,
  );

  useEffect(() => {
    const sync = () => setSoundEnabled(enabled());
    window.addEventListener(SOUND_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(SOUND_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const toggleSound = useCallback((el?: Element | null) => {
    const next = !enabled();
    enable(next);
    setSoundEnabled(next);
    window.dispatchEvent(new Event(SOUND_EVENT));
    if (next) {
      play('on', { el, emphasis: 'subtle' });
    }
  }, []);

  return { soundEnabled, toggleSound };
}
