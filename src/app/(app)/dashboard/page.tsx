import { redirect } from "next/navigation";
import { auth } from "@/server/auth";
import { getUserHouseholds, getHouseholdWithMembers } from "@/server/services/household";
import { getHouseholdBalances, getSettlementHistory } from "@/server/services/balance";
import { BalanceSummary } from "@/components/shared/balance-summary";
import { DebtList } from "@/components/shared/debt-list";
import { SettlementHistory } from "@/components/shared/settlement-history";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const households = await getUserHouseholds(session.user.id);
  const [firstHousehold] = households;
  if (!firstHousehold) redirect("/household/onboarding");

  const household = await getHouseholdWithMembers(session.user.id, firstHousehold.id);
  const { netBalances, simplifiedDebts } = await getHouseholdBalances(
    session.user.id,
    household.id,
  );
  const settlements = await getSettlementHistory(session.user.id, household.id);

  const currentUserId = session.user.id;
  const youOweMinor = simplifiedDebts
    .filter((d) => d.fromUserId === currentUserId)
    .reduce((sum, d) => sum + d.amountMinor, 0);
  const youAreOwedMinor = simplifiedDebts
    .filter((d) => d.toUserId === currentUserId)
    .reduce((sum, d) => sum + d.amountMinor, 0);
  const netMinor = netBalances[currentUserId] ?? 0;

  const firstName = session.user.name?.split(" ")[0] ?? "there";

  return (
    <main className="container max-w-2xl space-y-8 py-12">
      <div>
        <h1 className="text-xl font-semibold">Good to see you, {firstName}</h1>
        <p className="text-sm text-muted-foreground">{household.name}</p>
      </div>

      <BalanceSummary
        youOweMinor={youOweMinor}
        youAreOwedMinor={youAreOwedMinor}
        netMinor={netMinor}
        currency={household.currency}
      />

      <section>
        <h2 className="mb-3 text-sm font-medium">Who owes what</h2>
        <DebtList
          debts={simplifiedDebts}
          currentUserId={currentUserId}
          householdId={household.id}
          currency={household.currency}
        />
      </section>

      <section>
        <h2 className="mb-3 text-sm font-medium">Recent settlements</h2>
        <SettlementHistory
          settlements={settlements}
          currency={household.currency}
          currentUserId={currentUserId}
        />
      </section>
    </main>
  );
}
