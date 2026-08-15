import { describe, it, expect } from "vitest";
import { computeNetBalances, simplifyDebts } from "@/lib/balance";

describe("computeNetBalances", () => {
  it("nets to zero across all members for a single expense", () => {
    const net = computeNetBalances(
      ["a", "b", "c", "d"],
      [
        {
          amountMinor: 4_000_000,
          paidByUserId: "a",
          participants: [
            { userId: "a", shareMinor: 1_000_000 },
            { userId: "b", shareMinor: 1_000_000 },
            { userId: "c", shareMinor: 1_000_000 },
            { userId: "d", shareMinor: 1_000_000 },
          ],
        },
      ],
      [],
    );

    expect(net.a).toBe(3_000_000);
    expect(net.b).toBe(-1_000_000);
    expect(net.c).toBe(-1_000_000);
    expect(net.d).toBe(-1_000_000);
    expect(Object.values(net).reduce((sum, v) => sum + v, 0)).toBe(0);
  });

  it("reflects settlements: sender's net increases, receiver's decreases", () => {
    const net = computeNetBalances(
      ["a", "b"],
      [],
      [{ fromUserId: "a", toUserId: "b", amountMinor: 500_000 }],
    );
    expect(net.a).toBe(500_000);
    expect(net.b).toBe(-500_000);
  });

  it("returns zero for members with no activity", () => {
    const net = computeNetBalances(["a", "b"], [], []);
    expect(net.a).toBe(0);
    expect(net.b).toBe(0);
  });

  it("nets a settlement against an earlier expense debt to exactly zero", () => {
    const net = computeNetBalances(
      ["a", "b"],
      [
        {
          amountMinor: 1_000_000,
          paidByUserId: "a",
          participants: [
            { userId: "a", shareMinor: 500_000 },
            { userId: "b", shareMinor: 500_000 },
          ],
        },
      ],
      [{ fromUserId: "b", toUserId: "a", amountMinor: 500_000 }],
    );
    expect(net.a).toBe(0);
    expect(net.b).toBe(0);
  });
});

describe("simplifyDebts", () => {
  it("routes every debtor to the single creditor when there's only one", () => {
    const debts = simplifyDebts({
      a: 3_000_000,
      b: -1_000_000,
      c: -1_000_000,
      d: -1_000_000,
    });
    expect(debts.length).toBe(3);
    expect(debts.reduce((sum, d) => sum + d.amountMinor, 0)).toBe(3_000_000);
    for (const debt of debts) expect(debt.toUserId).toBe("a");
  });

  it("produces no transactions when everyone is already settled", () => {
    expect(simplifyDebts({ a: 0, b: 0 })).toEqual([]);
  });

  it("minimizes transactions rather than mirroring every historical expense", () => {
    const debts = simplifyDebts({ a: 200_000, b: -100_000, c: -100_000 });
    expect(debts.length).toBe(2);
  });

  it("conserves the total amount owed for uneven, multi-party balances", () => {
    const net = { a: 150_000, b: 50_000, c: -100_000, d: -100_000 };
    const debts = simplifyDebts(net);
    expect(debts.reduce((sum, d) => sum + d.amountMinor, 0)).toBe(200_000);
  });
});
