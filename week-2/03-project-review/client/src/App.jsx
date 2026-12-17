import React, { useCallback, useEffect, useState } from "react";
import { api } from "./api.js";
import Setup from "./Setup.jsx";
import Reviews from "./Reviews.jsx";

export default function App() {
  const [rubrics, setRubrics] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [r, s] = await Promise.all([api("/rubrics"), api("/submissions")]);
      setRubrics(r);
      setSubmissions(s);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const selected = submissions.find((s) => s._id === selectedId);
  return (
    <>
      <header><strong>Project Review Dashboard</strong><span className="muted">AI drafts, instructor approves</span></header>
      <main style={{ maxWidth: 1200 }}>
        {error && <p role="alert" className="error">{error} <button className="secondary" onClick={load}>Retry</button></p>}
        <div className="layout">
          <aside className="panel list">
            <h2>Submissions</h2>
            {!submissions.length && <p className="muted">No submissions yet.</p>}
            {submissions.map((s) => (
              <button key={s._id} aria-pressed={s._id === selectedId} onClick={() => setSelectedId(s._id)}>
                {s.projectName}<br /><small>{s.status}</small>
              </button>
            ))}
            <button className="secondary" aria-pressed={!selectedId} onClick={() => setSelectedId("")}>+ Add rubric or submission</button>
          </aside>
          <div>{selected ? <Reviews submission={selected} onChange={load} /> : <Setup rubrics={rubrics} onChange={load} />}</div>
        </div>
      </main>
    </>
  );
}
