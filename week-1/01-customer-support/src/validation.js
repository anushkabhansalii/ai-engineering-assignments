import { ALLOWED_TONES } from "./policies.js";

const MAX_NAME = 100;
const MAX_COMPLAINT = 2000;

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

// Returns a list of error messages. Empty list means the body is valid.
export function validateSupportRequest(body) {
  const errors = [];
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return ["Request body must be a JSON object."];
  }
  const { customerName, complaint, tone } = body;

  if (!isNonEmptyString(customerName)) {
    errors.push("customerName is required and must be a non-empty string.");
  } else if (customerName.trim().length > MAX_NAME) {
    errors.push(`customerName must be at most ${MAX_NAME} characters.`);
  }

  if (!isNonEmptyString(complaint)) {
    errors.push("complaint is required and must be a non-empty string.");
  } else if (complaint.trim().length > MAX_COMPLAINT) {
    errors.push(`complaint must be at most ${MAX_COMPLAINT} characters.`);
  }

  if (!isNonEmptyString(tone)) {
    errors.push(`tone is required. Allowed values: ${ALLOWED_TONES.join(", ")}.`);
  } else if (!ALLOWED_TONES.includes(tone.trim().toLowerCase())) {
    errors.push(`tone must be one of: ${ALLOWED_TONES.join(", ")}.`);
  }

  return errors;
}
