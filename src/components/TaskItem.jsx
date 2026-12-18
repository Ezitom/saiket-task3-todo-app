import { useEffect, useRef, useState } from "react";

export function TaskItem({ task, onToggle, onEdit, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftText, setDraftText] = useState(task.text);
  const [editError, setEditError] = useState("");
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  const editInputRef = useRef(null);
  const editButtonRef = useRef(null);

  useEffect(() => {
    if (isEditing) {
      editInputRef.current?.focus();
    }
  }, [isEditing]);

  function startEditing() {
    setIsConfirmingDelete(false);
    setDraftText(task.text);
    setEditError("");
    setIsEditing(true);
  }

  function cancelEditing() {
    setIsEditing(false);
    setDraftText(task.text);
    setEditError("");
    requestAnimationFrame(() => {
      editButtonRef.current?.focus();
    });
  }

  function handleEditSubmit(event) {
    event.preventDefault();
    const trimmed = draftText.trim();

    if (!trimmed) {
      setEditError("Task text cannot be empty.");
      editInputRef.current?.focus();
      return;
    }

    onEdit(task.id, trimmed);
    setIsEditing(false);
    setEditError("");
  }

  function handleEditChange(event) {
    const nextValue = event.target.value;
    setDraftText(nextValue);
    if (editError && nextValue.trim()) {
      setEditError("");
    }
  }

  function handleEditKeyDown(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      cancelEditing();
    }
  }

  function handleConfirmKeyDown(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      setIsConfirmingDelete(false);
    }
  }

  const editInputId = `edit-task-${task.id}`;
  const editErrorId = `edit-error-${task.id}`;

  return (
    <li className={`task-item${task.completed ? " is-completed" : ""}`}>
      {isEditing ? (
        <form className="task-edit-form" onSubmit={handleEditSubmit} noValidate>
          <label htmlFor={editInputId} className="sr-only">
            Edit task
          </label>
          <div className="task-edit-controls">
            <input
              ref={editInputRef}
              id={editInputId}
              type="text"
              className="text-input"
              value={draftText}
              onChange={handleEditChange}
              onKeyDown={handleEditKeyDown}
              aria-invalid={Boolean(editError)}
              aria-describedby={editError ? editErrorId : undefined}
            />
            <div className="task-edit-buttons">
              <button type="submit" className="btn btn-primary">
                Save
              </button>
              <button type="button" className="btn" onClick={cancelEditing}>
                Cancel
              </button>
            </div>
          </div>
          {editError && (
            <p id={editErrorId} className="form-error" role="alert">
              {editError}
            </p>
          )}
        </form>
      ) : isConfirmingDelete ? (
        <div
          className="task-confirm"
          role="region"
          aria-label={`Confirm deletion of ${task.text}`}
          onKeyDown={handleConfirmKeyDown}
        >
          <p className="task-confirm-text">Delete this task?</p>
          <div className="task-confirm-actions">
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => onDelete(task.id)}
              aria-label={`Confirm delete "${task.text}"`}
            >
              Delete
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => setIsConfirmingDelete(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="task-row">
          <label className="task-label">
            <input
              type="checkbox"
              className="task-checkbox"
              checked={task.completed}
              onChange={() => onToggle(task.id)}
              aria-label={`Mark "${task.text}" as ${
                task.completed ? "incomplete" : "complete"
              }`}
            />
            <span className="task-text">{task.text}</span>
          </label>

          <div className="task-actions">
            <button
              ref={editButtonRef}
              type="button"
              className="btn btn-icon"
              onClick={startEditing}
              aria-label={`Edit "${task.text}"`}
              title="Edit task"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
              </svg>
            </button>
            <button
              type="button"
              className="btn btn-icon btn-icon-danger"
              onClick={() => setIsConfirmingDelete(true)}
              aria-label={`Delete "${task.text}"`}
              title="Delete task"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 6h18" />
                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

