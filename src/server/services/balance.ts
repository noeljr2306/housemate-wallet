import "server-only";
import { prisma } from "@/lib/prisma";
import { requireHouseholdMembership } from "./household-auth";
import { computeNetBalances, simplifyDebts } from "@/lib/balance";

export async function getHouseholdBalances(userId: string, householdId: string) {
  await requireHouseholdMembership(userId, householdId);

  const [members, expenses, settlements] = await Promise.all([
    prisma.householdMember.findMany({
      where: { householdId },
      include: { user: { select: { id: true, name: true } } },
    }),
    prisma.expense.findMany({
      where: { householdId },
      select: {
        amountMinor: true,
        paidByUserId: true,
        participants: { select: { userId: true, shareMinor: true } },
      },
    }),
    prisma.settlement.findMany({
      where: { householdId },
      select: { fromUserId: true, toUserId: true, amountMinor: true },
    }),
  ]);

  const memberIds = members.map((m) => m.userId);
  const netBalances = computeNetBalances(memberIds, expenses, settlements);
  const nameById = Object.fromEntries(members.map((m) => [m.userId, m.user.name]));

  const simplifiedDebts = simplifyDebts(netBalances).map((debt) => ({
    ...debt,
    fromName: nameById[debt.fromUserId] ?? "Unknown",
    toName: nameById[debt.toUserId] ?? "Unknown",
  }));

  return { netBalances, simplifiedDebts, nameById };
}

export async function getSettlementHistory(userId: string, householdId: string) {
  await requireHouseholdMembership(userId, householdId);

  return prisma.settlement.findMany({
    where: { householdId },
    include: {
      fromUser: { select: { id: true, name: true } },
      toUser: { select: { id: true, name: true } },
    },
    orderBy: { settledAt: "desc" },
    take: 20,
  });
}
