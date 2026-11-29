import type { ReactNode } from "react";

interface DuelEndKeysProps {
  /** The key that starts the next Duel, as wide as the row of keys under it. */
  primary: ReactNode;
  children: ReactNode;
}

/**
 * The keys of a Duel end, laid out like a keyboard: the next Duel is the spacebar, the one key the
 * hand finds without looking, and the rest are small keys of one row, quiet enough not to compete.
 */
export function DuelEndKeys({ primary, children }: DuelEndKeysProps) {
  return (
    // Room under each row for the edge of its keys.
    <div className="flex w-fit flex-col gap-6 pt-2 pb-[5px]">
      {primary}
      <div className="flex justify-center gap-3">{children}</div>
    </div>
  );
}
