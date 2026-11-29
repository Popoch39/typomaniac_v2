import { StrokeIcon } from "../../../shared/components/StrokeIcon.tsx";

/** Three sliders, each set to its own level. */
export function SettingsIcon() {
  return (
    <StrokeIcon>
      <path d="M4 6h16" />
      <path d="M4 12h16" />
      <path d="M4 18h16" />
      <circle cx="9" cy="6" r="2" />
      <circle cx="16" cy="12" r="2" />
      <circle cx="7" cy="18" r="2" />
    </StrokeIcon>
  );
}
