const FILTERS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
];

export function FilterBar({
  filter,
  onFilterChange,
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
  );
}

