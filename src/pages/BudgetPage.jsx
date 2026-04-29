// rrd imports
import { useLoaderData } from "react-router-dom";

// library
import { toast } from "react-toastify";

// components
import AddExpenseForm from "../components/AddExpenseForm";
import BudgetItem from "../components/BudgetItem";
import Table from "../components/Table";

// helpers
import {
  createExpense,
  createRecurringExpense,
  deleteItem,
  getAllMatchingItems,
  generateMonthlyExpensesForBudget,
  getCurrentMonth,
  isGeneratedThisMonth,
  generateMonthlyExpense,
} from "../helpers";

// loader
export async function budgetLoader({ params }) {
  const budget = await getAllMatchingItems({
    category: "budgets",
    key: "id",
    value: params.id,
  })[0];

  if (!budget) {
    throw new Error("The budget you're trying to find doesn't exist");
  }

  generateMonthlyExpensesForBudget(params.id);

  const expenses = await getAllMatchingItems({
    category: "expenses",
    key: "budgetId",
    value: params.id,
  });

  return { budget, expenses };
}

// action
export async function budgetAction({ request }) {
  const data = await request.formData();
  const { _action, ...values } = Object.fromEntries(data);

  if (_action === "createExpense") {
    try {
      const isRecurring = values.isRecurring === "on";
      const budgetId = values.newExpenseBudget;

      if (isRecurring) {
        const recurringExpense = {
          name: values.newExpense,
          amount: values.newExpenseAmount,
          budgetId: budgetId,
        };
        createRecurringExpense(recurringExpense);

        const currentMonth = getCurrentMonth();
        const recurringExpenses = getAllMatchingItems({
          category: "recurringExpenses",
          key: "budgetId",
          value: budgetId,
        });
        const newRecurringExpense = recurringExpenses.find(
          (re) => re.name === values.newExpense && re.amount === +values.newExpenseAmount
        );

        if (newRecurringExpense && !isGeneratedThisMonth(newRecurringExpense.id, currentMonth)) {
          generateMonthlyExpense(newRecurringExpense, currentMonth);
        }

        return toast.dark(`Recurring expense ${values.newExpense} created!`);
      } else {
        createExpense({
          name: values.newExpense,
          amount: values.newExpenseAmount,
          budgetId: budgetId,
        });
        return toast.dark(`Expense ${values.newExpense} created!`);
      }
    } catch (e) {
      throw new Error("There was a problem creating your expense.");
    }
  }

  if (_action === "deleteExpense") {
    try {
      deleteItem({
        key: "expenses",
        id: values.expenseId,
      });
      return toast.success("Expense deleted!");
    } catch (e) {
      throw new Error("There was a problem deleting your expense.");
    }
  }
}

const BudgetPage = () => {
  const { budget, expenses } = useLoaderData();

  return (
    <div
      className="grid-lg"
      style={{
        "--accent": budget.color,
      }}
    >
      <h1 className="h2">
        <span className="accent">{budget.name}</span> Overview
      </h1>
      <div className="flex-lg">
        <BudgetItem budget={budget} showDelete={true} />
        <AddExpenseForm budgets={[budget]} />
      </div>
      {expenses && expenses.length > 0 && (
        <div className="grid-md">
          <h2>
            <span className="accent">{budget.name}</span> Expenses
          </h2>
          <Table expenses={expenses} showBudget={false} />
        </div>
      )}
    </div>
  );
};
export default BudgetPage;