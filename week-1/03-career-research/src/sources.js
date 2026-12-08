// Code-level guard on top of the prompt: any URL in the final answer that the
// search tool did not actually return is removed, and a search failure is
// always disclosed even if the model forgets to.

const URL_REGEX = /https?:\/\/[^\s<>()"'\]]+/g;
const clean = (url) => url.replace(/[.,;:!?)\]]+$/, "").replace(/\/$/, "").toLowerCase();

export function analyzeSearch(messages) {
  const retrieved = new Set();
  let calls = 0;
  let successfulCalls = 0;
  for (const msg of messages) {
    if ((msg._getType?.() ?? msg.type) !== "tool" || msg.name !== "tavily_search") continue;
    calls++;
    try {
      const data = typeof msg.content === "string" ? JSON.parse(msg.content) : msg.content;
      const results = Array.isArray(data?.results) ? data.results : [];
      if (!data?.error && results.length) successfulCalls++;
      for (const r of results) if (typeof r?.url === "string") retrieved.add(clean(r.url));
    } catch {
      // Non-JSON content counts as a failed search.
    }
  }
  return { calls, successfulCalls, retrieved };
}

export function enforceGrounding(text, messages) {
  const { calls, successfulCalls, retrieved } = analyzeSearch(messages);
  const removed = [];
  let out = text.replace(URL_REGEX, (url) => {
    const trailing = url.match(/[.,;:!?)\]]+$/)?.[0] ?? "";
    if (retrieved.has(clean(url))) return url;
    removed.push(url);
    return `[link removed: not returned by search]${trailing}`;
  });

  const notes = [];
  if (calls === 0) notes.push("Note: no live search was run for this answer, so market requirements are not verified.");
  else if (successfulCalls === 0) notes.push("Note: the web search failed or returned no results, so market requirements could not be verified.");
  if (removed.length) notes.push(`Note: ${removed.length} link(s) were removed because they did not come from the search results.`);
  if (notes.length) out = `${out}\n\n${notes.join("\n")}`;

  return { text: out, removedUrls: removed, searchCalls: calls, successfulSearches: successfulCalls };
}
