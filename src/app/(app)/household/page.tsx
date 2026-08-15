import { redirect } from "next/navigation";
import { auth } from "@/server/auth";
import { getUserHouseholds, getHouseholdWithMembers } from "@/server/services/household";
import { MemberList } from "@/components/shared/member-list";
import { InviteLinkCard } from "@/components/shared/invite-link-card";

export default async function HouseholdPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const households = await getUserHouseholds(session.user.id);
  const [firstHousehold] = households;
  if (!firstHousehold) redirect("/household/onboarding");

  const household = await getHouseholdWithMembers(session.user.id, firstHousehold.id);

  return (
    <main className="container max-w-2xl space-y-8 py-12">
      <div>
        <h1 className="text-xl font-semibold">{household.name}</h1>
        {household.type && (
          <p className="text-sm text-muted-foreground">{household.type}</p>
        )}
      </div>

      <section>
        <h2 className="mb-2 text-sm font-medium">Members ({household.members.length})</h2>
        <MemberList members={household.members} />
      </section>

      <InviteLinkCard householdId={household.id} />
    </main>
  );
}
