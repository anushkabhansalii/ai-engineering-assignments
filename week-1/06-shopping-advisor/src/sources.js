// Removes any URL in the final answer that tavily_search did not actually return.
const URL_REGEX = /https?:\/\/[^\s<>()"'\]]+/g;
const clean = (url) => url.replace(/[.,;:!?)\]]+$/, "").replace(/\/$/, "").toLowerCase();

export function retrievedUrls(messages) {
  const urls = new Set();
  for (const msg of messages) {
    if ((msg._getType?.() ?? msg.type) !== "tool" || msg.name !== "tavily_search") continue;
    try {
      const data = typeof msg.content === "string" ? JSON.parse(msg.content) : msg.content;
      for (const r of data?.results ?? []) if (typeof r?.url === "string") urls.add(clean(r.url));
    } catch {
      // ignore non-JSON tool output
    }
  }
  return urls;
}

export function stripUnverifiedLinks(text, messages) {
  const allowed = retrievedUrls(messages);
  let removed = 0;
  const out = text.replace(URL_REGEX, (url) => {
    const trailing = url.match(/[.,;:!?)\]]+$/)?.[0] ?? "";
    if (allowed.has(clean(url))) return url;
    removed++;
    return `[link removed: not returned by search]${trailing}`;
  });
  return { text: out, removed };
}
