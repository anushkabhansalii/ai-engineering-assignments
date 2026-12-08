import { universityInformation, AVAILABLE_TOPICS } from "./universityData.js";

// Common ways people refer to a topic, mapped to the stored topic name.
const ALIASES = {
  attendance: "attendance",
  exam: "examination",
  exams: "examination",
  examination: "examination",
  examinations: "examination",
  "end-term": "examination",
  fee: "fees",
  fees: "fees",
  payment: "fees",
  library: "library",
  assignment: "assignments",
  assignments: "assignments",
  "late submission": "assignments",
  scholarship: "scholarship",
  scholarships: "scholarship",
};

export function normalizeTopic(topic) {
  return String(topic ?? "").trim().toLowerCase().replace(/\s+/g, " ");
}

// Plain JavaScript lookup. Works without any AI.
export function getUniversityInformation(topic) {
  const key = ALIASES[normalizeTopic(topic)] ?? normalizeTopic(topic);
  const match = universityInformation.find((item) => item.topic === key);
  if (!match) {
    return {
      found: false,
      topic: normalizeTopic(topic),
      message: "No information is available for this topic in the university records.",
      availableTopics: AVAILABLE_TOPICS,
    };
  }
  return { found: true, topic: match.topic, information: match.information };
}
