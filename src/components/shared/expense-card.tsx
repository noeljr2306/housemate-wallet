import { formatMinorUnits } from "@/lib/money";
import { DeleteExpenseButton } from "./delete-expense-button";

export function ExpenseCard({
  id,
  title,
  amountMinor,
  currency,
  category,
  date,
  paidByName,
  isPaidByCurrentUser,
  currentUserShareMinor,
  canDelete,
}: {
  id: string;
  title: string;
  amountMinor: number;
  currency: string;
  category: string;
  date: Date;
  paidByName: string;
  isPaidByCurrentUser: boolean;
  currentUserShareMinor: number | null;
  canDelete: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border px-1 py-3 text-sm">
      <div className="min-w-0">
        <p className="truncate font-medium">{title}</p>
        <p className="truncate text-xs text-muted-foreground">
          {category} · {isPaidByCurrentUser ? "You paid" : `Paid by ${paidByName}`} ·{" "}
          {date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <div className="text-right">
          <p className="tabular-money font-medium">
            {formatMinorUnits(amountMinor, currency)}
          </p>
          {currentUserShareMinor !== null && (
            <p className="text-xs text-muted-foreground">
              Your share {formatMinorUnits(currentUserShareMinor, currency)}
            </p>
          )}
        </div>
        {canDelete && <DeleteExpenseButton expenseId={id} />}
      </div>
    </div>
  );
}
