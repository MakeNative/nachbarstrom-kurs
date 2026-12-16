import type { CSSProperties } from "react";
import type { Day, TimeRange } from "../api";
import { localTime } from "../rules";

const MINUTE_MS = 60 * 1000;

type Segment = { range: TimeRange; kind: "free" | "booking" | "block" };

export function DayBar({ day, chosen }: { day: Day; chosen?: TimeRange }) {
  const spanStart = Math.min(...day.windows.map((window) => Date.parse(window.start)));
  const spanEnd = Math.max(...day.windows.map((window) => Date.parse(window.end)));
  const spanMs = spanEnd - spanStart;

  function placed({ start, end }: TimeRange): CSSProperties {
    const from = Math.max(Date.parse(start), spanStart);
    const to = Math.min(Date.parse(end), spanEnd);
    return { left: `${((from - spanStart) / spanMs) * 100}%`, width: `${(Math.max(to - from, 0) / spanMs) * 100}%` };
  }

  const segments: Segment[] = [
    ...day.free.map((range) => ({ range, kind: "free" as const })),
    ...day.busy.map((busy) => ({ range: busy, kind: busy.kind })),
  ].sort((a, b) => a.range.start.localeCompare(b.range.start));

  return (
    <div className="day-bar" aria-hidden="true">
      <div className="day-bar-track">
        {segments.map((segment, index) => (
          <span key={index} className={`day-segment ${segment.kind}`} style={placed(segment.range)} />
        ))}
        {chosen && <span className="day-segment chosen" style={placed(chosen)} />}
      </div>
      <div className="day-bar-hours">
        {hourMarks(spanStart, spanMs).map((mark, index, marks) => (
          <span key={mark.label} style={{ left: `${mark.offset * 100}%` }}>
            {index === marks.length - 1 ? `${mark.label} Uhr` : mark.label}
          </span>
        ))}
      </div>
    </div>
  );
}

function hourMarks(spanStart: number, spanMs: number): { label: string; offset: number }[] {
  const [hours, minutes] = localTime(new Date(spanStart).toISOString()).split(":").map(Number);
  const startMinutes = hours * 60 + minutes;
  const spanMinutes = spanMs / MINUTE_MS;
  const marks: { label: string; offset: number }[] = [];
  for (let hour = Math.ceil(startMinutes / 120) * 2; (hour * 60 - startMinutes) <= spanMinutes; hour += 2) {
    marks.push({ label: String(hour).padStart(2, "0"), offset: (hour * 60 - startMinutes) / spanMinutes });
  }
  return marks;
}
