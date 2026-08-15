import { signOutAction } from "@/server/actions/auth";

export function SignOutButton() {
  return (
    <form action={signOutAction}>
      <button
        type="submit"
        className="rounded-md border border-border px-3 py-1.5 text-sm font-medium"
      >
        Log out
      </button>
    </form>
  );
}
