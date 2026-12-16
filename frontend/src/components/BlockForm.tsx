import { type FormEvent, useId, useState } from "react";
import { createBlock, toApiError } from "../api";
import { toUtc } from "../rules";
import { errorText } from "../texts";
import { CheckIcon } from "./Icons";
import { QuarterHourSelect } from "./QuarterHourSelect";

type BlockFormProps = { wallboxId: number; onCreated(): void };

type DayAndTime = { day: string; time: string };

type Message = { kind: "success" | "error"; text: string };

const EMPTY: DayAndTime = { day: "", time: "" };

const TIMES_OF_DAY = Array.from({ length: 96 }, (_, quarter) => {
  const time = `${String(Math.floor(quarter / 4)).padStart(2, "0")}:${String((quarter % 4) * 15).padStart(2, "0")}`;
  return { value: time, label: time };
});

export function BlockForm({ wallboxId, onCreated }: BlockFormProps) {
  const [start, setStart] = useState(EMPTY);
  const [end, setEnd] = useState(EMPTY);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState<Message>();
  const canCreate = start.day !== "" && start.time !== "" && end.day !== "" && end.time !== "" && !sending;

  function change(set: (value: DayAndTime) => void) {
    return (value: DayAndTime) => {
      set(value);
      setMessage(undefined);
    };
  }

  async function create(event: FormEvent) {
    event.preventDefault();
    if (!canCreate) return;
    setSending(true);
    try {
      await createBlock(wallboxId, { start: toUtc(start.day, start.time), end: toUtc(end.day, end.time) });
      setMessage({ kind: "success", text: "Sperrzeit angelegt." });
      setStart(EMPTY);
      setEnd(EMPTY);
      onCreated();
    } catch (error) {
      setMessage({ kind: "error", text: errorText(toApiError(error).code, "block") });
    }
    setSending(false);
  }

  return (
    <form className="block-form" onSubmit={create}>
      <DayAndTimeFields legend="Start" value={start} onChange={change(setStart)} />
      <DayAndTimeFields legend="Ende" value={end} onChange={change(setEnd)} />
      <button type="submit" className="primary wide" disabled={!canCreate}>
        {sending ? "Wird angelegt …" : "Sperrzeit anlegen"}
      </button>
      {message &&
        (message.kind === "success" ? (
          <p className="message success plain" role="status">
            <span className="message-check" aria-hidden="true">
              <CheckIcon />
            </span>
            {message.text}
          </p>
        ) : (
          <p className="message error" role="alert">
            {message.text}
          </p>
        ))}
    </form>
  );
}

type DayAndTimeFieldsProps = { legend: string; value: DayAndTime; onChange(value: DayAndTime): void };

function DayAndTimeFields({ legend, value, onChange }: DayAndTimeFieldsProps) {
  const dayId = useId();
  return (
    <fieldset>
      <legend>{legend}</legend>
      <div className="field-pair">
        <div className="field">
          <label htmlFor={dayId}>Tag</label>
          <input id={dayId} type="date" value={value.day} onChange={(event) => onChange({ ...value, day: event.target.value })} />
        </div>
        <QuarterHourSelect label="Uhrzeit" value={value.time} options={TIMES_OF_DAY} onChange={(time) => onChange({ ...value, time })} />
      </div>
    </fieldset>
  );
}
