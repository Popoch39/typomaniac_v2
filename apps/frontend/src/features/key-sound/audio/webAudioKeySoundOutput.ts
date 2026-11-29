import { queryOptions } from "@tanstack/react-query";
import { queryClient } from "../../../shared/api/queryClient.ts";
import type { AudibleKeySound, KeySound } from "../preference/keySoundPreference.ts";
import type { KeySoundKind, KeySoundOutput } from "../sound/keySoundOutput.ts";

type KeySoundSamples = {
  readonly press: AudioBuffer;
  readonly release: AudioBuffer;
};

// Each sound is a few percent off the sample, so fast typing does not repeat one identical click.
const PITCH_VARIATION = 0.04;
const GAIN_VARIATION = 0.08;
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
  const gain = audio.createGain();
  gain.gain.value = varied((volume / 100) * (isError ? ERROR_GAIN : 1), GAIN_VARIATION);
  const last = isError ? errorChain(audio, source) : source;
  last.connect(gain).connect(audio.destination);
  source.start();
}

/** Plays Key sounds through Web Audio. */
export const webAudioKeySoundOutput: KeySoundOutput = { play };
