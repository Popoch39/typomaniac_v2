import { queryOptions } from "@tanstack/react-query";
import { queryClient } from "../../../shared/api/queryClient.ts";
import type { AudibleKeySound, KeySound } from "../preference/keySoundPreference.ts";
import type { KeySoundKind, KeySoundOutput } from "../sound/keySoundOutput.ts";

type KeySoundSamples = {
  readonly press: AudioBuffer;
  readonly release: AudioBuffer;
};

// One sample replayed identically at typing speed reads as a rattle, not as a keyboard: each sound
// is struck at its own strength, which sets both how loud and how bright it is, and at its own pitch.
const PITCH_VARIATION = 0.07;
const GAIN_VARIATION = 0.18;
// The recordings are close-miked: their top end is what makes a fast run harsh.
const TONE_CUTOFF_HZ = 6500;
const TONE_VARIATION = 0.35;
// The release is a second transient per key; at the level of the press it doubles the rate of clicks.
const RELEASE_GAIN = 0.4;
// Presses closer together than this overlap, so a fast run would be louder than slow typing; the
// closer they are, the more the next one is held back, down to BURST_GAIN.
const BURST_WINDOW_SECONDS = 0.2;
const BURST_GAIN = 0.65;
// The error sound is the press sample made lower, duller and rougher, the same way for every Key
// sound, so each Key sound's error still sounds like its own keyboard without a sample of its own.
const ERROR_PITCH = 0.72;
const ERROR_CUTOFF_HZ = 1400;
const ERROR_DRIVE = 4;
const ERROR_GAIN = 0.9;
// Decoding needs a context, but one that plays could only start after a user gesture.
const DECODING_SAMPLE_RATE = 48_000;

async function loadSample(keySound: AudibleKeySound, name: keyof KeySoundSamples) {
  const response = await fetch(`/key-sounds/${keySound}/${name}.mp3`);
  if (!response.ok) {
    throw new Error(
      `The ${name} sample of the Key sound ${keySound} did not load (${response.status}).`,
    );
  }
  const decoder = new OfflineAudioContext(1, 1, DECODING_SAMPLE_RATE);
  return decoder.decodeAudioData(await response.arrayBuffer());
}

async function loadSamples(keySound: AudibleKeySound): Promise<KeySoundSamples> {
  const [press, release] = await Promise.all([
    loadSample(keySound, "press"),
    loadSample(keySound, "release"),
  ]);
  return { press, release };
}

// Decoded once and kept for the whole visit: a key reads them at once, with no fetch or decoding.
const samplesQueryOptions = (keySound: AudibleKeySound) =>
  queryOptions({
    queryKey: ["key-sound", keySound],
    queryFn: () => loadSamples(keySound),
    staleTime: Infinity,
    gcTime: Infinity,
  });

/**
 * Fetches and decodes a Key sound ahead of its first key, settling once it is ready; one that fails
 * to load stays silent.
 */
export async function loadKeySound(keySound: KeySound) {
  if (keySound === "none") return;
  await queryClient.prefetchQuery(samplesQueryOptions(keySound));
}

let context: AudioContext | null = null;
let saturationCurve: Float32Array<ArrayBuffer> | null = null;
let lastPressAt = Number.NEGATIVE_INFINITY;

// Created, or resumed, on a key: the key is the user gesture that lets the browser play sound.
function playingContext() {
  context ??= new AudioContext({ latencyHint: "interactive" });
  if (context.state === "suspended") void context.resume();
  return context;
}

function saturation() {
  if (saturationCurve !== null) return saturationCurve;
  const curve = new Float32Array(1024);
  for (let index = 0; index < curve.length; index++) {
    const x = (index / (curve.length - 1)) * 2 - 1;
    curve[index] = Math.tanh(ERROR_DRIVE * x) / Math.tanh(ERROR_DRIVE);
  }
  saturationCurve = curve;
  return curve;
}

function varied(value: number, variation: number) {
  return value * (1 + (Math.random() * 2 - 1) * variation);
}

function toneChain(
  audio: AudioContext,
  source: AudioBufferSourceNode,
  strength: number,
): AudioNode {
  const filter = audio.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = TONE_CUTOFF_HZ * (1 + strength * TONE_VARIATION);
  source.connect(filter);
  return filter;
}

function burstGain(audio: AudioContext) {
  const closeness = Math.max(0, 1 - (audio.currentTime - lastPressAt) / BURST_WINDOW_SECONDS);
  lastPressAt = audio.currentTime;
  return 1 - closeness * (1 - BURST_GAIN);
}

function gainOfKind(audio: AudioContext, kind: KeySoundKind) {
  if (kind === "error") return ERROR_GAIN;
  if (kind === "release") return RELEASE_GAIN;
  return burstGain(audio);
}

function errorChain(audio: AudioContext, source: AudioBufferSourceNode): AudioNode {
  const filter = audio.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = ERROR_CUTOFF_HZ;
  const shaper = audio.createWaveShaper();
  shaper.curve = saturation();
  source.connect(filter).connect(shaper);
  return shaper;
}

function play(kind: KeySoundKind, keySound: AudibleKeySound, volume: number) {
  const samples = queryClient.getQueryData(samplesQueryOptions(keySound).queryKey);
  if (samples === undefined) return;
  const audio = playingContext();
  const isError = kind === "error";
  const source = audio.createBufferSource();
  source.buffer = kind === "release" ? samples.release : samples.press;
  source.playbackRate.value = varied(isError ? ERROR_PITCH : 1, PITCH_VARIATION);
  // From -1, the softest strike, to 1, the hardest.
  const strength = Math.random() * 2 - 1;
  const gain = audio.createGain();
  gain.gain.value = (volume / 100) * gainOfKind(audio, kind) * (1 + strength * GAIN_VARIATION);
  const last = isError ? errorChain(audio, source) : toneChain(audio, source, strength);
  last.connect(gain).connect(audio.destination);
  source.start();
}

/** Plays Key sounds through Web Audio. */
export const webAudioKeySoundOutput: KeySoundOutput = { play };
