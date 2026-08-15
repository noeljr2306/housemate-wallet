"use client";

import { useState, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { expenseInputSchema, type ExpenseFormValues } from "@/lib/validation/expense";
import {
  toMinorUnits,
  formatMinorUnits,
  splitEqual,
  splitCustom,
  splitPercentage,
  splitShares,
  SplitValidationError,
} from "@/lib/money";
import { createExpenseAction } from "@/server/actions/expense";

const CATEGORIES = [
  "Rent",
  "Electricity",
  "Internet",
  "Water",
  "Generator fuel",
  "Cleaning",
  "Security",
  "Groceries",
  "Repairs",
  "Subscriptions",
  "Other",
];

type Member = { id: string; name: string };

export function ExpenseForm({
  householdId,
  currency,
  members,
  currentUserId,
}: {
  householdId: string;
  currency: string;
  members: Member[];
  currentUserId: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseInputSchema),
    defaultValues: {
      title: "",
      amount: "",
      currency,
      category: CATEGORIES[0],
      paidByUserId: currentUserId,
      date: new Date().toISOString().slice(0, 10),
      notes: "",
      splitMethod: "EQUAL",
      participantIds: members.map((m) => m.id),
      customAmounts: members.map((m) => ({ userId: m.id, amount: "" })),
      percentages: members.map((m) => ({ userId: m.id, percentage: 0 })),
      shares: members.map((m) => ({ userId: m.id, shares: 1 })),
    },
  });

  const amount = useWatch({ control, name: "amount" });
  const splitMethod = useWatch({ control, name: "splitMethod" });
  const participantIds = useWatch({ control, name: "participantIds" });
  const customAmounts = useWatch({ control, name: "customAmounts" });
  const percentages = useWatch({ control, name: "percentages" });
  const shares = useWatch({ control, name: "shares" });

  function computePreview() {
    const amountMinor = toMinorUnits(amount || "0");
    if (splitMethod === "EQUAL") return splitEqual(amountMinor, participantIds ?? []);
    if (splitMethod === "CUSTOM") {
      const entries = (customAmounts ?? [])
        .filter((c) => c.amount.trim() !== "")
        .map((c) => ({ userId: c.userId, amountMinor: toMinorUnits(c.amount) }));
      return splitCustom(amountMinor, entries);
    }
    if (splitMethod === "PERCENTAGE") {
      return splitPercentage(
        amountMinor,
        (percentages ?? []).filter((p) => p.percentage > 0),
      );
    }
    return splitShares(
      amountMinor,
      (shares ?? []).filter((s) => s.shares > 0),
    );
  }

  let preview: Record<string, number> | null = null;
  let previewError: string | null = null;
  try {
    preview = computePreview();
  } catch (err) {
    if (err instanceof SplitValidationError) previewError = err.message;
  }

  function onSubmit(values: ExpenseFormValues) {
    setSubmitError(null);
    startTransition(async () => {
      const result = await createExpenseAction(householdId, values);
      if ("error" in result) {
        setSubmitError(result.error);
        return;
      }
      router.push("/expenses");
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <label htmlFor="title" className="text-sm font-medium">
            Title
          </label>
          <input
            id="title"
            {...register("title")}
            placeholder="Electricity bill"
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
          {errors.title && <p className="text-xs text-error">{errors.title.message}</p>}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="amount" className="text-sm font-medium">
            Amount ({currency})
          </label>
          <input
            id="amount"
            {...register("amount")}
            inputMode="decimal"
            placeholder="40000"
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
          {errors.amount && <p className="text-xs text-error">{errors.amount.message}</p>}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="category" className="text-sm font-medium">
            Category
          </label>
          <select
            id="category"
            {...register("category")}
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="paidByUserId" className="text-sm font-medium">
            Paid by
          </label>
          <select
            id="paidByUserId"
            {...register("paidByUserId")}
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.id === currentUserId ? "You" : m.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="date" className="text-sm font-medium">
            Date
          </label>
          <input
            id="date"
            type="date"
            {...register("date")}
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium">Split method</label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {(["EQUAL", "CUSTOM", "PERCENTAGE", "SHARES"] as const).map((method) => (
            <label
              key={method}
              className="flex cursor-pointer items-center justify-center rounded-md border border-border px-3 py-2 text-sm font-medium has-[:checked]:border-primary has-[:checked]:bg-primary/5"
            >
              <input
                type="radio"
                value={method}
                {...register("splitMethod")}
                className="sr-only"
              />
              {method === "EQUAL"
                ? "Equal"
                : method === "CUSTOM"
                  ? "Custom"
                  : method === "PERCENTAGE"
                    ? "Percent"
                    : "Shares"}
            </label>
          ))}
        </div>
      </div>

      {splitMethod === "EQUAL" && (
        <div className="space-y-2">
          <p className="text-sm font-medium">Split between</p>
          {members.map((m) => (
            <label key={m.id} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                value={m.id}
                defaultChecked
                {...register("participantIds")}
              />
              {m.id === currentUserId ? "You" : m.name}
            </label>
          ))}
        </div>
      )}

      {splitMethod === "CUSTOM" && (
        <div className="space-y-2">
          <p className="text-sm font-medium">Amount per person ({currency})</p>
          {members.map((m, index) => (
            <div key={m.id} className="flex items-center gap-3">
              <span className="w-24 shrink-0 text-sm">
                {m.id === currentUserId ? "You" : m.name}
              </span>
              <input
                {...register(`customAmounts.${index}.amount` as const)}
                inputMode="decimal"
                placeholder="0"
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <input
                type="hidden"
                {...register(`customAmounts.${index}.userId` as const)}
                value={m.id}
              />
            </div>
          ))}
        </div>
      )}

      {splitMethod === "PERCENTAGE" && (
        <div className="space-y-2">
          <p className="text-sm font-medium">Percentage per person</p>
          {members.map((m, index) => (
            <div key={m.id} className="flex items-center gap-3">
              <span className="w-24 shrink-0 text-sm">
                {m.id === currentUserId ? "You" : m.name}
              </span>
              <input
                type="number"
                step="0.01"
                {...register(`percentages.${index}.percentage` as const, {
                  valueAsNumber: true,
                })}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <span className="text-sm text-muted-foreground">%</span>
              <input
                type="hidden"
                {...register(`percentages.${index}.userId` as const)}
                value={m.id}
              />
            </div>
          ))}
        </div>
      )}

      {splitMethod === "SHARES" && (
        <div className="space-y-2">
          <p className="text-sm font-medium">Shares per person</p>
          {members.map((m, index) => (
            <div key={m.id} className="flex items-center gap-3">
              <span className="w-24 shrink-0 text-sm">
                {m.id === currentUserId ? "You" : m.name}
              </span>
              <input
                type="number"
                step="1"
                {...register(`shares.${index}.shares` as const, { valueAsNumber: true })}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <input
                type="hidden"
                {...register(`shares.${index}.userId` as const)}
                value={m.id}
              />
            </div>
          ))}
        </div>
      )}

      <div className="rounded-lg border border-border bg-muted/40 p-4">
        <p className="text-sm font-medium">Split preview</p>
        {previewError ? (
          <p className="mt-2 text-sm text-error">{previewError}</p>
        ) : preview ? (
          <ul className="mt-2 space-y-1 text-sm">
            {members
              .filter((m) => preview![m.id] !== undefined)
              .map((m) => (
                <li key={m.id} className="flex justify-between">
                  <span>{m.id === currentUserId ? "You" : m.name}</span>
                  <span className="tabular-money">
                    {formatMinorUnits(preview![m.id] ?? 0, currency)}
                  </span>
                </li>
              ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">
            Enter an amount to see the split.
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="notes" className="text-sm font-medium">
          Notes <span className="font-normal text-muted-foreground">(optional)</span>
        </label>
        <textarea
          id="notes"
          {...register("notes")}
          rows={2}
          className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      {submitError && (
        <p role="alert" className="text-sm text-error">
          {submitError}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
      >
        {pending ? "Adding…" : "Add expense"}
      </button>
    </form>
  );
}
