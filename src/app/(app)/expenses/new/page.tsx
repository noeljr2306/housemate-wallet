import { redirect } from "next/navigation";
import { auth } from "@/server/auth";
import { getUserHouseholds, getHouseholdWithMembers } from "@/server/services/household";
import { ExpenseForm } from "@/components/shared/expense-form";

export default async function NewExpensePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const households = await getUserHouseholds(session.user.id);
  const [firstHousehold] = households;
  if (!firstHousehold) redirect("/household/onboarding");

  const household = await getHouseholdWithMembers(session.user.id, firstHousehold.id);
  const members = household.members.map((m) => ({ id: m.user.id, name: m.user.name }));

  return (
    <main className="container max-w-lg space-y-6 py-12">
      <h1 className="text-xl font-semibold">Add expense</h1>
      <ExpenseForm
        householdId={household.id}
        currency={household.currency}
        members={members}
        currentUserId={session.user.id}
      />
    </main>
  );
}
