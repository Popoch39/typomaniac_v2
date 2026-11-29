import { Panel } from "../../../shared/components/Panel.tsx";
import { useKeySoundSettings } from "../hooks/useKeySoundSettings.ts";
import { KeySoundPicker } from "./KeySoundPicker.tsx";
import { KeySoundVolume } from "./KeySoundVolume.tsx";

export function KeySoundPanel() {
  const { keySound, volume, choose, changeVolume, commitVolume } = useKeySoundSettings();

  return (
    <Panel title="Sound" className="max-w-md">
      <KeySoundPicker chosen={keySound} onChoose={choose} />
      <KeySoundVolume volume={volume} onChange={changeVolume} onCommit={commitVolume} />
    </Panel>
  );
}
