export const ID_PATTERN = /^[A-Za-z0-9_-]{1,100}$/;
export const MAX_PROMPT = 4000;

export const validId = (id) => typeof id === "string" && ID_PATTERN.test(id);
export const validPrompt = (p) => typeof p === "string" && p.trim().length > 0 && p.length <= MAX_PROMPT;
