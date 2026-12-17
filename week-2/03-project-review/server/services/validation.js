export const isObjectId = (value) => typeof value === "string" && /^[a-f0-9]{24}$/i.test(value);
const text = (value, max) => typeof value === "string" && value.trim().length > 0 && value.length <= max;

export function validateRubric(body) {
  const errors = [];
  const { title, criteria, assignmentInstructions } = body ?? {};
  if (!text(title, 120)) errors.push("title must be 1-120 characters");
  if (!text(assignmentInstructions, 5000)) errors.push("assignmentInstructions must be 1-5000 characters");
  if (!Array.isArray(criteria) || criteria.length < 1 || criteria.length > 10) {
    errors.push("criteria must be an array of 1-10 items");
  } else if (!criteria.every((c) => c && text(c.name, 80) && text(c.description, 500))) {
    errors.push("each criterion needs a name (1-80 chars) and description (1-500 chars)");
  }
  return errors;
}

export function validateSubmission(body) {
  const errors = [];
  const { rubricId, projectName, summary, codeExcerpt = "" } = body ?? {};
  if (!isObjectId(rubricId)) errors.push("rubricId must be a valid ID");
  if (!text(projectName, 120)) errors.push("projectName must be 1-120 characters");
  if (!text(summary, 5000)) errors.push("summary must be 1-5000 characters");
  if (typeof codeExcerpt !== "string" || codeExcerpt.length > 10000) errors.push("codeExcerpt must be text up to 10000 characters");
  return errors;
}

export function validateApproval(body) {
  const { finalFeedback } = body ?? {};
  return text(finalFeedback, 20000) ? [] : ["finalFeedback must be 1-20000 characters"];
}
