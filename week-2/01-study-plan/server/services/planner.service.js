import { llm, model } from "./llm.service.js";
import {
  STUDY_PLANNER_SYSTEM_PROMPT,
  buildStudyPlannerPrompt,
} from "../prompts/GoalPrompt.js";

// Calls Gemini only. Persistence happens separately after the student approves the draft.
export async function generateStudyPlan(goal, days, availableHours) {
  const messages = [
    { role: "system", content: STUDY_PLANNER_SYSTEM_PROMPT },
    { role: "user", content: buildStudyPlannerPrompt(goal, days, availableHours) },
  ];

  const started = Date.now();
  const result = await llm.invoke(messages);
  const generatedPlan = result?.text?.trim();
  // Sizes and timing only, never goal or plan content.
  console.log(`[ai] planner: model=${model} days=${days} outputChars=${generatedPlan?.length ?? 0} ms=${Date.now() - started}`);

  if (!generatedPlan) {
    throw new Error("AI returned an empty study plan");
  }
  return generatedPlan;
}
