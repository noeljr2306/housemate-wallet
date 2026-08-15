"use client";

import { useActionState } from "react";
import { createHouseholdAction, type ActionResult } from "@/server/actions/household";

export function CreateHouseholdForm() {
  const [state, formAction, pending] = useActionState<ActionResult | undefined, FormData>(
    createHouseholdAction,
    undefined,
  );

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="name" className="text-sm font-medium">
          Household name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          placeholder="12B Gwarinpa Apartment"
          className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="type" className="text-sm font-medium">
          Type <span className="font-normal text-muted-foreground">(optional)</span>
        </label>
        <input
          id="type"
          name="type"
          type="text"
          placeholder="Apartment, hostel, flatshare…"
          className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="currency" className="text-sm font-medium">
          Currency
        </label>
        <select
          id="currency"
          name="currency"
          defaultValue="NGN"
          className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="NGN">Nigerian Naira (₦)</option>
          <option value="USD">US Dollar ($)</option>
          <option value="GBP">British Pound (£)</option>
        </select>
      </div>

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
        {pending ? "Creating…" : "Create household"}
      </button>
    </form>
  );
}
