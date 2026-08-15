"use client";

import { useTransition } from "react";
import { deleteExpenseAction } from "@/server/actions/expense";

export function DeleteExpenseButton({ expenseId }: { expenseId: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      onClick={() =>
        startTransition(async () => {
          await deleteExpenseAction(expenseId);
        })
      }
      disabled={pending}
      className="text-xs font-medium text-error disabled:opacity-50"
    >
      {pending ? "Removing…" : "Delete"}
    </button>
  );
}
