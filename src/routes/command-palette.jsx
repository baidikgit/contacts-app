import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { matchSorter } from "match-sorter";
import { getContacts } from "../contacts";

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [allContacts, setAllContacts] = useState([]);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    function onKeyDown(e) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (open) {
      setQuery("");
      getContacts().then(setAllContacts); // always unfiltered, ignores sidebar's q
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  if (!open) return null;

  const results = query
    ? matchSorter(allContacts, query, {
        keys: ["first", "last", "twitter"],
      }).slice(0, 8)
    : allContacts.slice(0, 8);

  return (
    <div className="cmdk-overlay" onClick={() => setOpen(false)}>
      <div className="cmdk-panel" onClick={(e) => e.stopPropagation()}>
        <input
          ref={inputRef}
          className="cmdk-input"
          placeholder="Jump to a contact…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <ul className="cmdk-results">
          {results.length ? (
            results.map((c) => (
              <li key={c.id}>
                <button
                  onClick={() => {
                    navigate(`/contacts/${c.id}`);
                    setOpen(false);
                  }}
                >
                  {c.first || c.last
                    ? `${c.first ?? ""} ${c.last ?? ""}`
                    : "No Name"}
                  {c.favorite && " ★"}
                </button>
              </li>
            ))
          ) : (
            <li className="cmdk-empty">No matches</li>
          )}
        </ul>
      </div>
    </div>
  );
}
