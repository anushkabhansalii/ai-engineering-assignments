import { tool } from "@langchain/core/tools";
import { z } from "zod";

const log = (name, input, output) => console.log(`[tool] ${name}(${JSON.stringify(input)}) -> ${JSON.stringify(output)}`);

// Builds the four required tools (plus the bonus add_expense) around one store.
export function buildExpenseTools(store) {
  const getTotalExpenses = tool(
    async () => {
      const out = store.getTotalExpenses();
      log("get_total_expenses", {}, out);
      return JSON.stringify(out);
    },
    {
      name: "get_total_expenses",
      description: "Get the total amount spent this month across all categories, in INR.",
      schema: z.object({}),
    },
  );

  const getCategoryExpenses = tool(
    async ({ category }) => {
      const out = store.getCategoryExpenses(category);
      log("get_category_expenses", { category }, out);
      return JSON.stringify(out);
    },
    {
      name: "get_category_expenses",
      description: "Get the total spent in ONE category (for example food, travel, shopping). Returns found=false if no such category is recorded.",
      schema: z.object({
        category: z.string().trim().min(1).max(50).describe("Expense category name, for example food"),
      }),
    },
  );

  const getExpenseBreakdown = tool(
    async () => {
      const out = store.getExpenseBreakdown();
      log("get_expense_breakdown", {}, out);
      return JSON.stringify(out);
    },
    {
      name: "get_expense_breakdown",
      description: "Get spending grouped by category, sorted from highest to lowest, with percentages and the highest category. Use for 'where do I spend most' and for saving suggestions.",
      schema: z.object({}),
    },
  );

  const getBudgetStatus = tool(
    async ({ proposedAmount }) => {
      const out = store.getBudgetStatus(proposedAmount);
      log("get_budget_status", { proposedAmount }, out);
      return JSON.stringify(out);
    },
    {
      name: "get_budget_status",
      description:
        "Get the monthly budget, total spent and remaining balance. If the user asks whether they can afford a new purchase, pass proposedAmount and the tool returns the exact balance after it and how much it would exceed the budget by.",
      schema: z.object({
        proposedAmount: z.number().positive().finite().optional().describe("Optional new spend in INR to check against the remaining budget"),
      }),
    },
  );

  // Bonus. Authorization is checked HERE in code, from the request flag passed
  // through the run config. A model instruction alone is not a permission check.
  const addExpense = tool(
    async ({ category, amount }, config) => {
      const authorized = config?.configurable?.allowExpenseWrites === true;
      if (!authorized) {
        const out = {
          added: false,
          reason: "Not authorized. The client must send confirmAddExpense: true to allow adding an expense.",
        };
        log("add_expense", { category, amount }, out);
        return JSON.stringify(out);
      }
      const record = store.addExpense(category, amount);
      const out = { added: true, expense: record, note: "Stored in memory only. It resets when the server restarts." };
      log("add_expense", { category, amount }, out);
      return JSON.stringify(out);
    },
    {
      name: "add_expense",
      description: "Record a NEW expense. Only use when the user explicitly asks to add or record an expense. Returns added=false if the user has not authorized writes.",
      schema: z.object({
        category: z.string().trim().min(1).max(50).describe("Expense category, for example food"),
        amount: z.number().positive().finite().describe("Positive amount in INR"),
      }),
    },
  );

  return [getTotalExpenses, getCategoryExpenses, getExpenseBreakdown, getBudgetStatus, addExpense];
}
