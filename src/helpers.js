export const waait = () =>
  new Promise((res) => setTimeout(res, Math.random() * 800));

// colors
const generateRandomColor = () => {
  const existingBudgetLength = fetchData("budgets")?.length ?? 0;
  return `${existingBudgetLength * 34} 65% 50%`;
};

// Local storage
export const fetchData = (key) => {
  return JSON.parse(localStorage.getItem(key));
};

// Get all items from local storage
export const getAllMatchingItems = ({ category, key, value }) => {
  const data = fetchData(category) ?? [];
  return data.filter((item) => item[key] === value);
};

// delete item from local storage
export const deleteItem = ({ key, id }) => {
  const existingData = fetchData(key);
  if (id) {
    const newData = existingData.filter((item) => item.id !== id);
    return localStorage.setItem(key, JSON.stringify(newData));
  }
  return localStorage.removeItem(key);
};

// create budget
export const createBudget = ({ name, amount }) => {
  const newItem = {
    id: crypto.randomUUID(),
    name: name,
    createdAt: Date.now(),
    amount: +amount,
    color: generateRandomColor(),
  };
  const existingBudgets = fetchData("budgets") ?? [];
  return localStorage.setItem(
    "budgets",
    JSON.stringify([...existingBudgets, newItem])
  );
};

// create expense
export const createExpense = ({ name, amount, budgetId }) => {
  const newItem = {
    id: crypto.randomUUID(),
    name: name,
    createdAt: Date.now(),
    amount: +amount,
    budgetId: budgetId,
  };
  const existingExpenses = fetchData("expenses") ?? [];
  return localStorage.setItem(
    "expenses",
    JSON.stringify([...existingExpenses, newItem])
  );
};

// total spent by budget
export const calculateSpentByBudget = (budgetId) => {
  const expenses = fetchData("expenses") ?? [];
  const budgetSpent = expenses.reduce((acc, expense) => {
    // check if expense.id === budgetId I passed in
    if (expense.budgetId !== budgetId) return acc;

    // add the current amount to my total
    return (acc += expense.amount);
  }, 0);
  return budgetSpent;
};

// FORMATTING
export const formatDateToLocaleString = (epoch) =>
  new Date(epoch).toLocaleDateString();

// Formating percentages
export const formatPercentage = (amt) => {
  return amt.toLocaleString(undefined, {
    style: "percent",
    minimumFractionDigits: 0,
  });
};

// Format currency
export const formatCurrency = (amt) => {
  return amt.toLocaleString(undefined, {
    style: "currency",
    currency: "USD",
  });
};

// Get current month in YYYY-MM format
export const getCurrentMonth = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
};

// create recurring expense template
export const createRecurringExpense = ({ name, amount, budgetId }) => {
  const newItem = {
    id: crypto.randomUUID(),
    name: name,
    createdAt: Date.now(),
    amount: +amount,
    budgetId: budgetId,
    isRecurring: true,
  };
  const existingRecurringExpenses = fetchData("recurringExpenses") ?? [];
  return localStorage.setItem(
    "recurringExpenses",
    JSON.stringify([...existingRecurringExpenses, newItem])
  );
};

// generate monthly instance from recurring expense template
export const generateMonthlyExpense = (recurringExpense, month) => {
  const newItem = {
    id: crypto.randomUUID(),
    name: recurringExpense.name,
    createdAt: Date.now(),
    amount: recurringExpense.amount,
    budgetId: recurringExpense.budgetId,
    recurringId: recurringExpense.id,
    generatedMonth: month,
    isRecurring: false,
  };
  const existingExpenses = fetchData("expenses") ?? [];
  return localStorage.setItem(
    "expenses",
    JSON.stringify([...existingExpenses, newItem])
  );
};

// check if recurring expense has been generated for the month
export const isGeneratedThisMonth = (recurringExpenseId, month) => {
  const expenses = fetchData("expenses") ?? [];
  return expenses.some(
    (expense) =>
      expense.recurringId === recurringExpenseId &&
      expense.generatedMonth === month
  );
};

// generate all monthly instances for current month
export const generateMonthlyExpensesForBudget = (budgetId) => {
  const recurringExpenses =
    getAllMatchingItems({
      category: "recurringExpenses",
      key: "budgetId",
      value: budgetId,
    }) ?? [];
  
  const currentMonth = getCurrentMonth();
  
  recurringExpenses.forEach((recurringExpense) => {
    if (!isGeneratedThisMonth(recurringExpense.id, currentMonth)) {
      generateMonthlyExpense(recurringExpense, currentMonth);
    }
  });
};

// delete recurring expense template and associated generated expenses
export const deleteRecurringExpense = (id) => {
  const existingRecurringExpenses = fetchData("recurringExpenses") ?? [];
  const newRecurringExpenses = existingRecurringExpenses.filter((item) => item.id !== id);
  localStorage.setItem("recurringExpenses", JSON.stringify(newRecurringExpenses));

  const existingExpenses = fetchData("expenses") ?? [];
  const newExpenses = existingExpenses.filter((item) => item.recurringId !== id);
  return localStorage.setItem("expenses", JSON.stringify(newExpenses));
};