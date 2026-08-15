import "server-only";
import { prisma } from "@/lib/prisma";
import { requireHouseholdMembership } from "./household-auth";

export class SettlementValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SettlementValidationError";
  }
}

export async function recordSettlement(
  userId: string,
  householdId: string,
  input: { toUserId: string; amountMinor: number; note?: string },
) {
  await requireHouseholdMembership(userId, householdId);

  if (input.toUserId === userId) {
    throw new SettlementValidationError("You can't record a payment to yourself.");
  }
  if (!Number.isInteger(input.amountMinor) || input.amountMinor <= 0) {
    throw new SettlementValidationError("Enter an amount greater than zero.");
  }

  const recipientIsMember = await prisma.householdMember.findUnique({
    where: { userId_householdId: { userId: input.toUserId, householdId } },
  });
  if (!recipientIsMember) {
    throw new SettlementValidationError("That person isn't a member of this household.");
  }

  return prisma.settlement.create({
    data: {
      householdId,
      fromUserId: userId,
      toUserId: input.toUserId,
      amountMinor: input.amountMinor,
      note: input.note,
      createdByUserId: userId,
    },
  });
}
