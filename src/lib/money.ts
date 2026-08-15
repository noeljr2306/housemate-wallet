export class SplitValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SplitValidationError";
  }
}

function assertPositiveInteger(n: number, label: string) {
  if (!Number.isInteger(n) || n <= 0) {
    throw new SplitValidationError(`${label} must be a positive whole number.`);
  }
}

function assertNoDuplicates(userIds: string[]) {
  const seen = new Set<string>();
  for (const id of userIds) {
    if (seen.has(id)) {
      throw new SplitValidationError("Each participant can only appear once.");
    }
    seen.add(id);
  }
}

/**
 * Converts a decimal amount string (e.g. "40000" or "40000.50") into
 * integer minor units (kobo). Never uses parseFloat — string-splits the
 * decimal so there's no floating-point rounding anywhere in the path.
 */
export function toMinorUnits(amount: string): number {
  const trimmed = amount.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
    throw new SplitValidationError("Enter a valid amount (up to 2 decimal places).");
  }
  const [wholePart, fractionPart = ""] = trimmed.split(".");
  const fraction = fractionPart.padEnd(2, "0");
  const minorUnits = Number(wholePart) * 100 + Number(fraction);
  if (minorUnits <= 0) {
    throw new SplitValidationError("Amount must be greater than zero.");
  }
  return minorUnits;
}

export function formatMinorUnits(amountMinor: number, currency = "NGN"): string {
  const symbol =
    currency === "NGN"
      ? "₦"
      : currency === "USD"
        ? "$"
        : currency === "GBP"
          ? "£"
          : `${currency} `;
  const naira = amountMinor / 100;
  return `${symbol}${naira.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Equal split. Remainder minor units (always < participant count) go to
 * the trailing participants in the given order — e.g. ₦10,000 split three
 * ways is 3333.33 / 3333.33 / 3333.34, matching the product spec exactly.
 */
export function splitEqual(
  amountMinor: number,
  participantIds: string[],
): Record<string, number> {
  assertPositiveInteger(amountMinor, "Amount");
  if (participantIds.length === 0) {
    throw new SplitValidationError("Select at least one participant.");
  }
  assertNoDuplicates(participantIds);

  const n = participantIds.length;
  const base = Math.floor(amountMinor / n);
  const remainder = amountMinor - base * n;

  const shares: Record<string, number> = {};
  participantIds.forEach((id, index) => {
    const extra = index >= n - remainder ? 1 : 0;
    shares[id] = base + extra;
  });
  return shares;
}

/** Custom amounts — must sum exactly to the total, or this throws. */
export function splitCustom(
  amountMinor: number,
  entries: { userId: string; amountMinor: number }[],
): Record<string, number> {
  assertPositiveInteger(amountMinor, "Amount");
  if (entries.length === 0) {
    throw new SplitValidationError("Enter an amount for at least one participant.");
  }
  assertNoDuplicates(entries.map((e) => e.userId));

  const shares: Record<string, number> = {};
  let sum = 0;
  for (const entry of entries) {
    if (!Number.isInteger(entry.amountMinor) || entry.amountMinor < 0) {
      throw new SplitValidationError(
        "Each amount must be zero or a positive whole number.",
      );
    }
    shares[entry.userId] = entry.amountMinor;
    sum += entry.amountMinor;
  }

  if (sum !== amountMinor) {
    throw new SplitValidationError(
      `Custom amounts (${formatMinorUnits(sum)}) must add up to the expense total (${formatMinorUnits(amountMinor)}).`,
    );
  }
  return shares;
}

/**
 * Generic integer-weighted split using the largest-remainder method — the
 * standard technique for fair apportionment without floating point.
 * Weights must be non-negative integers (percentages are converted to
 * basis points before reaching this function).
 */
function splitByWeights(
  amountMinor: number,
  entries: { userId: string; weight: number }[],
): Record<string, number> {
  assertPositiveInteger(amountMinor, "Amount");
  if (entries.length === 0) {
    throw new SplitValidationError("Select at least one participant.");
  }
  assertNoDuplicates(entries.map((e) => e.userId));

  const totalWeight = entries.reduce((sum, e) => sum + e.weight, 0);
  if (totalWeight <= 0) {
    throw new SplitValidationError("Split weights must add up to more than zero.");
  }

  const shares: Record<string, number> = {};
  const remainders: { userId: string; remainder: number }[] = [];
  let allocated = 0;

  for (const entry of entries) {
    if (!Number.isInteger(entry.weight) || entry.weight < 0) {
      throw new SplitValidationError(
        "Split weights must be zero or positive whole numbers.",
      );
    }
    const numerator = amountMinor * entry.weight;
    const base = Math.floor(numerator / totalWeight);
    shares[entry.userId] = base;
    allocated += base;
    remainders.push({ userId: entry.userId, remainder: numerator % totalWeight });
  }

  // Leftover minor units are always < entries.length — give them to
  // whoever's exact share was rounded down the most.
  const leftover = amountMinor - allocated;
  remainders.sort((a, b) => b.remainder - a.remainder);
  for (let i = 0; i < leftover; i++) {
    const entry = remainders[i];
    if (!entry) break; // unreachable — leftover is always < remainders.length
    shares[entry.userId] = (shares[entry.userId] ?? 0) + 1;
  }

  return shares;
}

export function splitPercentage(
  amountMinor: number,
  entries: { userId: string; percentage: number }[],
): Record<string, number> {
  if (entries.length === 0) {
    throw new SplitValidationError("Enter a percentage for at least one participant.");
  }

  const basisPoints = entries.map((e) => {
    if (e.percentage < 0)
      throw new SplitValidationError("Percentages cannot be negative.");
    return { userId: e.userId, weight: Math.round(e.percentage * 100) };
  });

  const totalBp = basisPoints.reduce((sum, e) => sum + e.weight, 0);
  if (Math.abs(totalBp - 10000) > 1) {
    throw new SplitValidationError(
      `Percentages must add up to 100% (currently ${(totalBp / 100).toFixed(2)}%).`,
    );
  }

  return splitByWeights(amountMinor, basisPoints);
}

export function splitShares(
  amountMinor: number,
  entries: { userId: string; shares: number }[],
): Record<string, number> {
  if (entries.length === 0) {
    throw new SplitValidationError("Enter shares for at least one participant.");
  }
  for (const e of entries) {
    if (!Number.isInteger(e.shares) || e.shares < 0) {
      throw new SplitValidationError("Shares must be zero or positive whole numbers.");
    }
  }
  return splitByWeights(
    amountMinor,
    entries.map((e) => ({ userId: e.userId, weight: e.shares })),
  );
}
