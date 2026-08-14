export default function Home() {
  return (
    <main className="container flex min-h-screen flex-col items-center justify-center gap-8 py-12 text-center">
      <div className="space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Housemate Wallet
        </h1>
        <p className="text-muted-foreground mx-auto max-w-md text-balance">
          Project foundation is running. Auth, households, and expenses arrive
          in the next phases.
        </p>
      </div>

      {/* Quick visual check that the design tokens and Tailwind are wired up
          correctly before we build real UI on top of them. */}
      <div className="grid w-full max-w-md grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="border-border bg-card rounded-lg border p-4 text-left">
          <p className="text-muted-foreground text-xs">You owe</p>
          <p className="tabular-money text-error mt-1 text-xl font-semibold">
            ₦8,500
          </p>
        </div>
        <div className="border-border bg-card rounded-lg border p-4 text-left">
          <p className="text-muted-foreground text-xs">You&apos;re owed</p>
          <p className="tabular-money text-success mt-1 text-xl font-semibold">
            ₦21,000
          </p>
        </div>
        <div className="border-border bg-card rounded-lg border p-4 text-left">
          <p className="text-muted-foreground text-xs">Net balance</p>
          <p className="tabular-money mt-1 text-xl font-semibold">+₦12,500</p>
        </div>
      </div>
    </main>
  );
}
