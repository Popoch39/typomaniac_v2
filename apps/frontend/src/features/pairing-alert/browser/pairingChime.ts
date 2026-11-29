// A rising arpeggio, as an arcade cabinet announces a challenger: it must read as "come back" from
// another room, unlike any Key sound. Its level is fixed, apart from the Key sound volume.
const NOTES_HZ = [659.25, 830.61, 987.77];
const NOTE_SECONDS = 0.09;
const NOTE_DECAY_SECONDS = 0.22;
const ATTACK_SECONDS = 0.005;
const CHIME_GAIN = 0.18;
const TONE_CUTOFF_HZ = 3200;

let context: AudioContext | null = null;

/**
 * Creates or resumes the chime's context; called on the gesture that enters the Queue, since a
 * context first started later, in a hidden tab, would stay suspended and silent.
 */
export function preparePairingChime() {
  context ??= new AudioContext();
  if (context.state === "suspended") void context.resume();
}

export function playPairingChime() {
  preparePairingChime();
  const audio = context;
  if (audio === null) return;
  const filter = audio.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = TONE_CUTOFF_HZ;
  filter.connect(audio.destination);
  NOTES_HZ.forEach((frequency, index) => {
    const start = audio.currentTime + index * NOTE_SECONDS;
    const oscillator = audio.createOscillator();
    oscillator.type = "square";
    oscillator.frequency.value = frequency;
    const gain = audio.createGain();
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(CHIME_GAIN, start + ATTACK_SECONDS);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + NOTE_DECAY_SECONDS);
    oscillator.connect(gain).connect(filter);
    oscillator.start(start);
    oscillator.stop(start + NOTE_DECAY_SECONDS);
  });
}
