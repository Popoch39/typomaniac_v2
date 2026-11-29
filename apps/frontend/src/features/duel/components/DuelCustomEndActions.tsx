import { Link } from "@tanstack/react-router";
import { DangerStatusLine } from "../../../shared/components/DangerStatusLine.tsx";
import { Keycap } from "../../../shared/components/Keycap.tsx";
import { useCreateDuel } from "../hooks/useCreateDuel.ts";
import { DuelAddFriend } from "./DuelAddFriend.tsx";
import { DuelEndKeys } from "./DuelEndKeys.tsx";

export function DuelCustomEndActions() {
  const { create, isPending, failure } = useCreateDuel();

  return (
    <div className="flex flex-col items-center gap-3">
      <DuelEndKeys
        primary={
          <Keycap
            type="button"
            variant="brand"
            size="xl"
            onClick={create}
            disabled={isPending}
            className="w-full"
          >
            {isPending ? "Creating…" : "New Custom Duel"}
          </Keycap>
        }
      >
        <Keycap asChild variant="neutral" size="sm">
          <Link to="/">Back home</Link>
        </Keycap>
        <DuelAddFriend />
      </DuelEndKeys>
      <DangerStatusLine message={failure} />
    </div>
  );
}
