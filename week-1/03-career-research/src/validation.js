const isNonEmptyString = (v) => typeof v === "string" && v.trim().length > 0;

export function validateCareerRequest(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return ["Request body must be a JSON object."];
  const errors = [];

  for (const field of ["targetRole", "experienceLevel", "location"]) {
    if (!isNonEmptyString(body[field])) errors.push(`${field} is required and must be a non-empty string.`);
    else if (body[field].trim().length > 100) errors.push(`${field} must be at most 100 characters.`);
  }

  const { currentSkills } = body;
  if (!Array.isArray(currentSkills)) {
    errors.push("currentSkills is required and must be an array of strings (it may be empty).");
  } else if (currentSkills.length > 50) {
    errors.push("currentSkills can contain at most 50 items.");
  } else if (!currentSkills.every((s) => isNonEmptyString(s) && s.trim().length <= 60)) {
    errors.push("Every item in currentSkills must be a non-empty string of at most 60 characters.");
  }

  // Bonus: optional weeksAvailable, a whole number of weeks.
  if (body.weeksAvailable !== undefined && body.weeksAvailable !== null) {
    const w = body.weeksAvailable;
    if (!Number.isInteger(w) || w < 1 || w > 52) errors.push("weeksAvailable, when provided, must be an integer from 1 to 52.");
  }
  return errors;
}
