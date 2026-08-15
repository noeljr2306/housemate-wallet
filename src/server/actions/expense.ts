"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/server/auth";
import { expenseInputSchema, type ExpenseFormValues } from "@/lib/validation/expense";
import { toMinorUnits } from "@/lib/money";
import {
  createExpense,
  deleteExpense,
  SplitValidationError,
  ExpenseAuthorizationError,
  ExpenseNotFoundError,
} from "@/server/services/expense";

export type ActionResult = { error: string } | { success: true };

function friendlyError(err: unknown): string {
  if (
    err instanceof SplitValidationError ||
    err instanceof ExpenseAuthorizationError ||
    err instanceof ExpenseNotFoundError
  ) {
    return err.message;
  }
  console.error(err);
  return "We couldn't save this expense. Please check the details and try again.";
}

export async function createExpenseAction(
  householdId: string,
  values: ExpenseFormValues,
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) return { error: "You must be logged in." };

  const parsed = expenseInputSchema.safeParse(values);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Please check the expense details.",
    };
  }

  try {
    const amountMinor = toMinorUnits(parsed.data.amount);

    await createExpense(session.user.id, householdId, {
      title: parsed.data.title,
      amountMinor,
      currency: parsed.data.currency,
      category: parsed.data.category,
      paidByUserId: parsed.data.paidByUserId,
      splitMethod: parsed.data.splitMethod,
      date: new Date(parsed.data.date),
      notes: parsed.data.notes,
      participantIds: parsed.data.participantIds,
      customAmounts: parsed.data.customAmounts
        ?.filter((c) => c.amount.trim() !== "")
        .map((c) => ({ userId: c.userId, amountMinor: toMinorUnits(c.amount) })),
      percentages: parsed.data.percentages?.filter((p) => p.percentage > 0),
      shares: parsed.data.shares?.filter((s) => s.shares > 0),
    });
  } catch (err) {
    return { error: friendlyError(err) };
  }

  revalidatePath("/expenses");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteExpenseAction(expenseId: string): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) return { error: "You must be logged in." };

  try {
    await deleteExpense(session.user.id, expenseId);
  } catch (err) {
    return { error: friendlyError(err) };
  }

  revalidatePath("/expenses");
  revalidatePath("/dashboard");
  return { success: true };
}
