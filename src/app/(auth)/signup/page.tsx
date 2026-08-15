import { SignUpForm } from "@/components/shared/signup-form";

export default function SignUpPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm space-y-6">
        <div className="space-y-1 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">Create your account</h1>
          <p className="text-sm text-muted-foreground">
            Start managing your household&apos;s money in one place.
          </p>
        </div>
        <SignUpForm />
      </div>
    </main>
  );
}
