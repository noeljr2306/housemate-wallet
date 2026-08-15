import { EmptyState } from "./empty-state";
import { ExpenseCard } from "./expense-card";

type ExpenseListItem = {
  id: string;
  title: string;
  amountMinor: number;
  currency: string;
  category: string;
  date: Date;
  paidByUserId: string;
  paidBy: { id: string; name: string };
  createdByUserId: string;
  participants: { userId: string; shareMinor: number }[];
};

export function ExpenseList({
  expenses,
  currentUserId,
  currentUserRole,
}: {
  expenses: ExpenseListItem[];
  currentUserId: string;
  currentUserRole: string;
}) {
  if (expenses.length === 0) {
    return (
      <EmptyState
        title="No expenses yet"
        description="Your household hasn't recorded any expenses."
      />
    );
  }

  return (
    <div>
      {expenses.map((expense) => {
        const myShare = expense.participants.find((p) => p.userId === currentUserId);
        const canDelete =
          currentUserId === expense.createdByUserId ||
          currentUserId === expense.paidByUserId ||
          currentUserRole === "OWNER";

        return (
          <ExpenseCard
            key={expense.id}
            id={expense.id}
            title={expense.title}
            amountMinor={expense.amountMinor}
            currency={expense.currency}
            category={expense.category}
            date={expense.date}
            paidByName={expense.paidBy.name}
            isPaidByCurrentUser={expense.paidByUserId === currentUserId}
            currentUserShareMinor={myShare ? myShare.shareMinor : null}
            canDelete={canDelete}
          />
        );
      })}
    </div>
  );
}
