import { test } from "node:test";
import assert from "node:assert/strict";
import { getUniversityInformation } from "../src/lookup.js";
import { getUniversityInformationTool } from "../src/tools.js";

test("lookup finds every starter topic, case and space insensitive", () => {
  assert.equal(getUniversityInformation("fees").information, "The semester fee payment deadline is December 5.");
  assert.equal(getUniversityInformation("  LIBRARY ").information, "The library is open from 8 AM to 10 PM.");
  assert.equal(getUniversityInformation("exams").topic, "examination");
  assert.equal(getUniversityInformation("scholarship").found, true);
});

test("unknown topic returns a not-found result", () => {
  const r = getUniversityInformation("hostel wifi");
  assert.equal(r.found, false);
  assert.ok(r.availableTopics.includes("attendance"));
});

test("tool.invoke works with valid input and rejects invalid input via Zod", async () => {
  const ok = JSON.parse(await getUniversityInformationTool.invoke({ topic: "attendance" }));
  assert.equal(ok.information, "Students must maintain a minimum attendance of 75%.");
  const missing = JSON.parse(await getUniversityInformationTool.invoke({ topic: "hostel" }));
  assert.equal(missing.found, false);
  await assert.rejects(() => getUniversityInformationTool.invoke({ topic: 42 }));
  await assert.rejects(() => getUniversityInformationTool.invoke({ topic: "   " }));
  await assert.rejects(() => getUniversityInformationTool.invoke({}));
});
