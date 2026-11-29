import type { RoundTableRow, RoundTableStanding } from "../round/roundTable.ts";
import { cn } from "../../../shared/lib/utils.ts";

interface DuelRoundTableProps {
  /** What the table measures: a Round, or the whole Duel. */
  caption: string;
  names: { readonly self: string; readonly opponent: string };
  rows: readonly RoundTableRow[];
  /** The rows the table keeps room for, so that a view with fewer leaves its height alone. */
  reservedRows: number;
}

const standingTones = {
  ahead: "text-ink",
  behind: "text-ink-subtle",
  level: "text-ink-muted",
} as const satisfies Record<RoundTableStanding, string>;

// Each row spans the table's grid as a subgrid, so the columns line up and size to the names.
const ROW = "col-span-3 grid grid-cols-subgrid items-baseline";

export function DuelRoundTable({ caption, names, rows, reservedRows }: DuelRoundTableProps) {
  return (
    <table className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)] gap-x-6 self-start">
      <thead className="contents">
        <tr className={`${ROW} pb-3 font-mono text-xs font-bold`}>
          <th className="text-left tracking-[.16em] whitespace-nowrap text-ink-subtle uppercase">
            {caption}
          </th>
          <th className="truncate text-right text-action">{names.self}</th>
          <th className="truncate text-right text-opponent">{names.opponent}</th>
        </tr>
      </thead>
      <tbody className="contents">
        {rows.map(({ label, values, standings }) => (
          <tr key={label} className={`${ROW} border-t-2 border-key-face py-2`}>
            <th scope="row" className="text-left text-sm font-normal text-ink-subtle">
              {label}
            </th>
            {values.map((value, side) => (
              <td
                key={side}
                className={cn(
                  "text-right font-mono text-[15px] font-bold tabular-nums",
                  standingTones[standings[side] ?? "level"],
                )}
              >
                {value}
              </td>
            ))}
          </tr>
        ))}
        {Array.from({ length: Math.max(reservedRows - rows.length, 0) }, (_, index) => (
          <tr key={index} aria-hidden className={`${ROW} invisible border-t-2 py-2`}>
            <th className="text-sm font-normal">–</th>
            <td className="font-mono text-[15px] font-bold">–</td>
            <td className="font-mono text-[15px] font-bold">–</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
