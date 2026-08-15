"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatMinorUnits } from "@/lib/money";
import { RecordSettlementForm } from "./record-settlement-form";

type Debt = {
  fromUserId: string;
  toUserId: string;
  amountMinor: number;
  fromName: string;
  toName: string;
};

export function DebtList({
  debts,
  currentUserId,
  householdId,
  currency,
}: {
  debts: Debt[];
  currentUserId: string;
  householdId: string;
  currency: string;
}) {
  const router = useRouter();
  const [openKey, setOpenKey] = useState<string | null>(null);

  if (debts.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Everyone&apos;s settled up. Nothing is owed right now.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {debts.map((debt, index) => {
        const key = `${debt.fromUserId}-${debt.toUserId}-${index}`;
        const isMyDebt = debt.fromUserId === currentUserId;
        const isOwedToMe = debt.toUserId === currentUserId;

        const label = isMyDebt
          ? `You owe ${debt.toName}`
          : isOwedToMe
            ? `${debt.fromName} owes you`
            : `${debt.fromName} owes ${debt.toName}`;

        return (
          <li key={key} className="text-sm">
            <div className="flex items-center justify-between">
              <span>{label}</span>
              <span className="tabular-money font-medium">
                {formatMinorUnits(debt.amountMinor, currency)}
              </span>
            </div>

            {isMyDebt && (
              <button
                onClick={() => setOpenKey(openKey === key ? null : key)}
                className="mt-1 text-xs font-medium text-primary"
              >
                {openKey === key ? "Cancel" : "Record payment"}
              </button>
            )}

            {isMyDebt && openKey === key && (
              <RecordSettlementForm
                householdId={householdId}
                toUserId={debt.toUserId}
                toName={debt.toName}
                suggestedAmountMinor={debt.amountMinor}
                onDone={() => {
                  setOpenKey(null);
                  router.refresh();
                }}
              />
            )}
          </li>
        );
      })}
    </ul>
  );
}
