import { llm, model } from "./config.js";
import { buildAgent } from "./agent.js";
import { createExpenseStore } from "./expenseService.js";
import { createApp } from "./app.js";

const store = createExpenseStore();
const app = createApp({ agent: buildAgent(llm, store) });
const PORT = process.env.PORT || 3005;
app.listen(PORT, () => {
  console.log(`Expense assistant running on http://localhost:${PORT} (model: ${model})`);
});
