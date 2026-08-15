import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/server/auth";
import { getUserHouseholds, getHouseholdWithMembers } from "@/server/services/household";
import { listExpenses } from "@/server/services/expense";
import { ExpenseList } from "@/components/shared/expense-list";

export default async function ExpensesPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const households = await getUserHouseholds(session.user.id);
  const [firstHousehold] = households;
  if (!firstHousehold) redirect("/household/onboarding");

  const household = await getHouseholdWithMembers(session.user.id, firstHousehold.id);
  const expenses = await listExpenses(session.user.id, household.id);
  const currentMembership = household.members.find((m) => m.user.id === session.user.id);

  return (
    <main className="container max-w-2xl space-y-6 py-12">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Expenses</h1>
        <Link
          href="/expenses/new"
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          + Add expense
        </Link>
      </div>

      <ExpenseList
        expenses={expenses}
        currentUserId={session.user.id}
        currentUserRole={currentMembership?.role ?? "MEMBER"}
      />
    </main>
  );
}
