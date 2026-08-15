import "server-only";
import { prisma } from "@/lib/prisma";
import type { HouseholdRole } from "@prisma/client";

export class NotAHouseholdMemberError extends Error {
  constructor() {
    super("You don't have access to this household.");
    this.name = "NotAHouseholdMemberError";
  }
}

/**
 * Verifies the given user is a member of the given household and returns
 * their membership (including role). Throws if they're not a member.
 *
 * EVERY service function that reads or writes household-scoped data
 * (expenses, settlements, invites, member management) must call this
 * first with the caller's real session userId — never trust a
 * client-supplied householdId without this check.
 */
export async function requireHouseholdMembership(userId: string, householdId: string) {
  const membership = await prisma.householdMember.findUnique({
    where: { userId_householdId: { userId, householdId } },
  });

  if (!membership) {
    throw new NotAHouseholdMemberError();
  }

  return membership;
}

export function requireRole(role: HouseholdRole, allowed: HouseholdRole[]) {
  if (!allowed.includes(role)) {
    throw new NotAHouseholdMemberError();
  }
}
