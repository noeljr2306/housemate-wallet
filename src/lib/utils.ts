import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// Standard shadcn/ui helper: merges conditional class names (clsx) and
// resolves conflicting Tailwind classes (tailwind-merge), e.g.
// cn("px-2", isActive && "px-4") correctly ends up as "px-4".
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
