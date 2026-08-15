"use client";

import { useState } from "react";
import { createInviteLinkAction } from "@/server/actions/household";

export function InviteLinkCard({ householdId }: { householdId: string }) {
  const [link, setLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [pending, setPending] = useState(false);

  async function generateLink() {
    setPending(true);
    try {
      const token = await createInviteLinkAction(householdId);
      setLink(`${window.location.origin}/join/${token}`);
      setCopied(false);
    } finally {
      setPending(false);
    }
  }

  async function copyLink() {
    if (!link) return;
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="rounded-lg border border-border p-4">
      <p className="text-sm font-medium">Invite housemates</p>
      <p className="mt-1 text-sm text-muted-foreground">
        Share a link — it works once someone signs up or logs in with it.
      </p>

      {link ? (
        <div className="mt-3 flex gap-2">
          <input
            readOnly
            value={link}
            className="flex-1 truncate rounded-md border border-border bg-muted px-3 py-2 text-sm"
          />
          <button
            onClick={copyLink}
            className="shrink-0 rounded-md border border-border px-3 py-2 text-sm font-medium"
          >
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      ) : (
        <button
          onClick={generateLink}
          disabled={pending}
          className="mt-3 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
        >
          {pending ? "Generating…" : "Generate invite link"}
        </button>
      )}
    </div>
  );
}
