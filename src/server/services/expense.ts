import "server-only";
import { prisma } from "@/lib/prisma";
import { requireHouseholdMembership } from "./household-auth";
import {
  splitEqual,
  splitCustom,
  splitPercentage,
  splitShares,
  SplitValidationError,
} from "@/lib/money";
import type { ExpenseInput } from "@/lib/validation/expense";

export { SplitValidationError };

export class ExpenseNotFoundError extends Error {
  constructor() {
    super("This expense could not be found.");
    this.name = "ExpenseNotFoundError";
  }
}

export class ExpenseAuthorizationError extends Error {
  constructor() {
    super("You don't have permission to modify this expense.");
    this.name = "ExpenseAuthorizationError";
  }
}

function computeShares(input: ExpenseInput): Record<string, number> {
  switch (input.splitMethod) {
    case "EQUAL":
      return splitEqual(input.amountMinor, input.participantIds);
    case "CUSTOM":
      return splitCustom(input.amountMinor, input.customAmounts ?? []);
    case "PERCENTAGE":
      return splitPercentage(input.amountMinor, input.percentages ?? []);
    case "SHARES":
      return splitShares(input.amountMinor, input.shares ?? []);
  }
}

export async function createExpense(
  userId: string,
  householdId: string,
  input: ExpenseInput,
) {
  await requireHouseholdMembership(userId, householdId);

  const shares = computeShares(input);
  const participantIds = Object.keys(shares);
  const allInvolvedIds = Array.from(new Set([input.paidByUserId, ...participantIds]));

  // Never trust the client's participant/payer list on its own — confirm
  // every one of them is actually a member of this household.
  const validMembers = await prisma.householdMember.findMany({
    where: { householdId, userId: { in: allInvolvedIds } },
    select: { userId: true },
  });
  if (validMembers.length !== allInvolvedIds.length) {
    throw new ExpenseAuthorizationError();
  }

  return prisma.expense.create({
    data: {
      householdId,
      title: input.title,
      amountMinor: input.amountMinor,
      currency: input.currency,
      category: input.category,
      paidByUserId: input.paidByUserId,
      splitMethod: input.splitMethod,
      date: input.date,
      notes: input.notes,
      createdByUserId: userId,
      participants: {
        create: Object.entries(shares).map(([participantUserId, shareMinor]) => ({
          userId: participantUserId,
          shareMinor,
        })),
      },
    },
    include: { participants: true },
  });
}

export async function listExpenses(userId: string, householdId: string) {
  await requireHouseholdMembership(userId, householdId);

  return prisma.expense.findMany({
    where: { householdId },
    include: {
      paidBy: { select: { id: true, name: true } },
      participants: { select: { userId: true, shareMinor: true } },
    },
    orderBy: { date: "desc" },
  });
}

export async function deleteExpense(userId: string, expenseId: string) {
  const expense = await prisma.expense.findUnique({ where: { id: expenseId } });
  if (!expense) throw new ExpenseNotFoundError();

  const membership = await requireHouseholdMembership(userId, expense.householdId);

  const canModify =
    userId === expense.createdByUserId ||
    userId === expense.paidByUserId ||
    membership.role === "OWNER";

  if (!canModify) throw new ExpenseAuthorizationError();

  await prisma.expense.delete({ where: { id: expenseId } });
}
