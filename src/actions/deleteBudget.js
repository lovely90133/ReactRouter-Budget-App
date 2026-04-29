// rrd import
import { redirect } from "react-router-dom";

// library
import { toast } from "react-toastify";

// helpers
import { deleteItem, getAllMatchingItems, deleteRecurringExpense } from "../helpers";

export function deleteBudget({ params }) {
  try {
    deleteItem({
      key: "budgets",
      id: params.id,
    });

    const associatedExpenses = getAllMatchingItems({
      category: "expenses",
      key: "budgetId",
      value: params.id,
    });

    associatedExpenses.forEach((expense) => {
      deleteItem({
        key: "expenses",
        id: expense.id,
      });
    });

    const associatedRecurringExpenses = getAllMatchingItems({
      category: "recurringExpenses",
      key: "budgetId",
      value: params.id,
    });

    associatedRecurringExpenses.forEach((recurringExpense) => {
      deleteRecurringExpense(recurringExpense.id);
    });

    toast.dark("Budget deleted successfully!");
  } catch (e) {
    throw new Error("There was a problem deleting your budget.");
  }
  return redirect("/");
}