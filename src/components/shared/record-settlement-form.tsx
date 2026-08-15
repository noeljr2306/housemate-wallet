"use client";

import { useState, useTransition } from "react";
import { recordSettlementAction } from "@/server/actions/settlement";

export function RecordSettlementForm({
  householdId,
  toUserId,
  toName,
  suggestedAmountMinor,
  onDone,
}: {
  householdId: string;
  toUserId: string;
  toName: string;
  suggestedAmountMinor: number;
  onDone: () => void;
}) {
  const [amount, setAmount] = useState((suggestedAmountMinor / 100).toFixed(2));
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await recordSettlementAction(householdId, {
        toUserId,
        amount,
        note,
      });
      if ("error" in result) {
        setError(result.error);
        return;
      }
      onDone();
    });
  }

  return (
    <form onSubmit={submit} className="mt-2 space-y-2 rounded-md bg-muted/40 p-3">
      <div className="flex items-center gap-2">
        <label className="w-16 text-xs text-muted-foreground">Amount</label>
        <input
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          inputMode="decimal"
          className="w-full rounded-md border border-border bg-background px-2 py-1 text-sm"
        />
      </div>
      <div className="flex items-center gap-2">
        <label className="w-16 text-xs text-muted-foreground">Note</label>
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Bank transfer"
          className="w-full rounded-md border border-border bg-background px-2 py-1 text-sm"
        />
      </div>
      {error && (
        <p role="alert" className="text-xs text-error">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground disabled:opacity-50"
      >
        {pending ? "Recording…" : `Confirm payment to ${toName}`}
      </button>
    </form>
  );
}
