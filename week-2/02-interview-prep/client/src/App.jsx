import React, { useCallback, useEffect, useState } from "react";
import { api } from "./api.js";
import Profiles from "./pages/Profiles.jsx";
import Practice from "./pages/Practice.jsx";
import History from "./pages/History.jsx";

const PAGES = ["Profiles", "Practice", "Feedback history"];

export default function App() {
  const [page, setPage] = useState("Profiles");
  const [profiles, setProfiles] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [loadError, setLoadError] = useState("");

  const loadProfiles = useCallback(async () => {
    try {
      const rows = await api("/profiles");
      setProfiles(rows);
      setLoadError("");
      setSelectedId((id) => id || rows[0]?._id || "");
    } catch (err) {
      setLoadError(err.message);
    }
  }, []);

  useEffect(() => {
    loadProfiles();
  }, [loadProfiles]);

  const shared = { profiles, selectedId, setSelectedId };
  return (
    <>
      <header>
        <strong>Interview Prep</strong>
        <nav>
          {PAGES.map((p) => (
            <button key={p} aria-current={page === p ? "page" : undefined} onClick={() => setPage(p)}>
              {p}
            </button>
          ))}
        </nav>
      </header>
      <main>
        {loadError && (
          <p role="alert" className="error">
            Could not load profiles: {loadError} <button className="secondary" onClick={loadProfiles}>Retry</button>
          </p>
        )}
        {page === "Profiles" && <Profiles {...shared} onCreated={loadProfiles} />}
        {page === "Practice" && <Practice {...shared} />}
        {page === "Feedback history" && <History {...shared} />}
      </main>
    </>
  );
}
