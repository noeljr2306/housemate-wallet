import { describe, it, expect } from "vitest";
import {
  splitEqual,
  splitCustom,
  splitPercentage,
  splitShares,
  toMinorUnits,
  formatMinorUnits,
  SplitValidationError,
} from "@/lib/money";

function sum(shares: Record<string, number>) {
  return Object.values(shares).reduce((a, b) => a + b, 0);
}

describe("toMinorUnits", () => {
  it("converts whole naira amounts to kobo", () => {
    expect(toMinorUnits("40000")).toBe(4_000_000);
  });

  it("converts amounts with 2 decimal places", () => {
    expect(toMinorUnits("40000.50")).toBe(4_000_050);
  });

  it("pads a single decimal place", () => {
    expect(toMinorUnits("100.5")).toBe(10_050);
  });

  it("rejects more than 2 decimal places", () => {
    expect(() => toMinorUnits("100.123")).toThrow(SplitValidationError);
  });

  it("rejects zero", () => {
    expect(() => toMinorUnits("0")).toThrow(SplitValidationError);
  });

  it("rejects negative amounts", () => {
    expect(() => toMinorUnits("-100")).toThrow(SplitValidationError);
  });

  it("rejects non-numeric input", () => {
    expect(() => toMinorUnits("abc")).toThrow(SplitValidationError);
  });
});

describe("splitEqual", () => {
  it("splits evenly with no remainder", () => {
    const shares = splitEqual(4_000_000, ["a", "b", "c", "d"]);
    expect(shares).toEqual({ a: 1_000_000, b: 1_000_000, c: 1_000_000, d: 1_000_000 });
    expect(sum(shares)).toBe(4_000_000);
  });

  it("matches the spec example: ₦10,000 split three ways", () => {
    const shares = splitEqual(1_000_000, ["a", "b", "c"]);
    expect(shares.a).toBe(333_333);
    expect(shares.b).toBe(333_333);
    expect(shares.c).toBe(333_334);
    expect(sum(shares)).toBe(1_000_000);
  });

  it("gives the whole amount to a single participant", () => {
    expect(splitEqual(500_000, ["a"])).toEqual({ a: 500_000 });
  });

  it("rejects an empty participant list", () => {
    expect(() => splitEqual(1000, [])).toThrow(SplitValidationError);
  });

  it("rejects a zero amount", () => {
    expect(() => splitEqual(0, ["a", "b"])).toThrow(SplitValidationError);
  });

  it("rejects a negative amount", () => {
    expect(() => splitEqual(-1000, ["a", "b"])).toThrow(SplitValidationError);
  });

  it("rejects duplicate participants", () => {
    expect(() => splitEqual(1000, ["a", "a"])).toThrow(SplitValidationError);
  });
});

describe("splitCustom", () => {
  it("accepts amounts that sum exactly to the total", () => {
    const shares = splitCustom(1_000_000, [
      { userId: "a", amountMinor: 400_000 },
      { userId: "b", amountMinor: 600_000 },
    ]);
    expect(shares).toEqual({ a: 400_000, b: 600_000 });
  });

  it("rejects amounts that do not sum to the total", () => {
    expect(() =>
      splitCustom(1_000_000, [
        { userId: "a", amountMinor: 400_000 },
        { userId: "b", amountMinor: 500_000 },
      ]),
    ).toThrow(SplitValidationError);
  });

  it("rejects negative amounts", () => {
    expect(() =>
      splitCustom(1_000_000, [
        { userId: "a", amountMinor: 1_100_000 },
        { userId: "b", amountMinor: -100_000 },
      ]),
    ).toThrow(SplitValidationError);
  });

  it("rejects duplicate participants", () => {
    expect(() =>
      splitCustom(1_000_000, [
        { userId: "a", amountMinor: 500_000 },
        { userId: "a", amountMinor: 500_000 },
      ]),
    ).toThrow(SplitValidationError);
  });
});

describe("splitPercentage", () => {
  it("splits according to percentages that sum to 100", () => {
    const shares = splitPercentage(1_000_000, [
      { userId: "a", percentage: 50 },
      { userId: "b", percentage: 50 },
    ]);
    expect(shares).toEqual({ a: 500_000, b: 500_000 });
    expect(sum(shares)).toBe(1_000_000);
  });

  it("distributes the rounding remainder without losing or gaining a kobo", () => {
    const shares = splitPercentage(10_000, [
      { userId: "a", percentage: 33.33 },
      { userId: "b", percentage: 33.33 },
      { userId: "c", percentage: 33.34 },
    ]);
    expect(sum(shares)).toBe(10_000);
  });

  it("rejects percentages that do not sum to 100", () => {
    expect(() =>
      splitPercentage(1_000_000, [
        { userId: "a", percentage: 40 },
        { userId: "b", percentage: 40 },
      ]),
    ).toThrow(SplitValidationError);
  });

  it("rejects negative percentages", () => {
    expect(() =>
      splitPercentage(1_000_000, [
        { userId: "a", percentage: 120 },
        { userId: "b", percentage: -20 },
      ]),
    ).toThrow(SplitValidationError);
  });
});

describe("splitShares", () => {
  it("splits proportionally to shares", () => {
    const shares = splitShares(1_000_000, [
      { userId: "a", shares: 1 },
      { userId: "b", shares: 3 },
    ]);
    expect(shares.a).toBe(250_000);
    expect(shares.b).toBe(750_000);
    expect(sum(shares)).toBe(1_000_000);
  });

  it("distributes the rounding remainder correctly for uneven divisions", () => {
    const shares = splitShares(1_000_000, [
      { userId: "a", shares: 1 },
      { userId: "b", shares: 1 },
      { userId: "c", shares: 1 },
    ]);
    expect(sum(shares)).toBe(1_000_000);
  });

  it("rejects negative shares", () => {
    expect(() =>
      splitShares(1_000_000, [
        { userId: "a", shares: -1 },
        { userId: "b", shares: 5 },
      ]),
    ).toThrow(SplitValidationError);
  });

  it("rejects duplicate participants", () => {
    expect(() =>
      splitShares(1_000_000, [
        { userId: "a", shares: 1 },
        { userId: "a", shares: 1 },
      ]),
    ).toThrow(SplitValidationError);
  });

  it("rejects all-zero shares", () => {
    expect(() =>
      splitShares(1_000_000, [
        { userId: "a", shares: 0 },
        { userId: "b", shares: 0 },
      ]),
    ).toThrow(SplitValidationError);
  });
});

describe("formatMinorUnits", () => {
  it("formats kobo as naira with two decimal places", () => {
    expect(formatMinorUnits(4_000_000, "NGN")).toBe("₦40,000.00");
  });

  it("formats a non-round amount correctly", () => {
    expect(formatMinorUnits(333_333, "NGN")).toBe("₦3,333.33");
  });
});
