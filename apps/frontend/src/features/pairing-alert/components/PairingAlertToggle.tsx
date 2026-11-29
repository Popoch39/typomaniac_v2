import { Keycap } from "../../../shared/components/Keycap.tsx";
import { cn } from "../../../shared/lib/utils.ts";

interface PairingAlertToggleProps {
  label: string;
  isOn: boolean;
  onChoose: (isOn: boolean) => void;
  disabled?: boolean;
}

const CHOICES = [
  { isOn: true, label: "On" },
  { isOn: false, label: "Off" },
] as const;

// Like the Key sound picker, the chosen key stays sunk; the keys leave room below for their edge.
export function PairingAlertToggle({ label, isOn, onChoose, disabled }: PairingAlertToggleProps) {
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-3">
      <span aria-hidden className="type-eyebrow text-ink-subtle">
        {label}
      </span>
      <div className="flex items-center gap-2.5 pb-1.5">
        {CHOICES.map((choice) => (
          <Keycap
            key={choice.label}
            size="sm"
            disabled={disabled}
            aria-pressed={choice.isOn === isOn}
            onClick={() => onChoose(choice.isOn)}
            className={cn(choice.isOn === isOn && "keycap-pressed")}
          >
            {choice.label}
          </Keycap>
        ))}
      </div>
    </div>
  );
}
