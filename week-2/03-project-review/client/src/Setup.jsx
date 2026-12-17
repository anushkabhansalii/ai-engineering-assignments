import React, { useState } from "react";
import { api } from "./api.js";

// Criteria are entered one per line as "Name: description".
function parseCriteria(text) {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const at = line.indexOf(":");
      return at < 0 ? { name: line, description: "" } : { name: line.slice(0, at).trim(), description: line.slice(at + 1).trim() };
    });
}

export default function Setup({ rubrics, onChange }) {
  const [rubric, setRubric] = useState({ title: "", assignmentInstructions: "", criteria: "Functionality: \nValidation: \nError handling: \nCode organization: " });
  const [sub, setSub] = useState({ rubricId: "", projectName: "", summary: "", codeExcerpt: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save(path, body, reset) {
    setBusy(true);
    setError("");
    try {
      await api(path, "POST", body);
      reset();
      await onChange();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <section className="panel">
        <h2>New rubric</h2>
        <form onSubmit={(e) => { e.preventDefault(); save("/rubrics", { ...rubric, criteria: parseCriteria(rubric.criteria) }, () => setRubric({ title: "", assignmentInstructions: "", criteria: "" })); }}>
          <label>Title<input required value={rubric.title} onChange={(e) => setRubric({ ...rubric, title: e.target.value })} /></label>
          <label>Assignment instructions<textarea required value={rubric.assignmentInstructions} onChange={(e) => setRubric({ ...rubric, assignmentInstructions: e.target.value })} /></label>
          <label>Criteria (one per line, "Name: description")<textarea required value={rubric.criteria} onChange={(e) => setRubric({ ...rubric, criteria: e.target.value })} /></label>
          <button disabled={busy}>Save rubric</button>
        </form>
      </section>
      <section className="panel">
        <h2>New submission (synthetic data only)</h2>
        <form onSubmit={(e) => { e.preventDefault(); save("/submissions", sub, () => setSub({ rubricId: sub.rubricId, projectName: "", summary: "", codeExcerpt: "" })); }}>
          <label>
            Rubric
            <select required value={sub.rubricId} onChange={(e) => setSub({ ...sub, rubricId: e.target.value })}>
              <option value="">Select a rubric</option>
              {rubrics.map((r) => <option key={r._id} value={r._id}>{r.title}</option>)}
            </select>
          </label>
          <label>Project name<input required value={sub.projectName} onChange={(e) => setSub({ ...sub, projectName: e.target.value })} /></label>
          <label>Summary<textarea required value={sub.summary} onChange={(e) => setSub({ ...sub, summary: e.target.value })} /></label>
          <label>Code excerpt (optional)<textarea value={sub.codeExcerpt} onChange={(e) => setSub({ ...sub, codeExcerpt: e.target.value })} /></label>
          <button disabled={busy}>Save submission</button>
        </form>
      </section>
      {error && <p role="alert" className="error">{error}</p>}
    </>
  );
}
