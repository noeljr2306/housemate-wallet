import { CreateHouseholdForm } from "@/components/shared/create-household-form";

export default function HouseholdOnboardingPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm space-y-6">
        <div className="space-y-1 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">
            Welcome to Housemate Wallet
          </h1>
          <p className="text-sm text-muted-foreground">
            Create a household to get started, or use an invite link from a housemate.
          </p>
        </div>
        <CreateHouseholdForm />
      </div>
    </main>
  );
}
