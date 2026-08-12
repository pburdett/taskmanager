import { useState } from "react";

// Lets the user add tags by typing a name and pressing Enter/comma.
// New names are just strings here — the backend creates any tag that
// doesn't already exist for the user, so no separate "create tag" step
// is needed.
export default function TagInput({ tags, onChange, suggestions = [] }) {
  const [draft, setDraft] = useState("");

  function addTag(rawName) {
    const name = rawName.trim();
    if (!name) return;
    if (tags.some((t) => t.toLowerCase() === name.toLowerCase())) {
      setDraft("");
      return;
    }
    onChange([...tags, name]);
    setDraft("");
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(draft);
    } else if (e.key === "Backspace" && draft === "" && tags.length > 0) {
      onChange(tags.slice(0, -1));
    }
  }

  function removeTag(name) {
    onChange(tags.filter((t) => t !== name));
  }

  const filteredSuggestions = suggestions.filter(
    (s) => draft && s.toLowerCase().includes(draft.toLowerCase()) && !tags.includes(s)
  );

  return (
    <div className="tag-input">
      <div className="tag-input-chips">
        {tags.map((tag) => (
          <span className="tag-chip" key={tag}>
            {tag}
            <button type="button" onClick={() => removeTag(tag)} aria-label={`Remove tag ${tag}`}>
              ×
            </button>
          </span>
        ))}
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add tag…"
        />
      </div>
      {filteredSuggestions.length > 0 && (
        <ul className="tag-suggestions">
          {filteredSuggestions.slice(0, 5).map((s) => (
            <li key={s}>
              <button type="button" onClick={() => addTag(s)}>
                {s}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
