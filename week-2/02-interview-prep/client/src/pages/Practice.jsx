import React, { useEffect, useState } from "react";
import { api } from "../api.js";
import ProfilePicker from "./ProfilePicker.jsx";

export default function Practice({ profiles, selectedId, setSelectedId }) {
  const [count, setCount] = useState(5);
  const [questions, setQuestions] = useState(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [rubric, setRubric] = useState("conceptual");
  const [review, setReview] = useState(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  // Results belong to one profile; clear them when the profile changes.
  useEffect(() => {
    setQuestions(null);
    setReview(null);
    setError("");
  }, [selectedId]);

  async function generate() {
    setBusy("generate");
    setError("");
    try {
      setQuestions(await api("/practice/generate", "POST", { profileId: selectedId, questionCount: Number(count) }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  }

  async function submitAnswer(e) {
    e.preventDefault();
    setBusy("review");
    setError("");
    setReview(null);
    try {
      setReview(await api("/practice/review", "POST", { profileId: selectedId, question, answer, rubric }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  }

  return (
    <>
      <section className="panel">
        <h2>Generate practice questions</h2>
        <ProfilePicker profiles={profiles} selectedId={selectedId} setSelectedId={setSelectedId} disabled={!!busy} />
        <label>
          Number of questions (1 to 10)
          <input type="number" min={1} max={10} step={1} value={count} onChange={(e) => setCount(e.target.value)} />
        </label>
        <button disabled={!selectedId || !!busy} onClick={generate}>
          {busy === "generate" ? "Generating…" : "Generate questions"}
        </button>
        {questions && (
          <>
            <p className="muted">Saved practice set · {new Date(questions.createdAt).toLocaleString()}</p>
            <div className="output">{questions.questionsText}</div>
          </>
        )}
      </section>
      <section className="panel">
        <h2>Answer a question</h2>
        <form onSubmit={submitAnswer}>
          <label>Question<input required maxLength={1000} value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Explain closures" /></label>
          <label>Your answer<textarea required maxLength={5000} value={answer} onChange={(e) => setAnswer(e.target.value)} /></label>
          <label>
            Rubric
            <select value={rubric} onChange={(e) => setRubric(e.target.value)}>
              <option value="conceptual">Conceptual interview</option>
              <option value="coding">Coding interview</option>
            </select>
          </label>
          <button disabled={!selectedId || !!busy}>{busy === "review" ? "Evaluating…" : "Get feedback"}</button>
        </form>
        {review && (
          <>
            <p className="muted">Saved review · {review.rubric} rubric</p>
            <div className="output">{review.feedback}</div>
          </>
        )}
      </section>
      {error && <p role="alert" className="error">{error}</p>}
    </>
  );
}
