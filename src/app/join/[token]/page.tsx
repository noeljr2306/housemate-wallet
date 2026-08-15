import { redirect } from "next/navigation";
import { auth } from "@/server/auth";
import { JoinHouseholdForm } from "@/components/shared/join-household-form";

export default async function JoinPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const session = await auth();

  if (!session?.user) {
    redirect(`/login?callbackUrl=/join/${token}`);
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm space-y-6 text-center">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">You&apos;re invited</h1>
          <p className="text-sm text-muted-foreground">
            Join this household on Housemate Wallet.
          </p>
        </div>
        <JoinHouseholdForm token={token} />
      </div>
    </main>
  );
}
