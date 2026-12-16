import { type CSSProperties, useState } from "react";
import { Link } from "react-router";
import { type Booking, type DriverBooking, type Person, cancelBooking, getDriverBookings, toApiError } from "../api";
import { Amount } from "../components/Amount";
import { Hero } from "../components/Hero";
import { ArrowIcon, CalendarIcon, CheckIcon } from "../components/Icons";
import { Notice } from "../components/Notice";
import { WallboxPhoto } from "../components/WallboxPhoto";
import { dateAndTimes, driverAmount, money, statusLabel } from "../format";
import { cancellationFeeCents, checkCancellation } from "../rules";
import { LOADING, LOAD_ERROR, errorText } from "../texts";
import { type Loaded, useLoad } from "../use-load";

export function BookingsPage({ person }: { person: Person }) {
  const isDriver = person.role === "driver";
  const bookings = useLoad(isDriver ? () => getDriverBookings(person.id) : null, [person.id]);
  return (
    <>
      <Hero page="bookings" photo={<img src="/photos/birkenweg.jpg" alt="" />}>
        <h1>Meine Buchungen</h1>
      </Hero>
      <div className="page-body">
        {isDriver ? (
          <BookingList bookings={bookings} />
        ) : (
          <Notice kind="role">Diese Seite ist für Fahrer. Wähle oben einen Fahrer aus.</Notice>
        )}
      </div>
    </>
  );
}

function BookingList({ bookings }: { bookings: Loaded<DriverBooking[]> }) {
  if (bookings.error) return <Notice kind="error">{LOAD_ERROR}</Notice>;
  if (!bookings.data || bookings.stale) return <Notice kind="loading">{LOADING}</Notice>;
  if (bookings.data.length === 0) {
    return (
      <Notice
        kind="nobookings"
        action={
          <Link to="/" className="button primary">
            Wallboxen in der Nähe
            <ArrowIcon />
          </Link>
        }
      >
        Du hast noch keine Buchungen.
      </Notice>
    );
  }
  return (
    <ul className="booking-entries">
      {bookings.data.map((booking, index) => (
        <BookingEntry key={booking.id} booking={booking} index={index} onChanged={bookings.reload} />
      ))}
    </ul>
  );
}

type Confirmation = { refusal: string | null; feeCents: number };

type Message = { kind: "success" | "error"; text: string };

type BookingEntryProps = { booking: DriverBooking; index: number; onChanged(): void };

function BookingEntry({ booking, index, onChanged }: BookingEntryProps) {
  const [cancelled, setCancelled] = useState<Booking>();
  const [confirmation, setConfirmation] = useState<Confirmation>();
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState<Message>();
  const shown = cancelled ?? booking;
  const canCancel = checkCancellation(shown, new Date().toISOString()) === null;

  function openConfirmation() {
    const now = new Date().toISOString();
    setMessage(undefined);
    setConfirmation({ refusal: checkCancellation(shown, now), feeCents: cancellationFeeCents(shown, now) });
  }

  async function cancel() {
    setSending(true);
    try {
      const result = await cancelBooking(booking.id);
      setCancelled(result);
      setMessage({
        kind: "success",
        text: result.cancellationFeeCents
          ? `Storniert. Gebühr: ${money(result.cancellationFeeCents)}.`
          : "Storniert. Keine Gebühr.",
      });
    } catch (error) {
      setMessage({ kind: "error", text: errorText(toApiError(error).code, "booking") });
    }
    setSending(false);
    setConfirmation(undefined);
    onChanged();
  }

  return (
    <li className="booking-entry" style={{ "--i": index } as CSSProperties}>
      <WallboxPhoto wallboxId={booking.wallboxId} grey={shown.status === "cancelled"} />
      <div className="entry-body">
        <div className="entry-main">
          <p className="entry-title-line">
            <Link to={`/wallboxes/${booking.wallboxId}`} className="entry-title">
              {booking.wallboxTitle}
            </Link>{" "}
            <span className={`tag ${shown.status}`}>{statusLabel(shown.status)}</span>
          </p>
          <p className="when">
            <CalendarIcon size={17} />
            {dateAndTimes(shown)}
          </p>
        </div>
        <div className="entry-side">
          <Amount parts={driverAmount(shown)} />
          {canCancel && !confirmation && (
            <button type="button" className="outline" onClick={openConfirmation}>
              Stornieren
            </button>
          )}
        </div>
        {confirmation &&
          (confirmation.refusal ? (
            <p className="message error" role="alert">
              {errorText(confirmation.refusal, "booking")}
            </p>
          ) : (
            <div className="confirm">
              <div className="confirm-inner">
                <p className="confirm-question">
                  {confirmation.feeCents === 0
                    ? "Kostenlos stornieren?"
                    : `Stornieren kostet ${money(confirmation.feeCents)} (50 % der Preisvorschau).`}
                </p>
                <p className="button-row">
                  <button type="button" className="danger" disabled={sending} onClick={cancel}>
                    Ja, stornieren
                  </button>
                  <button type="button" className="neutral" disabled={sending} autoFocus onClick={() => setConfirmation(undefined)}>
                    Nicht stornieren
                  </button>
                </p>
              </div>
            </div>
          ))}
        {message &&
          (message.kind === "success" ? (
            <p className="message success" role="status">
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
      </div>
    </li>
  );
}
