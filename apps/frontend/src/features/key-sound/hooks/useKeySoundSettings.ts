import { previewKeySound } from "../sound/previewKeySound.ts";
import { loadKeySound, webAudioKeySoundOutput } from "../audio/webAudioKeySoundOutput.ts";
import type { KeySound } from "../preference/keySoundPreference.ts";
import { useKeySoundStore } from "../store/useKeySoundStore.ts";

// Waits for the Key sound to load, so the preview of one chosen for the first time is heard too.
function previewChosenKeySound() {
  const { keySound, volume } = useKeySoundStore.getState();
  void loadKeySound(keySound).then(() =>
    previewKeySound(webAudioKeySoundOutput, { keySound, volume }, (play, delayMs) => {
      setTimeout(play, delayMs);
    }),
  );
}

export function useKeySoundSettings() {
  const keySound = useKeySoundStore((s) => s.keySound);
  const volume = useKeySoundStore((s) => s.volume);
  const chooseKeySound = useKeySoundStore((s) => s.chooseKeySound);
  const setVolume = useKeySoundStore((s) => s.setVolume);

  const choose = (next: KeySound) => {
    chooseKeySound(next);
    previewChosenKeySound();
  };

  // The slider moves the volume as it is dragged, and previews it once released.
  const changeVolume = ([next]: number[]) => {
    if (next !== undefined) setVolume(next);
  };

  return { keySound, volume, choose, changeVolume, commitVolume: previewChosenKeySound };
}
