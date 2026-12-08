// An AIMessage is an object, not a string. Content can be a string or an
// array of content blocks, so pull out only the text parts.
export function extractText(message) {
  if (!message) return "";
  if (typeof message.text === "string") return message.text.trim();
  const { content } = message;
  if (typeof content === "string") return content.trim();
  if (Array.isArray(content)) {
    return content
      .map((block) => (typeof block === "string" ? block : block?.type === "text" ? block.text : ""))
      .join("")
      .trim();
  }
  return "";
}
