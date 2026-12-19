const FILTERS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
  { value: "overdue", label: "Overdue" },
];

export function FilterBar({
  filter,
  onFilterChange,
  sortBy,
  onSortChange,
  activeCount,
  completedCount,
  onClearCompleted,
}) {
  const countLabel = activeCount === 1 ? "1 task left" : `${activeCount} tasks left`;

  return (
    <div className="filter-bar">
      <div className="filter-tabs" role="group" aria-label="Filter tasks">
        {FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            className="filter-btn"
            aria-pressed={filter === item.value}
            onClick={() => onFilterChange(item.value)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="filter-controls">
        <div className="sort-control">
          <label htmlFor="sort-tasks" className="field-label">
            Sort
          </label>
          <select
            id="sort-tasks"
            className="select-input"
            value={sortBy}
            onChange={(event) => onSortChange(event.target.value)}
          >
            <option value="created">Creation order</option>
            <option value="due">Due date (soonest first)</option>
          </select>
        </div>

        <div className="filter-meta">
          <p className="task-count">{countLabel}</p>
          <button
            type="button"
            className="btn clear-btn"
            onClick={onClearCompleted}
            disabled={completedCount === 0}
          >
            Clear completed
          </button>
        </div>
      </div>
    </div>
  );
}
