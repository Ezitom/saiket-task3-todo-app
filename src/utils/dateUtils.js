const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const WEEKDAY_LONG = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const MONTH_LONG = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function padTwo(num) {
  return String(num).padStart(2, "0");
}

export function toDateKey(date) {
  return `${date.getFullYear()}-${padTwo(date.getMonth() + 1)}-${padTwo(
    date.getDate()
  )}`;
}

export function parseDateKey(dateStr) {
  if (typeof dateStr !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return null;
  }
  const [year, month, day] = dateStr.split("-").map(Number);
  const parsed = new Date(year, month - 1, day);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null;
  }
  return parsed;
}

export function isValidDateString(value) {
  return value === "" || parseDateKey(value) !== null;
}

export function isValidTimeString(value) {
  if (value === "") {
    return true;
  }
  if (typeof value !== "string" || !/^\d{2}:\d{2}$/.test(value)) {
    return false;
  }
  const [hours, minutes] = value.split(":").map(Number);
  return hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59;
}

export function getTaskDueDateTime(dueDate, dueTime) {
  const dateObj = parseDateKey(dueDate);
  if (!dateObj) {
    return null;
  }
  if (dueTime && isValidTimeString(dueTime)) {
    const [hours, minutes] = dueTime.split(":").map(Number);
    dateObj.setHours(hours, minutes, 0, 0);
  } else {
    dateObj.setHours(23, 59, 59, 999);
  }
  return dateObj;
}

export function getTaskDueStatus(task, now) {
  if (!task || task.completed || !task.dueDate) {
    return null;
  }
  const dueDateTime = getTaskDueDateTime(task.dueDate, task.dueTime || "");
  if (!dueDateTime) {
    return null;
  }
  if (now.getTime() > dueDateTime.getTime()) {
    return "overdue";
  }
  if (task.dueDate === toDateKey(now)) {
    return "due-today";
  }
  return null;
}

function formatTime12Hour(hours, minutes) {
  const period = hours >= 12 ? "PM" : "AM";
  const displayHour = hours % 12 === 0 ? 12 : hours % 12;
  return `${displayHour}:${padTwo(minutes)} ${period}`;
}

export function formatTaskDueDate(dueDate, dueTime) {
  const dateObj = parseDateKey(dueDate);
  if (!dateObj) {
    return "";
  }
  const dayName = WEEKDAY_SHORT[dateObj.getDay()];
  const dayNum = dateObj.getDate();
  const monthName = MONTH_SHORT[dateObj.getMonth()];
  const year = dateObj.getFullYear();
  const datePart = `${dayName}, ${dayNum} ${monthName} ${year}`;

  if (dueTime && isValidTimeString(dueTime)) {
    const [hours, minutes] = dueTime.split(":").map(Number);
    return `${datePart}, ${formatTime12Hour(hours, minutes)}`;
  }

  return datePart;
}

export function formatClockTime(date) {
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = date.getSeconds();
  const period = hours >= 12 ? "PM" : "AM";
  const displayHour = hours % 12 === 0 ? 12 : hours % 12;
  return `${padTwo(displayHour)}:${padTwo(minutes)}:${padTwo(seconds)} ${period}`;
}

export function formatFullDate(date) {
  const dayName = WEEKDAY_LONG[date.getDay()];
  const dayNum = date.getDate();
  const monthName = MONTH_LONG[date.getMonth()];
  const year = date.getFullYear();
  return `${dayName}, ${dayNum} ${monthName} ${year}`;
}

export function formatAccessibleDate(dateKey) {
  const dateObj = parseDateKey(dateKey);
  if (!dateObj) {
    return dateKey;
  }
  return `${dateObj.getDate()} ${MONTH_LONG[dateObj.getMonth()]} ${dateObj.getFullYear()}`;
}

export function formatShortDisplayDate(dateKey) {
  const dateObj = parseDateKey(dateKey);
  if (!dateObj) {
    return dateKey;
  }
  return `${dateObj.getDate()} ${MONTH_SHORT[dateObj.getMonth()]} ${dateObj.getFullYear()}`;
}

export function formatMonthYear(year, monthIndex) {
  return `${MONTH_LONG[monthIndex]} ${year}`;
}

export function getMonthGrid(year, monthIndex) {
  const firstOfMonth = new Date(year, monthIndex, 1);
  // Convert Sunday=0..Saturday=6 into Monday=0..Sunday=6
  const startOffset = (firstOfMonth.getDay() + 6) % 7;
  const gridStart = new Date(year, monthIndex, 1 - startOffset);

  const cells = [];
  for (let i = 0; i < 42; i += 1) {
    const cellDate = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + i
    );
    cells.push({
      dateKey: toDateKey(cellDate),
      day: cellDate.getDate(),
      year: cellDate.getFullYear(),
      month: cellDate.getMonth(),
      inCurrentMonth:
        cellDate.getFullYear() === year && cellDate.getMonth() === monthIndex,
    });
  }
  return cells;
}

export function compareTasksByDueDate(a, b) {
  const aDue = a.dueDate ? getTaskDueDateTime(a.dueDate, a.dueTime || "") : null;
  const bDue = b.dueDate ? getTaskDueDateTime(b.dueDate, b.dueTime || "") : null;

  if (aDue && bDue) {
    return aDue.getTime() - bDue.getTime();
  }
  if (aDue && !bDue) {
    return -1;
  }
  if (!aDue && bDue) {
    return 1;
  }
  return 0;
}

