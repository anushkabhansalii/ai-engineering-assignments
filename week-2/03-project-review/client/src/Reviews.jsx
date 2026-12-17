import React, { useEffect, useState } from "react";
import { api } from "./api.js";

function DraftCard({ review, onApproved }) {
  const [text, setText] = useState(review.draftFeedback);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function approve() {
    setBusy(true);
    setError("");
    try {
      await api(`/reviews/${review._id}/approve`, "PATCH", { finalFeedback: text });
      await onApproved();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <article className="panel draft">
      <p className="muted"><span className="tag">AI draft</span> {new Date(review.createdAt).toLocaleString()} · not visible to the student</p>
      <label>
        Edit before approving
        <textarea rows={12} value={text} disabled={busy} onChange={(e) => setText(e.target.value)} />
      </label>
      <button disabled={busy || !text.trim()} onClick={approve}>{busy ? "Approving…" : "Approve and release"}</button>
      {error && <p role="alert" className="error">{error}</p>}
    </article>
  );
}

export default function Reviews({ submission, onChange }) {
  const [reviews, setReviews] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    try {
      setReviews(await api(`/submissions/${submission._id}/reviews`));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    setReviews([]);
    setError("");
    load();
  }, [submission._id]);

  async function generate() {
    setBusy(true);
    setError("");
    try {
      await api(`/submissions/${submission._id}/reviews`, "POST", {});
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function approved() {
    await Promise.all([load(), onChange()]);
  }

  return (
    <section className="panel">
      <h2>{submission.projectName}</h2>
      <p className="muted">Rubric: {submission.rubricId?.title ?? "missing"} · status: {submission.status}</p>
      <p>{submission.summary}</p>
      {submission.codeExcerpt ? <div className="output">{submission.codeExcerpt}</div> : <p className="muted">No code excerpt provided.</p>}
      <p>
        <button disabled={busy} onClick={generate}>{busy ? "Generating draft…" : reviews.length ? "Generate another draft" : "Generate AI draft review"}</button>
      </p>
      {error && <p role="alert" className="error">{error}</p>}
      {reviews.map((r) =>
        r.status === "approved" ? (
          <article key={r._id} className="panel approved">
            <p className="muted"><span className="tag">Approved</span> {new Date(r.approvedAt).toLocaleString()}</p>
            <div className="output">{r.finalFeedback}</div>
            <details>
              <summary>Original AI draft</summary>
              <div className="output">{r.draftFeedback}</div>
            </details>
          </article>
        ) : (
          <DraftCard key={r._id} review={r} onApproved={approved} />
        ),
      )}
    </section>
  );
}
