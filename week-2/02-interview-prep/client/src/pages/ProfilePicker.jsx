import React from "react";

export default function ProfilePicker({ profiles, selectedId, setSelectedId, disabled }) {
  if (!profiles.length) return <p className="muted">Create a profile first.</p>;
  return (
    <label>
      Profile
      <select value={selectedId} disabled={disabled} onChange={(e) => setSelectedId(e.target.value)}>
        {profiles.map((p) => (
          <option key={p._id} value={p._id}>
            {p.role} · {p.experienceLevel} · {p.topics.join(", ")}
          </option>
        ))}
      </select>
    </label>
  );
}
