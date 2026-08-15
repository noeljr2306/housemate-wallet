"use client";

import { useActionState } from "react";
import { joinHouseholdAction, type ActionResult } from "@/server/actions/household";

export function JoinHouseholdForm({ token }: { token: string }) {
  const [state, formAction, pending] = useActionState<ActionResult | undefined, FormData>(
    joinHouseholdAction,
    undefined,
  );

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="token" value={token} />

      {state && "error" in state && (
        <p role="alert" className="text-sm text-error">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
      >
        {pending ? "Joining…" : "Join household"}
      </button>
    </form>
  );
}
