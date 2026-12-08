import { llm, model, searchTool } from "./config.js";
import { buildAgent } from "./agent.js";
import { createApp } from "./app.js";

const app = createApp({ agent: buildAgent(llm, searchTool) });
const PORT = process.env.PORT || 3006;
app.listen(PORT, () => {
  console.log(`Shopping advisor agent running on http://localhost:${PORT} (model: ${model})`);
});
