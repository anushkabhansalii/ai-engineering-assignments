import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { getUniversityInformation } from "./lookup.js";
import { AVAILABLE_TOPICS } from "./universityData.js";

export const getUniversityInformationTool = tool(
  async ({ topic }) => {
    const result = getUniversityInformation(topic);
    // Log real executions so the terminal shows the tool actually ran.
    console.log(`[tool] get_university_information(topic="${topic}") -> ${result.found ? "found" : "not found"}`);
    return JSON.stringify(result);
  },
  {
    name: "get_university_information",
    description:
      "Look up the official university policy or deadline for ONE topic. " +
      `Known topics: ${AVAILABLE_TOPICS.join(", ")}. ` +
      "Call it once per topic when a question covers several topics. Returns found=false when no record exists.",
    schema: z.object({
      topic: z
        .string()
        .trim()
        .min(1, "topic cannot be empty")
        .max(50)
        .describe(`A single topic keyword, for example one of: ${AVAILABLE_TOPICS.join(", ")}`),
    }),
  },
);
