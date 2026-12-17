import React, { useEffect, useState } from "react";
import { api } from "../api.js";
import ProfilePicker from "./ProfilePicker.jsx";

export default function History({ profiles, selectedId, setSelectedId }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!selectedId) return;
    let active = true;
    setLoading(true);
    setError("");
    api(`/profiles/${selectedId}/reviews`)
      .then((rows) => active && setReviews(rows))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [selectedId]);

  return (
    <section className="panel">
      <h2>Feedback history</h2>
      <ProfilePicker profiles={profiles} selectedId={selectedId} setSelectedId={setSelectedId} />
      {loading && <p role="status">Loading…</p>}
      {error && <p role="alert" className="error">{error}</p>}
      {!loading && !error && !reviews.length && <p className="muted">No saved feedback for this profile yet.</p>}
      {reviews.map((r) => (
        <article key={r._id} className="panel">
          <p className="muted">{new Date(r.createdAt).toLocaleString()} · <span className="tag">{r.rubric}</span></p>
          <p><strong>Q:</strong> {r.question}</p>
          <p><strong>Your answer:</strong> {r.answer}</p>
          <div className="output">{r.feedback}</div>
        </article>
      ))}
    </section>
  );
}
