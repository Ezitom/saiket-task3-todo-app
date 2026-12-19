import { useMemo, useState } from "react";
import {
  formatAccessibleDate,
  formatMonthYear,
  formatShortDisplayDate,
  getMonthGrid,
  toDateKey,
} from "../utils/dateUtils";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function Calendar({ tasks, selectedDate, onSelectDate, now }) {
  const [view, setView] = useState(() => ({
    year: now.getFullYear(),
    month: now.getMonth(),
  }));

  const todayKey = toDateKey(now);

  const taskCountsByDate = useMemo(() => {
    const counts = new Map();
    for (const task of tasks) {
      if (task.dueDate) {
        counts.set(task.dueDate, (counts.get(task.dueDate) || 0) + 1);
      }
    }
    return counts;
  }, [tasks]);

  const monthCells = useMemo(
    () => getMonthGrid(view.year, view.month),
    [view.year, view.month]
  );

  function goToPrevMonth() {
    setView((prev) => {
      if (prev.month === 0) {
        return { year: prev.year - 1, month: 11 };
      }
      return { year: prev.year, month: prev.month - 1 };
    });
  }

  function goToNextMonth() {
    setView((prev) => {
      if (prev.month === 11) {
        return { year: prev.year + 1, month: 0 };
      }
      return { year: prev.year, month: prev.month + 1 };
    });
  }

  function goToToday() {
    setView({ year: now.getFullYear(), month: now.getMonth() });
  }

  function handleDayClick(cell) {
    if (cell.dateKey < todayKey) {
      return;
    }
    if (!cell.inCurrentMonth) {
      setView({ year: cell.year, month: cell.month });
    }
    if (selectedDate === cell.dateKey) {
      onSelectDate("");
    } else {
      onSelectDate(cell.dateKey);
    }
  }

  return (
    <section className="calendar-panel" aria-label="Task calendar">
      <div className="calendar-header">
        <h2 className="calendar-title">
          {formatMonthYear(view.year, view.month)}
        </h2>
        <div className="calendar-nav">
          <button
            type="button"
            className="btn btn-icon calendar-nav-btn"
            onClick={goToPrevMonth}
            aria-label="Previous month"
            title="Previous month"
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
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
          <button
            type="button"
            className="btn calendar-today-btn"
            onClick={goToToday}
          >
            Today
          </button>
          <button
            type="button"
            className="btn btn-icon calendar-nav-btn"
            onClick={goToNextMonth}
            aria-label="Next month"
            title="Next month"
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
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>
      </div>

      <div className="calendar-weekdays" aria-hidden="true">
        {WEEKDAYS.map((dayName) => (
          <span key={dayName} className="calendar-weekday">
            {dayName}
          </span>
        ))}
      </div>

      <div className="calendar-grid" role="grid" aria-label={formatMonthYear(view.year, view.month)}>
        {monthCells.map((cell) => {
          const count = taskCountsByDate.get(cell.dateKey) || 0;
          const isPast = cell.dateKey < todayKey;
          const isToday = cell.dateKey === todayKey;
          const isSelected = cell.dateKey === selectedDate;
          const taskLabel =
            count === 0 ? "no tasks" : count === 1 ? "1 task" : `${count} tasks`;
          const accessibleLabel = isPast
            ? `${formatAccessibleDate(cell.dateKey)}, ${taskLabel}, past date`
            : `${formatAccessibleDate(cell.dateKey)}, ${taskLabel}`;

          const classNames = ["calendar-day"];
          if (!cell.inCurrentMonth) {
            classNames.push("is-outside");
          }
          if (isPast) {
            classNames.push("is-past");
          }
          if (isToday) {
            classNames.push("is-today");
          }
          if (isSelected) {
            classNames.push("is-selected");
          }

          return (
            <button
              key={cell.dateKey}
              type="button"
              className={classNames.join(" ")}
              onClick={() => handleDayClick(cell)}
              disabled={isPast}
              aria-pressed={isSelected}
              aria-label={accessibleLabel}
            >
              <span className="calendar-day-num">{cell.day}</span>
              {count > 0 && (
                <span className="calendar-day-badge" aria-hidden="true">
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {selectedDate && (
        <div className="calendar-footer">
          <p className="calendar-selected-info">
            Showing: <strong>{formatShortDisplayDate(selectedDate)}</strong>
          </p>
          <button
            type="button"
            className="btn clear-date-btn"
            onClick={() => onSelectDate("")}
          >
            Clear date filter
          </button>
        </div>
      )}
    </section>
  );
}

