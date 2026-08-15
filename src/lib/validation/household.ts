import { z } from "zod";

export const createHouseholdSchema = z.object({
  name: z.string().trim().min(2, "Give your household a name").max(60),
  type: z.string().trim().max(40).optional(),
  currency: z.string().trim().length(3).default("NGN"),
});

export type CreateHouseholdInput = z.infer<typeof createHouseholdSchema>;
