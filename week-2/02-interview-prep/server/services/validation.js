import { EXPERIENCE_LEVELS } from "../models/InterviewProfile.js";
import { RUBRICS } from "../models/AnswerReview.js";

export const isObjectId = (value) => typeof value === "string" && /^[a-f0-9]{24}$/i.test(value);
const text = (value, max) => typeof value === "string" && value.trim().length > 0 && value.length <= max;

// Each validator returns a list of problems; empty means valid.
export function validateProfile(body) {
  const errors = [];
  const { role, experienceLevel, topics } = body ?? {};
  if (!text(role, 100)) errors.push("role must be 1-100 characters");
  if (!EXPERIENCE_LEVELS.includes(experienceLevel)) errors.push(`experienceLevel must be one of ${EXPERIENCE_LEVELS.join(", ")}`);
  if (!Array.isArray(topics) || topics.length === 0 || topics.length > 15 || !topics.every((t) => text(t, 60))) {
    errors.push("topics must be a non-empty array of 1-15 topic names (each up to 60 characters)");
  }
  return errors;
}

export function validateGenerate(body) {
  const errors = [];
  const { profileId, questionCount } = body ?? {};
  if (!isObjectId(profileId)) errors.push("profileId must be a valid ID");
  if (!Number.isInteger(questionCount) || questionCount < 1 || questionCount > 10) errors.push("questionCount must be a whole number from 1 to 10");
  return errors;
}

export function validateReview(body) {
  const errors = [];
  const { profileId, question, answer, rubric = "conceptual" } = body ?? {};
  if (!isObjectId(profileId)) errors.push("profileId must be a valid ID");
  if (!text(question, 1000)) errors.push("question must be 1-1000 characters");
  if (!text(answer, 5000)) errors.push("answer must be 1-5000 characters");
  if (!RUBRICS.includes(rubric)) errors.push(`rubric must be one of ${RUBRICS.join(", ")}`);
  return errors;
}
