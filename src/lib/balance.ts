export type ExpenseForBalance = {
  amountMinor: number;
  paidByUserId: string;
  participants: { userId: string; shareMinor: number }[];
};

export type SettlementForBalance = {
  fromUserId: string;
  toUserId: string;
  amountMinor: number;
};

/**
 * Derives each member's net balance from the raw ledger — never stored,
 * always recomputed. Positive = the household owes this person money.
 * Negative = this person owes the household money.
 *
 * Invariant (checked in tests): the sum across all members is always
 * exactly zero, because every expense/settlement redistributes money
 * without creating or destroying any.
 */
export function computeNetBalances(
  memberIds: string[],
  expenses: ExpenseForBalance[],
  settlements: SettlementForBalance[],
): Record<string, number> {
  const net: Record<string, number> = {};
  for (const id of memberIds) net[id] = 0;

  for (const expense of expenses) {
    net[expense.paidByUserId] = (net[expense.paidByUserId] ?? 0) + expense.amountMinor;
    for (const participant of expense.participants) {
      net[participant.userId] = (net[participant.userId] ?? 0) - participant.shareMinor;
    }
  }

  for (const settlement of settlements) {
    net[settlement.fromUserId] =
      (net[settlement.fromUserId] ?? 0) + settlement.amountMinor;
    net[settlement.toUserId] = (net[settlement.toUserId] ?? 0) - settlement.amountMinor;
  }

  return net;
}

export type SimplifiedDebt = {
  fromUserId: string;
  toUserId: string;
  amountMinor: number;
};

/**
 * "Settlement optimization" — reduces N net balances into the minimum
 * number of pairwise transactions needed to settle everyone up, via a
 * greedy largest-debtor-to-largest-creditor match. This is what lets a
 * household see 2 transactions instead of a tangle of every historical
 * expense.
 */
export function simplifyDebts(netBalances: Record<string, number>): SimplifiedDebt[] {
  const creditors = Object.entries(netBalances)
    .filter(([, amount]) => amount > 0)
    .map(([userId, amountMinor]) => ({ userId, amountMinor }))
    .sort((a, b) => b.amountMinor - a.amountMinor);

  const debtors = Object.entries(netBalances)
    .filter(([, amount]) => amount < 0)
    .map(([userId, amountMinor]) => ({ userId, amountMinor: -amountMinor }))
    .sort((a, b) => b.amountMinor - a.amountMinor);

  const transactions: SimplifiedDebt[] = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    if (!debtor || !creditor) break; // unreachable given the while condition — satisfies strict indexing

    const amount = Math.min(debtor.amountMinor, creditor.amountMinor);

    if (amount > 0) {
      transactions.push({
        fromUserId: debtor.userId,
        toUserId: creditor.userId,
        amountMinor: amount,
      });
    }

    debtor.amountMinor -= amount;
    creditor.amountMinor -= amount;

    if (debtor.amountMinor === 0) i++;
    if (creditor.amountMinor === 0) j++;
  }

  return transactions;
}
