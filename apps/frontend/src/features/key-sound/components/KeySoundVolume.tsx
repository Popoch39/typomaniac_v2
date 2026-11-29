import { Slider } from "../../../shared/components/ui/slider.tsx";

interface KeySoundVolumeProps {
  volume: number;
  onChange: (value: number[]) => void;
  onCommit: () => void;
}

// The value keeps the width of "100", so the slider does not move as the number changes.
export function KeySoundVolume({ volume, onChange, onCommit }: KeySoundVolumeProps) {
  return (
    <div className="flex flex-col gap-3">
      <span id="key-sound-volume" className="type-eyebrow text-ink-subtle">
        Volume
      </span>
      <div className="flex items-center gap-4">
        <Slider
          aria-labelledby="key-sound-volume"
          min={0}
          max={100}
          step={1}
          value={[volume]}
          onValueChange={onChange}
          onValueCommit={onCommit}
          className="max-w-80"
        />
        <output
          aria-hidden
          className="w-[3ch] shrink-0 text-right type-mono-sm text-ink tabular-nums"
        >
          {volume}
        </output>
      </div>
    </div>
  );
}
