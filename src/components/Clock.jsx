import { formatClockTime, formatFullDate } from "../utils/dateUtils";

export function Clock({ now }) {
  return (
    <div className="clock" aria-label="Current date and time">
      <time className="clock-time" dateTime={now.toISOString()}>
        {formatClockTime(now)}
      </time>
      <span className="clock-date">{formatFullDate(now)}</span>
    </div>
  );
}

