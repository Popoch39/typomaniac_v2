import { StrokeIcon } from "../../../shared/components/StrokeIcon.tsx";
import type { CustomPropertyStyle } from "../../../shared/lib/customPropertyStyle.ts";
import type { PersonalBestLine } from "../personal-best/personalBestLines.ts";
import { DuelPersonalBestCounter } from "./DuelPersonalBestCounter.tsx";

interface DuelPersonalBestLineProps {
  line: PersonalBestLine & {
    reels: readonly { glyphs: readonly string[]; style: CustomPropertyStyle }[];
  };
}

export function DuelPersonalBestLine({ line }: DuelPersonalBestLineProps) {
  const { measure, previous, current, reels } = line;

  return (
    <li className="flex flex-col gap-1.5">
      {/* The reels hold every glyph they roll through: assistive technology reads this line instead. */}
      <span className="sr-only">
        {measure}, {previous}, {current}
      </span>
      <span aria-hidden="true" className="type-table-head text-ink-subtle">
        {measure}
      </span>
      <span aria-hidden="true" className="flex items-center gap-2">
        <span className="type-mono-body text-ink-subtle">{previous}</span>
        <StrokeIcon className="size-4 text-ink-subtle">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </StrokeIcon>
        <DuelPersonalBestCounter reels={reels} />
      </span>
    </li>
  );
}
