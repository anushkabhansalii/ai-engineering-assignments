import React, { useState } from "react";
import { api } from "../api.js";

const empty = { role: "", experienceLevel: "Beginner", topics: "" };

export default function Profiles({ profiles, onCreated }) {
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const topics = form.topics.split(",").map((t) => t.trim()).filter(Boolean);
      await api("/profiles", "POST", { ...form, topics });
      setForm(empty);
      await onCreated();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <section className="panel">
        <h2>New interview profile</h2>
        <form onSubmit={submit}>
          <div className="grid">
            <label>Target role<input required maxLength={100} value={form.role} onChange={set("role")} placeholder="Frontend Developer" /></label>
            <label>
              Experience level
              <select value={form.experienceLevel} onChange={set("experienceLevel")}>
                {["Beginner", "Intermediate", "Advanced"].map((l) => <option key={l}>{l}</option>)}
              </select>
            </label>
          </div>
          <label>Topics (comma separated)<input required value={form.topics} onChange={set("topics")} placeholder="JavaScript, React, Browser APIs" /></label>
          {error && <p role="alert" className="error">{error}</p>}
          <button disabled={saving}>{saving ? "Saving…" : "Create profile"}</button>
        </form>
      </section>
      <section className="panel">
        <h2>Saved profiles</h2>
        {!profiles.length && <p className="muted">No profiles yet.</p>}
        {profiles.map((p) => (
          <p key={p._id}>
            <strong>{p.role}</strong> <span className="tag">{p.experienceLevel}</span> {p.topics.join(", ")}
          </p>
        ))}
      </section>
    </>
  );
}
