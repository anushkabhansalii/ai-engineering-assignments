import { ai, model } from "./config.js";
import { createApp } from "./app.js";

async function generateReply(prompt) {
  const result = await ai.models.generateContent({
    model,
    contents: prompt,
    config: { temperature: 0.3, maxOutputTokens: 400 },
  });
  // result.text is the plain text answer. We never send the whole SDK object.
  return result.text ?? "";
}

const app = createApp({ generateReply });
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Customer support assistant running on http://localhost:${PORT} (model: ${model})`);
});
