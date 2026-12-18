import { useRef, useState } from "react";

export function TaskForm({ onAddTask }) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = text.trim();

    if (!trimmed) {
      setError("Please enter a task before adding.");
      inputRef.current?.focus();
      return;
    }

    onAddTask(trimmed);
    setText("");
    setError("");
  }

  function handleChange(event) {
    const nextValue = event.target.value;
    setText(nextValue);
    if (error && nextValue.trim()) {
      setError("");
    }
  }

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
          onChange={handleChange}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "new-task-error" : undefined}
        />
        <button type="submit" className="btn btn-primary">
          Add
        </button>
      </div>
      {error && (
        <p id="new-task-error" className="form-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}

