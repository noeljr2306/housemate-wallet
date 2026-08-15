import Link from "next/link";
import { SignOutButton } from "@/components/shared/sign-out-button";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-border">
        <div className="container flex max-w-2xl items-center justify-between py-3">
          <nav className="flex gap-4 text-sm font-medium">
            <Link href="/dashboard" className="hover:text-primary">
              Dashboard
            </Link>
            <Link href="/household" className="hover:text-primary">
              Household
            </Link>
            <Link href="/expenses" className="hover:text-primary">
              Expenses
            </Link>
          </nav>
          <SignOutButton />
        </div>
      </header>
      {children}
    </div>
  );
}
