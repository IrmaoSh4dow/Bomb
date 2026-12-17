import { useEffect } from "react";
import { usePrefs } from "../store/prefs.ts";

let audio: AudioContext | null = null;

function context(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  audio ??= new Ctx();
  if (audio.state === "suspended") void audio.resume();
  return audio;
}

function tone(frequency: number, duration: number, type: OscillatorType, volume: number, delay = 0): void {
  const ctx = context();
  if (!ctx) return;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.value = volume;
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  const start = ctx.currentTime + delay;
  oscillator.start(start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.stop(start + duration);
}

export function useSfx() {
  const muted = usePrefs((state) => state.muted);
  useEffect(() => {
    const unlock = () => {
      context();
    };
    window.addEventListener("pointerdown", unlock);
    return () => window.removeEventListener("pointerdown", unlock);
  }, []);
  const play = (action: () => void) => {
    if (!muted) action();
  };

  return {
    beep: (second: number) => play(() => {
      const close = second <= 5;
      const near = second <= 10;
      tone(close ? 1880 : near ? 1560 : 1240, close ? 0.045 : 0.07, "square", close ? 0.07 : 0.05);
      tone(close ? 940 : 620, 0.05, "square", 0.018, 0.03);
    }),
    strike: () => play(() => {
      tone(92, 0.28, "sawtooth", 0.045);
      tone(150, 0.16, "square", 0.03);
    }),
    solve: () => play(() => tone(640, 0.1, "square", 0.04)),
    win: () => play(() => {
      tone(523, 0.12, "square", 0.04, 0);
      tone(659, 0.12, "square", 0.04, 0.11);
      tone(784, 0.22, "square", 0.045, 0.22);
    }),
    lose: () => play(boom),
  };
}

function boom(): void {
  const ctx = context();
  if (!ctx) return;
  const length = Math.floor(ctx.sampleRate * 0.7);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < length; index += 1) {
    const fade = 1 - index / length;
    data[index] = (Math.random() * 2 - 1) * fade * fade;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(1400, ctx.currentTime);
  filter.frequency.exponentialRampToValueAtTime(90, ctx.currentTime + 0.55);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.55, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.7);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start();
  tone(58, 0.45, "sawtooth", 0.08);
  tone(110, 0.2, "square", 0.04);
}
