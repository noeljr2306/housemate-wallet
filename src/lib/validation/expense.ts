import { z } from "zod";

const amountString = z
  .string()
  .trim()
  .regex(/^\d+(\.\d{1,2})?$/, "Enter a valid amount");

// Used for per-participant custom amounts, where an empty string means
// "this person isn't part of the split" — distinct from the main amount
// field, which must always be filled.
const optionalAmountString = z
  .string()
  .trim()
  .refine((v) => v === "" || /^\d+(\.\d{1,2})?$/.test(v), "Enter a valid amount");

export const expenseInputSchema = z
  .object({
    title: z.string().trim().min(2, "Give this expense a title").max(80),
    amount: amountString,
    currency: z.string().length(3),
    category: z.string().trim().min(1, "Choose a category"),
    paidByUserId: z.string().min(1, "Choose who paid"),
    date: z.string().min(1, "Choose a date"),
    notes: z.string().trim().max(280).optional(),
    splitMethod: z.enum(["EQUAL", "CUSTOM", "PERCENTAGE", "SHARES"]),
    participantIds: z.array(z.string()).default([]),
    customAmounts: z
      .array(z.object({ userId: z.string(), amount: optionalAmountString }))
      .optional(),
    percentages: z
      .array(z.object({ userId: z.string(), percentage: z.number().min(0) }))
      .optional(),
    shares: z
      .array(z.object({ userId: z.string(), shares: z.number().int().min(0) }))
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.splitMethod === "EQUAL" && data.participantIds.length === 0) {
      ctx.addIssue({
        code: "custom",
        message: "Select at least one participant.",
        path: ["participantIds"],
      });
    }
    if (
      data.splitMethod === "CUSTOM" &&
      !(data.customAmounts ?? []).some((c) => c.amount.trim() !== "")
    ) {
      ctx.addIssue({
        code: "custom",
        message: "Enter an amount for at least one participant.",
        path: ["customAmounts"],
      });
    }
    if (
      data.splitMethod === "PERCENTAGE" &&
      !(data.percentages ?? []).some((p) => p.percentage > 0)
    ) {
      ctx.addIssue({
        code: "custom",
        message: "Enter a percentage for at least one participant.",
        path: ["percentages"],
      });
    }
    if (data.splitMethod === "SHARES" && !(data.shares ?? []).some((s) => s.shares > 0)) {
      ctx.addIssue({
        code: "custom",
        message: "Enter shares for at least one participant.",
        path: ["shares"],
      });
    }
  });

export type ExpenseFormValues = z.infer<typeof expenseInputSchema>;

// Shape the service layer consumes — after currency conversion, before persistence.
export type ExpenseInput = {
  title: string;
  amountMinor: number;
  currency: string;
  category: string;
  paidByUserId: string;
  splitMethod: "EQUAL" | "CUSTOM" | "PERCENTAGE" | "SHARES";
  date: Date;
  notes?: string;
  participantIds: string[];
  customAmounts?: { userId: string; amountMinor: number }[];
  percentages?: { userId: string; percentage: number }[];
  shares?: { userId: string; shares: number }[];
};
