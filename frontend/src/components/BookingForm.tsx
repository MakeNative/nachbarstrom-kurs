import { type FormEvent, useId, useState } from "react";
import { type Booking, type TimeRange, type WallboxDetail, createBooking, toApiError } from "../api";
import { kwh, money, perKwh } from "../format";
import { isValidEstimatedKwh, localTime, pricePreviewCents } from "../rules";
import { errorText } from "../texts";
import { ArrowIcon } from "./Icons";
import { QuarterHourSelect } from "./QuarterHourSelect";

type BookingFormProps = {
  wallbox: WallboxDetail;
  driverId: number;
  reloadDay(): void;
  onBooked(booking: Booking): void;
  onEdit(chosen: TimeRange | undefined): void;
};

type Fields = { start: string; end: string; kwh: string };

const EMPTY_FIELDS: Fields = { start: "", end: "", kwh: "" };

const QUARTER_HOUR_MS = 15 * 60 * 1000;

const KWH_HINT = "Bitte gib eine Zahl über 0 und bis 200 ein, mit höchstens drei Nachkommastellen.";

const EMPTY_PRICE = "Hier erscheint der Preis, sobald du Start, Ende und kWh gewählt hast.";

export function BookingForm({ wallbox, driverId, reloadDay, onBooked, onEdit }: BookingFormProps) {
  const kwhId = useId();
  const [fields, setFields] = useState(EMPTY_FIELDS);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string>();

  const times = quarterHoursAcross(wallbox.day.windows).map((instant) => ({ value: instant, label: localTime(instant) }));
  const estimatedKwh = validKwh(fields.kwh);
  const kwhIsInvalid = fields.kwh.trim() !== "" && estimatedKwh === null;
  const canBook = fields.start !== "" && fields.end !== "" && estimatedKwh !== null && !sending;

  function change(changed: Partial<Fields>) {
    const next = { ...fields, ...changed };
    setFields(next);
    setError(undefined);
    onEdit(next.start !== "" && next.end !== "" ? { start: next.start, end: next.end } : undefined);
  }

  async function book(event: FormEvent) {
    event.preventDefault();
    if (estimatedKwh === null || !canBook) return;
    setSending(true);
    try {
      const booking = await createBooking({
        wallboxId: wallbox.id,
        driverId,
        start: fields.start,
        end: fields.end,
        estimatedKwh,
      });
      setFields(EMPTY_FIELDS);
      onBooked(booking);
      reloadDay();
    } catch (caught) {
      const { code, status } = toApiError(caught);
      setError(errorText(code, "booking"));
      if (status === 409) reloadDay();
    }
    setSending(false);
  }

  return (
    <form className="booking-form" onSubmit={book}>
      <div className="field-pair">
        <QuarterHourSelect label="Start" value={fields.start} options={times.slice(0, -1)} onChange={(start) => change({ start })} />
        <QuarterHourSelect label="Ende" value={fields.end} options={times.slice(1)} onChange={(end) => change({ end })} />
      </div>
      <div className="field kwh-field">
        <label htmlFor={kwhId}>Geschätzte kWh</label>
        <input
          id={kwhId}
          type="text"
          inputMode="decimal"
          size={8}
          value={fields.kwh}
          aria-invalid={kwhIsInvalid || undefined}
          onChange={(event) => change({ kwh: event.target.value })}
        />
      </div>
      <div className={`price-area ${priceState(kwhIsInvalid, estimatedKwh)}`} aria-live="polite">
        {kwhIsInvalid ? (
          <span className="price-hint">{KWH_HINT}</span>
        ) : estimatedKwh !== null ? (
          <PricePreview estimatedKwh={estimatedKwh} pricePerKwhCents={wallbox.pricePerKwhCents} />
        ) : (
          <span className="price-hint">{EMPTY_PRICE}</span>
        )}
      </div>
      <button type="submit" className="primary wide" disabled={!canBook}>
        {sending ? (
          "Wird gebucht …"
        ) : (
          <>
            Buchen
            <ArrowIcon />
          </>
        )}
      </button>
      {error && (
        <p className="message error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}

function priceState(kwhIsInvalid: boolean, estimatedKwh: number | null): string {
  if (kwhIsInvalid) return "invalid";
  return estimatedKwh === null ? "blank" : "filled";
}

function PricePreview({ estimatedKwh, pricePerKwhCents }: { estimatedKwh: number; pricePerKwhCents: number }) {
  return (
    <>
      <span className="price-lead">Voraussichtlich</span>{" "}
      <span className="price-row">
        <span className="price-figure">{money(pricePreviewCents(estimatedKwh, pricePerKwhCents))}</span>{" "}
        <span className="price-detail">
          ({kwh(estimatedKwh)} kWh × {perKwh(pricePerKwhCents)})
        </span>
      </span>
    </>
  );
}

function quarterHoursAcross(windows: TimeRange[]): string[] {
  const first = Math.ceil(Math.min(...windows.map((window) => Date.parse(window.start))) / QUARTER_HOUR_MS);
  const last = Math.floor(Math.max(...windows.map((window) => Date.parse(window.end))) / QUARTER_HOUR_MS);
  const instants: string[] = [];
  for (let quarterHour = first; quarterHour <= last; quarterHour++) {
    instants.push(new Date(quarterHour * QUARTER_HOUR_MS).toISOString());
  }
  return instants;
}

function validKwh(text: string): number | null {
  const trimmed = text.trim();
  if (!/^\d+([.,]\d+)?$/.test(trimmed)) return null;
  const value = Number(trimmed.replace(",", "."));
  return isValidEstimatedKwh(value) ? value : null;
}
