import { llm, model } from "./config.js";
import { createApp } from "./app.js";
import { createStore } from "./memory/index.js";
import { describeInput } from "./tutorService.js";

const store = createStore(process.env.MEMORY_MODE || "map");
const trace =
  process.env.TRACE_MODEL_INPUT === "1"
    ? (id, messages) => console.log(`[model input] memory=${store.name} id=${id}\n  ${describeInput(messages).join("\n  ")}`)
    : undefined;

const port = process.env.PORT || 8101;
createApp({ store, llm, trace }).listen(port, () => {
  console.log(`Tutor on http://localhost:${port} (memory: ${store.name}, model: ${model})`);
});
