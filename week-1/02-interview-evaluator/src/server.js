import { llm, model } from "./config.js";
import { createApp } from "./app.js";

const app = createApp({ llm });
const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
  console.log(`Interview evaluator running on http://localhost:${PORT} (model: ${model})`);
});
