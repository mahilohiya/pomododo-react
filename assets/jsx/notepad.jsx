import React, { useState, useEffect, useRef } from "react";

const NotepadPanel = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [content, setContent] = useState("");
  const notepadRef = useRef(null);
  const toggleBtnRef = useRef(null);

  const charCount = content.length;
  const charColor =
    charCount > 1000 ? "#FFAEBB" : "rgba(139, 90, 43, 0.7)";

  const openNotepad = () => {
    setIsOpen(true);
    console.log("📝 Notepad panel opened");
  };

  const closeNotepad = () => {
    setIsOpen(false);
    console.log("📝 Notepad panel closed");
  };

  const toggleNotepad = () => {
    console.log("📝 Notepad button clicked!");
    setIsOpen((prev) => !prev);
  };

  const clearNotes = () => {
    if (content.trim() === "") return;
    if (window.confirm("Are you sure you want to clear all notes?")) {
      setContent("");
      console.log("📝 Notes cleared");
    }
  };

  // Focus textarea after open
  useEffect(() => {
    if (isOpen && notepadRef.current) {
      const textarea = notepadRef.current.querySelector("textarea");
      setTimeout(() => {
        textarea?.focus();
      }, 300);
    }
  }, [isOpen]);

  // Click outside to close
  useEffect(() => {
    if (!isOpen) return;

    const handleClick = (e) => {
      const panel = notepadRef.current;
      const toggleBtn = toggleBtnRef.current;
      if (
        panel &&
        !panel.contains(e.target) &&
        toggleBtn &&
        !toggleBtn.contains(e.target)
      ) {
        closeNotepad();
      }
    };

    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [isOpen]);

  // Keyboard shortcuts: Esc to close, Alt+N to toggle (when not in input/textarea/select)
  useEffect(() => {
    const handleKeyDown = (e) => {
      const target = e.target;
      const isFormField =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement;

      if (e.key === "Escape" && isOpen) {
        closeNotepad();
      }

      if (e.altKey && e.key.toLowerCase() === "n" && !isFormField) {
        e.preventDefault();
        toggleNotepad();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  // Optional global helpers (if other modules still call them)
  window.getNotepadContent = () => content;
  window.setNotepadContent = (c) => setContent(c);
  window.isNotepadOpen = () => isOpen;
  window.openNotepadPanel = openNotepad;
  window.closeNotepadPanel = closeNotepad;
  window.toggleNotepadPanel = toggleNotepad;
  window.clearNotes = clearNotes;

  return (
    <div className="notepad-container">
      <button
        id="notepad-toggle-btn"
        className="notepad-toggle-btn"
        title="Toggle Notepad (Alt + N)"
        onClick={toggleNotepad}
        ref={toggleBtnRef}
      >
        <span className="notepad-icon">📝</span>
      </button>

      <div
        id="notepad-panel"
        className={`notepad-panel ${isOpen ? "active" : ""}`}
        ref={notepadRef}
      >
        <div className="notepad-header">
          <h3>📝 Quick Notes</h3>
          <button
            id="close-notepad"
            className="close-btn"
            onClick={closeNotepad}
          >
            &times;
          </button>
        </div>

        <div className="notepad-content">
          <textarea
            id="notepad-textarea"
            placeholder="Write your important notes here..."
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              console.log("📝 Notepad content updated (no persistence)");
            }}
          />
          <div className="notepad-actions">
            <button
              id="clear-notes"
              className="notepad-action-btn"
              onClick={clearNotes}
            >
              Clear
            </button>
            <span className="character-count" style={{ color: charColor }}>
              {charCount} character{charCount !== 1 ? "s" : ""}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotepadPanel;
