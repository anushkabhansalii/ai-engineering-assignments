import { llm, model } from "./config.js";
import { buildAgent } from "./agent.js";
import { createApp } from "./app.js";

const app = createApp({ agent: buildAgent(llm) });
const PORT = process.env.PORT || 3004;
app.listen(PORT, () => {
  console.log(`University helpdesk agent running on http://localhost:${PORT} (model: ${model})`);
});
