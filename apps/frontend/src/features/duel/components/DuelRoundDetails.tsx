import { useDuelRoundDetails } from "../hooks/useDuelRoundDetails.ts";
import { DuelRoundChart } from "./DuelRoundChart.tsx";
import { DuelRoundList } from "./DuelRoundList.tsx";
import { DuelRoundTable } from "./DuelRoundTable.tsx";

interface DuelRoundDetailsProps {
  /** Under the end of the Duel: the band opens on the Duel overview and lets a Round be picked. */
  hasOverview: boolean;
}

/** The band of details under the end of a Round and of the Duel. */
export function DuelRoundDetails({ hasOverview }: DuelRoundDetailsProps) {
  const details = useDuelRoundDetails(hasOverview);
  if (details === null) return null;

  return (
    <section
      aria-label={`${details.caption} details`}
      className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,0.8fr)] gap-14 border-t-2 border-key-face pt-[22px]"
    >
      <DuelRoundChart caption={details.caption} chart={details.chart} />
      <DuelRoundTable
        caption={details.caption}
        names={details.names}
        rows={details.rows}
        reservedRows={details.reservedRows}
      />
      <DuelRoundList entries={details.entries} view={details.view} onChoose={details.choose} />
    </section>
  );
}
