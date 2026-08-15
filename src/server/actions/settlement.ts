"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/server/auth";
import { toMinorUnits, SplitValidationError } from "@/lib/money";
import {
  recordSettlement,
  SettlementValidationError,
} from "@/server/services/settlement";

export type ActionResult = { error: string } | { success: true };

export async function recordSettlementAction(
  householdId: string,
  input: { toUserId: string; amount: string; note?: string },
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) return { error: "You must be logged in." };

  try {
    const amountMinor = toMinorUnits(input.amount);
    await recordSettlement(session.user.id, householdId, {
      toUserId: input.toUserId,
      amountMinor,
      note: input.note?.trim() || undefined,
    });
  } catch (err) {
    if (err instanceof SettlementValidationError || err instanceof SplitValidationError) {
      return { error: err.message };
    }
    console.error(err);
    return { error: "We couldn't record this payment. Please try again." };
  }

  revalidatePath("/dashboard");
  return { success: true };
}
