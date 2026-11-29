import { Keycap } from "../../../shared/components/Keycap.tsx";
import { cn } from "../../../shared/lib/utils.ts";
import type { KeySound } from "../preference/keySoundPreference.ts";

// Brown is the only Key sound with samples so far; the others join the list once theirs are added.
const OPTIONS: readonly { value: KeySound; label: string }[] = [
  { value: "brown", label: "Brown" },
  { value: "none", label: "None" },
];

interface KeySoundPickerProps {
  chosen: KeySound;
  onChoose: (keySound: KeySound) => void;
}

// The chosen key stays sunk, as if held down. The keys leave room below for their edge.
export function KeySoundPicker({ chosen, onChoose }: KeySoundPickerProps) {
  return (
    <div role="group" aria-label="Key sound" className="flex flex-col gap-3">
      <span aria-hidden className="type-eyebrow text-ink-subtle">
        Key sound
      </span>
      <div className="flex flex-wrap items-center gap-2.5 pb-1.5">
        {OPTIONS.map((option) => (
          <Keycap
            key={option.value}
            size="sm"
            aria-pressed={option.value === chosen}
            onClick={() => onChoose(option.value)}
            className={cn(option.value === chosen && "keycap-pressed")}
          >
            {option.label}
          </Keycap>
        ))}
      </div>
    </div>
  );
}
