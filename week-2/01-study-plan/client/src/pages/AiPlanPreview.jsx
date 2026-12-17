import React, { useEffect, useState } from "react";
import { api } from "../services/api.js";

// Preview and regenerate never save. Only "Save this plan" writes to MongoDB.
export default function AiPlanPreview({ goals, reload }) {
  const [goalId, setGoalId] = useState("");
  const [preview, setPreview] = useState(null);
  const [draft, setDraft] = useState("");
  const [status, setStatus] = useState("idle"); // idle | generating | saving
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const goal = goals.find((g) => g._id === goalId);
  const busy = status !== "idle";
  // The goal list reloads after edits. A preview built on an older version is stale.
  const stale = !!preview && !!goal && goal.updatedAt !== preview.goalVersion;

  // Selecting another goal discards the previous preview.
  useEffect(() => {
    setPreview(null);
    setDraft("");
    setError("");
    setNotice("");
  }, [goalId]);

  async function generate() {
    setStatus("generating");
    setError("");
    setNotice("");
    try {
      const data = await api("/plans/preview", "POST", { goalId });
      setPreview(data);
      setDraft(data.generatedPlan);
    } catch (err) {
      setError(err.message);
    } finally {
      setStatus("idle");
    }
  }

  async function confirm() {
    setStatus("saving");
    setError("");
    try {
      await api("/plans/confirm", "POST", {
        goalId,
        goalVersion: preview.goalVersion,
        generatedPlan: draft,
        previewId: preview.previewId,
      });
      setPreview(null);
      setDraft("");
      setNotice("Plan saved. You can find it in the list below.");
      await reload();
    } catch (err) {
      if (err.status === 409) {
        setPreview(null);
        setDraft("");
      }
      setError(err.message);
    } finally {
      setStatus("idle");
    }
  }

  return (
    <section className="panel">
      <h2>Generate a plan with AI</h2>
      <p>Preview a day-wise plan for one of your goals. Nothing is saved until you approve it.</p>
      <label>
        Study goal
        <select value={goalId} disabled={busy} onChange={(e) => setGoalId(e.target.value)}>
          <option value="">Select a goal</option>
          {goals.map((g) => (
            <option key={g._id} value={g._id}>
              {g.subject} (due {g.deadline.slice(0, 10)})
            </option>
          ))}
        </select>
      </label>
      <div className="actions">
        <button type="button" disabled={!goalId || busy} onClick={generate}>
          {status === "generating" ? "Generating…" : preview ? "Regenerate" : "Preview AI plan"}
        </button>
      </div>
      {error && <div role="alert" className="error">{error}</div>}
      {notice && <p role="status">{notice}</p>}
      {preview && (
        <div>
          <p>
            <span className="tag">Preview, not saved</span> {preview.days} day{preview.days === 1 ? "" : "s"} ·{" "}
            {preview.availableHours} study hours available
          </p>
          {stale && (
            <div role="alert" className="error">
              This goal was edited after the preview. Regenerate before saving.
            </div>
          )}
          <label>
            Review and edit the draft
            <textarea rows={14} value={draft} disabled={busy} onChange={(e) => setDraft(e.target.value)} />
          </label>
          <small>{draft.length} / 50,000 characters</small>
          <div className="actions">
            <button type="button" disabled={busy || stale || !draft.trim() || draft.length > 50000} onClick={confirm}>
              {status === "saving" ? "Saving…" : "Save this plan"}
            </button>
            <button type="button" className="secondary" disabled={busy} onClick={() => setPreview(null)}>
              Discard
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
