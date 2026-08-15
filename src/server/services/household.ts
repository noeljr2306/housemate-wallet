import "server-only";
import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";
import { requireHouseholdMembership, requireRole } from "./household-auth";
import type { CreateHouseholdInput } from "@/lib/validation/household";

const INVITE_EXPIRY_DAYS = 7;

export async function createHousehold(userId: string, input: CreateHouseholdInput) {
  return prisma.household.create({
    data: {
      name: input.name,
      type: input.type,
      currency: input.currency,
      members: {
        create: { userId, role: "OWNER" },
      },
    },
  });
}

export async function getUserHouseholds(userId: string) {
  return prisma.household.findMany({
    where: { members: { some: { userId } } },
    orderBy: { createdAt: "asc" },
  });
}

export async function getHouseholdWithMembers(userId: string, householdId: string) {
  await requireHouseholdMembership(userId, householdId);

  return prisma.household.findUniqueOrThrow({
    where: { id: householdId },
    include: {
      members: {
        include: {
          user: { select: { id: true, name: true, email: true, avatarUrl: true } },
        },
        orderBy: { joinedAt: "asc" },
      },
    },
  });
}

export async function createInviteLink(userId: string, householdId: string) {
  const membership = await requireHouseholdMembership(userId, householdId);
  requireRole(membership.role, ["OWNER", "ADMIN"]);

  const token = randomBytes(24).toString("base64url");
  const expiresAt = new Date(Date.now() + INVITE_EXPIRY_DAYS * 24 * 60 * 60 * 1000);

  return prisma.householdInvite.create({
    data: { householdId, token, createdByUserId: userId, expiresAt },
  });
}

export class InvalidInviteError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidInviteError";
  }
}

export async function redeemInvite(userId: string, token: string) {
  const invite = await prisma.householdInvite.findUnique({
    where: { token },
    include: { household: true },
  });

  if (!invite) throw new InvalidInviteError("This invite link is invalid.");
  if (invite.usedByUserId) {
    throw new InvalidInviteError("This invite link has already been used.");
  }
  if (invite.expiresAt < new Date()) {
    throw new InvalidInviteError("This invite link has expired.");
  }

  const existingMembership = await prisma.householdMember.findUnique({
    where: { userId_householdId: { userId, householdId: invite.householdId } },
  });
  if (existingMembership) {
    return invite.household; // already a member — treat as success, no error
  }

  await prisma.$transaction([
    prisma.householdMember.create({
      data: { userId, householdId: invite.householdId, role: "MEMBER" },
    }),
    prisma.householdInvite.update({
      where: { id: invite.id },
      data: { usedByUserId: userId },
    }),
  ]);

  return invite.household;
}
