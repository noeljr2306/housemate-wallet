import { formatMinorUnits } from "@/lib/money";

type SettlementItem = {
  id: string;
  amountMinor: number;
  note: string | null;
  settledAt: Date;
  fromUser: { id: string; name: string };
  toUser: { id: string; name: string };
};

export function SettlementHistory({
  settlements,
  currency,
  currentUserId,
}: {
  settlements: SettlementItem[];
  currency: string;
  currentUserId: string;
}) {
  if (settlements.length === 0) {
    return <p className="text-sm text-muted-foreground">No settlements recorded yet.</p>;
  }

  return (
    <ul className="divide-y divide-border">
      {settlements.map((settlement) => (
        <li key={settlement.id} className="py-2 text-sm">
          <div className="flex items-center justify-between">
            <span>
              {settlement.fromUser.id === currentUserId
                ? "You"
                : settlement.fromUser.name}{" "}
              paid{" "}
              {settlement.toUser.id === currentUserId ? "you" : settlement.toUser.name}
            </span>
            <span className="tabular-money font-medium">
              {formatMinorUnits(settlement.amountMinor, currency)}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            {settlement.settledAt.toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            })}
            {settlement.note ? ` · ${settlement.note}` : ""}
          </p>
        </li>
      ))}
    </ul>
  );
}
