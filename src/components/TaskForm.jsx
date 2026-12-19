import { useEffect, useRef, useState } from "react";
import { toDateKey } from "../utils/dateUtils";

export function TaskForm({ onAddTask, defaultDate, now }) {
  const [text, setText] = useState("");
  const [dueDate, setDueDate] = useState(defaultDate || "");
  const [dueTime, setDueTime] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef(null);
  const dateInputRef = useRef(null);

  const todayKey = toDateKey(now || new Date());

  useEffect(() => {
    setDueDate(defaultDate || "");
  }, [defaultDate]);

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = text.trim();

    if (!trimmed) {
      setError("Please enter a task before adding.");
      inputRef.current?.focus();
      return;
    }

    if (dueTime && !dueDate) {
      setError("Please select a due date when setting a due time.");
      dateInputRef.current?.focus();
      return;
    }

    if (dueDate && dueDate < todayKey) {
      setError("Due date cannot be in the past.");
      dateInputRef.current?.focus();
      return;
    }

    onAddTask(trimmed, dueDate, dueTime);
    setText("");
    setDueDate(defaultDate || "");
    setDueTime("");
    setError("");
  }

  function handleTextChange(event) {
    const nextValue = event.target.value;
    setText(nextValue);
    if (error && nextValue.trim()) {
      setError("");
    }
  }

  function handleDateChange(event) {
    const nextDate = event.target.value;
    setDueDate(nextDate);
    if (error && nextDate) {
      setError("");
    }
  }

  function handleTimeChange(event) {
    const nextTime = event.target.value;
    setDueTime(nextTime);
    if (error && !nextTime) {
      setError("");
    }
  }

  const hasTextError = Boolean(error) && !text.trim();
  const hasDateError =
    Boolean(error) &&
    ((Boolean(dueTime) && !dueDate) || (Boolean(dueDate) && dueDate < todayKey));

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate>
      <label htmlFor="new-task-input" className="sr-only">
        Add a new task
      </label>
      <div className="task-form-row">
        <input
          ref={inputRef}
          id="new-task-input"
          type="text"
          className="text-input"
          placeholder="What needs to be done?"
          value={text}
          onChange={handleTextChange}
          aria-invalid={hasTextError}
          aria-describedby={error ? "new-task-error" : undefined}
        />
        <button type="submit" className="btn btn-primary">
          Add
        </button>
      </div>

      <div className="task-form-schedule">
        <div className="schedule-field">
          <label htmlFor="new-task-date" className="field-label">
            Due date
          </label>
          <input
            ref={dateInputRef}
            id="new-task-date"
            type="date"
            className="text-input schedule-input"
            min={todayKey}
            value={dueDate}
            onChange={handleDateChange}
            aria-invalid={hasDateError}
            aria-describedby={hasDateError ? "new-task-error" : undefined}
          />
        </div>
        <div className="schedule-field">
          <label htmlFor="new-task-time" className="field-label">
            Due time
          </label>
          <input
            id="new-task-time"
            type="time"
            className="text-input schedule-input"
            value={dueTime}
            onChange={handleTimeChange}
          />
        </div>
      </div>

      {error && (
        <p id="new-task-error" className="form-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
