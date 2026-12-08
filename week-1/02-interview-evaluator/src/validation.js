const LIMITS = { topic: 100, difficulty: 50, question: 1000, candidateAnswer: 5000, referenceAnswer: 5000 };

const isNonEmptyString = (v) => typeof v === "string" && v.trim().length > 0;

export function validateEvaluationRequest(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return ["Request body must be a JSON object."];
  }
  const errors = [];
  for (const field of ["topic", "difficulty", "question", "candidateAnswer"]) {
    if (!isNonEmptyString(body[field])) {
      errors.push(`${field} is required and must be a non-empty string.`);
    } else if (body[field].trim().length > LIMITS[field]) {
      errors.push(`${field} must be at most ${LIMITS[field]} characters.`);
    }
  }
  // Bonus: optional reference answer. If sent, it must be a real string.
  if (body.referenceAnswer !== undefined && body.referenceAnswer !== null) {
    if (!isNonEmptyString(body.referenceAnswer)) {
      errors.push("referenceAnswer, when provided, must be a non-empty string.");
    } else if (body.referenceAnswer.trim().length > LIMITS.referenceAnswer) {
      errors.push(`referenceAnswer must be at most ${LIMITS.referenceAnswer} characters.`);
    }
  }
  return errors;
}
