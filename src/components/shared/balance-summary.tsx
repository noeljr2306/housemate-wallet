import { formatMinorUnits } from "@/lib/money";

export function BalanceSummary({
  youOweMinor,
  youAreOwedMinor,
  netMinor,
  currency,
}: {
  youOweMinor: number;
  youAreOwedMinor: number;
  netMinor: number;
  currency: string;
}) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <div className="rounded-lg border border-border p-4">
        <p className="text-xs text-muted-foreground">You owe</p>
        <p className="tabular-money mt-1 text-xl font-semibold text-error">
          {formatMinorUnits(youOweMinor, currency)}
        </p>
      </div>
      <div className="rounded-lg border border-border p-4">
        <p className="text-xs text-muted-foreground">You&apos;re owed</p>
        <p className="tabular-money mt-1 text-xl font-semibold text-success">
          {formatMinorUnits(youAreOwedMinor, currency)}
        </p>
      </div>
      <div className="rounded-lg border border-border p-4">
        <p className="text-xs text-muted-foreground">Net balance</p>
        <p className="tabular-money mt-1 text-xl font-semibold">
          {netMinor >= 0 ? "+" : "-"}
          {formatMinorUnits(Math.abs(netMinor), currency)}
        </p>
      </div>
    </div>
  );
}
