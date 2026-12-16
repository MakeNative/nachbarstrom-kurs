import type { AvailabilityWindow } from "../api";
import { weekdayName, windowsByWeekday } from "../format";

const DAY_MINUTES = 24 * 60;

function minutesOf(time: string): number {
  return Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
}

export function WeekBars({ availability, labelledBy }: { availability: AvailabilityWindow[]; labelledBy: string }) {
  const days = windowsByWeekday(availability);
  return (
    <>
      {days.length > 0 && (
        <div className="week-scale" aria-hidden="true">
          <span />
          <span className="week-scale-hours">
            {[0, 6, 12, 18, 24].map((hour) => (
              <span key={hour}>{hour}</span>
            ))}
          </span>
          <span />
        </div>
      )}
      <ul className="week-bars" aria-labelledby={labelledBy}>
        {days.map((day) => (
          <li key={day.weekday}>
            <span className="week-day">{weekdayName(day.weekday)}</span>{" "}
            <span className="week-bar" aria-hidden="true">
              {day.windows.map((window) => (
                <span
                  key={window.start}
                  style={{
                    left: `${(minutesOf(window.start) / DAY_MINUTES) * 100}%`,
                    width: `${((minutesOf(window.end) - minutesOf(window.start)) / DAY_MINUTES) * 100}%`,
                  }}
                />
              ))}
            </span>{" "}
            <span className="week-time">{day.text}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
