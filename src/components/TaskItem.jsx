import { useEffect, useRef, useState } from "react";
import {
  formatTaskDueDate,
  getTaskDueStatus,
  toDateKey,
} from "../utils/dateUtils";

export function TaskItem({ task, now, onToggle, onEdit, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftText, setDraftText] = useState(task.text);
  const [draftDueDate, setDraftDueDate] = useState(task.dueDate || "");
  const [draftDueTime, setDraftDueTime] = useState(task.dueTime || "");
  const [editError, setEditError] = useState("");
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  const editInputRef = useRef(null);
  const editDateRef = useRef(null);
  const editButtonRef = useRef(null);

  useEffect(() => {
    if (isEditing) {
      editInputRef.current?.focus();
    }
  }, [isEditing]);

  function startEditing() {
    setIsConfirmingDelete(false);
    setDraftText(task.text);
    setDraftDueDate(task.dueDate || "");
    setDraftDueTime(task.dueTime || "");
    setEditError("");
    setIsEditing(true);
  }

  function cancelEditing() {
    setIsEditing(false);
    setDraftText(task.text);
    setDraftDueDate(task.dueDate || "");
    setDraftDueTime(task.dueTime || "");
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

    if (draftDueTime && !draftDueDate) {
      setEditError("Please select a due date when setting a due time.");
      editDateRef.current?.focus();
      return;
    }

    const todayKey = toDateKey(now);
    const dateChanged = draftDueDate !== (task.dueDate || "");
    if (draftDueDate && dateChanged && draftDueDate < todayKey) {
      setEditError("Due date cannot be in the past.");
      editDateRef.current?.focus();
      return;
    }

    onEdit(task.id, trimmed, draftDueDate, draftDueTime);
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

  function handleDraftDateChange(event) {
    const nextDate = event.target.value;
    setDraftDueDate(nextDate);
    if (editError && nextDate) {
      setEditError("");
    }
  }

  function handleDraftTimeChange(event) {
    const nextTime = event.target.value;
    setDraftDueTime(nextTime);
    if (editError && !nextTime) {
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
  const editDateId = `edit-date-${task.id}`;
  const editTimeId = `edit-time-${task.id}`;
  const editErrorId = `edit-error-${task.id}`;

  const todayKey = toDateKey(now);
  const dueStatus = getTaskDueStatus(task, now);
  const isOverdue = dueStatus === "overdue";
  const formattedDue = formatTaskDueDate(task.dueDate || "", task.dueTime || "");
  const hasTextError = Boolean(editError) && !draftText.trim();
  const hasDateError =
    Boolean(editError) &&
    ((Boolean(draftDueTime) && !draftDueDate) ||
      (Boolean(draftDueDate) &&
        draftDueDate !== (task.dueDate || "") &&
        draftDueDate < todayKey));

  return (
    <li
      className={`task-item${task.completed ? " is-completed" : ""}${
        dueStatus === "overdue" ? " is-overdue" : ""
      }`}
    >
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
              aria-invalid={hasTextError}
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

          <div className="task-form-schedule">
            <div className="schedule-field">
              <label htmlFor={editDateId} className="field-label">
                Due date
              </label>
              <input
                ref={editDateRef}
                id={editDateId}
                type="date"
                className="text-input schedule-input"
                min={todayKey}
                value={draftDueDate}
                onChange={handleDraftDateChange}
                onKeyDown={handleEditKeyDown}
                aria-invalid={hasDateError}
                aria-describedby={hasDateError ? editErrorId : undefined}
              />
            </div>
            <div className="schedule-field">
              <label htmlFor={editTimeId} className="field-label">
                Due time
              </label>
              <input
                id={editTimeId}
                type="time"
                className="text-input schedule-input"
                value={draftDueTime}
                onChange={handleDraftTimeChange}
                onKeyDown={handleEditKeyDown}
              />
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
          <label className={`task-label${isOverdue ? " is-disabled" : ""}`}>
            <input
              type="checkbox"
              className="task-checkbox"
              checked={task.completed}
              disabled={isOverdue}
              onChange={() => onToggle(task.id)}
              title={
                isOverdue
                  ? "Overdue tasks cannot be marked complete"
                  : undefined
              }
              aria-label={
                isOverdue
                  ? `"${task.text}" is overdue and cannot be marked complete`
                  : `Mark "${task.text}" as ${
                      task.completed ? "incomplete" : "complete"
                    }`
              }
            />
            <span className="task-content">
              <span className="task-text">{task.text}</span>
              {(formattedDue || dueStatus) && (
                <span className="task-meta">
                  {formattedDue && (
                    <span className="task-due">Due: {formattedDue}</span>
                  )}
                  {dueStatus === "overdue" && (
                    <span className="status-badge status-overdue">Overdue</span>
                  )}
                  {dueStatus === "due-today" && (
                    <span className="status-badge status-due-today">
                      Due today
                    </span>
                  )}
                </span>
              )}
            </span>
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
