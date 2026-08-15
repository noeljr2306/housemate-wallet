"use server";

import { redirect } from "next/navigation";
import { auth } from "@/server/auth";
import { createHouseholdSchema } from "@/lib/validation/household";
import {
  createHousehold,
  createInviteLink,
  redeemInvite,
  InvalidInviteError,
} from "@/server/services/household";
import { NotAHouseholdMemberError } from "@/server/services/household-auth";

export type ActionResult = { error: string } | { success: true };

export async function createHouseholdAction(
  _prevState: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) return { error: "You must be logged in." };

  const parsed = createHouseholdSchema.safeParse({
    name: formData.get("name"),
    type: formData.get("type") || undefined,
    currency: formData.get("currency") || "NGN",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check your details." };
  }

  await createHousehold(session.user.id, parsed.data);
  redirect("/household");
}

export async function createInviteLinkAction(householdId: string) {
  const session = await auth();
  if (!session?.user) throw new Error("Not authenticated");

  const invite = await createInviteLink(session.user.id, householdId);
  return invite.token;
}

export async function joinHouseholdAction(
  _prevState: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) return { error: "You must be logged in." };

  const token = formData.get("token");
  if (typeof token !== "string" || !token) {
    return { error: "Enter a valid invite link or code." };
  }

  try {
    await redeemInvite(session.user.id, token);
  } catch (err) {
    if (err instanceof InvalidInviteError || err instanceof NotAHouseholdMemberError) {
      return { error: err.message };
    }
    throw err;
  }

  redirect("/household");
}
