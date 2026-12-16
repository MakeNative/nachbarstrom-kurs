import type { Context } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";

export type ErrorCode =
  | "invalid_input"
  | "end_before_start"
  | "not_quarter_hour"
  | "invalid_duration"
  | "start_in_past"
  | "not_found"
  | "outside_availability"
  | "blocked"
  | "overlap"
  | "already_started"
  | "not_booked"
  | "internal";

const ERRORS: Record<ErrorCode, { status: ContentfulStatusCode; message: string }> = {
  invalid_input: { status: 400, message: "The request has missing or invalid fields." },
  end_before_start: { status: 400, message: "The end must lie after the start." },
  not_quarter_hour: { status: 400, message: "Start and end must fall on a quarter hour." },
  invalid_duration: { status: 400, message: "A booking must last from 30 minutes to 8 hours." },
  start_in_past: { status: 400, message: "The start must lie in the future." },
  not_found: { status: 404, message: "Not found." },
  outside_availability: { status: 409, message: "The time window does not lie inside one availability window." },
  blocked: { status: 409, message: "The host has blocked the wallbox during this time window." },
  overlap: { status: 409, message: "The time window overlaps an active booking." },
  already_started: { status: 409, message: "The booking has started and can no longer be cancelled." },
  not_booked: { status: 409, message: "The booking is already cancelled or completed." },
  internal: { status: 500, message: "Something went wrong on the server." },
};

export function fail(c: Context, code: ErrorCode, message = ERRORS[code].message): Response {
  return c.json({ error: code, message }, ERRORS[code].status);
}
