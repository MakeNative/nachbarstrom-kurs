import { type ReactNode, useId, useState } from "react";
import { Link, useParams } from "react-router";
import { type Booking, type Person, type TimeRange, type WallboxDetail, getWallbox } from "../api";
import { BookingForm } from "../components/BookingForm";
import { DayBar } from "../components/DayBar";
import { Hero } from "../components/Hero";
import { ArrowIcon, BoltIcon, CheckIcon, ClockIcon, MoonIcon, PersonIcon, PinIcon, PlugIcon } from "../components/Icons";
import { Initials } from "../components/Initials";
import { Notice } from "../components/Notice";
import { WallboxPhoto } from "../components/WallboxPhoto";
import { WeekBars } from "../components/WeekBars";
import { dateAndTimes, kilowatts, money, perKwh, plugName, timesOfDay } from "../format";
import { localDate } from "../rules";
import { LOADING, LOAD_ERROR, UNKNOWN_WALLBOX } from "../texts";
import { type Loaded, useLoad } from "../use-load";

const KIND_LABELS = { booking: "Buchung", block: "Sperrzeit" };

export function WallboxPage({ person }: { person: Person }) {
  const { id = "" } = useParams();
  const availabilityId = useId();
  const today = localDate(new Date().toISOString());
  const [day, setDay] = useState(today);
  const dayIsValid = day !== "" && day >= today;
  const loaded = useLoad(dayIsValid ? () => getWallbox(id, day) : null, [id, day]);
  const wallbox = loaded.data?.id === Number(id) ? loaded.data : undefined;

  if (!wallbox) {
    if (loaded.error?.code === "not_found") {
      return (
        <div className="page-body page-notice">
          <Notice
            kind="unknown"
            action={
              <Link to="/" className="button primary">
                Zur Übersicht
                <ArrowIcon />
              </Link>
            }
          >
            {UNKNOWN_WALLBOX}
          </Notice>
        </div>
      );
    }
    if (loaded.error) {
      return (
        <div className="page-body page-notice">
          <Notice kind="error">{LOAD_ERROR}</Notice>
        </div>
      );
    }
    return (
      <div className="page-body page-notice">
        <Notice kind="loading">{LOADING}</Notice>
      </div>
    );
  }

  return (
    <>
      <Hero
        page="wallbox"
        photo={<WallboxPhoto wallboxId={wallbox.id} />}
        top={<span className="price-badge">{perKwh(wallbox.pricePerKwhCents)}</span>}
      >
        <h1>{wallbox.title}</h1>
        <div className="hero-meta">
          <span className="host-line">
            <Initials name={wallbox.hostName} size={32} tone="yellow" />
            <span>Angeboten von {wallbox.hostName}</span>
          </span>
          <span className="address">
            <PinIcon size={17} />
            {wallbox.address}
          </span>
        </div>
      </Hero>
      <div className="page-body wallbox-layout">
        <div className="tiles">
          <Tile icon={<BoltIcon size={18} />} value={kilowatts(wallbox.powerKw)} label="Leistung" />
          <Tile icon={<PlugIcon size={18} />} value={plugName(wallbox.plug)} label="Stecker" />
          <Tile
            icon={<ClockIcon size={18} />}
            value={money(wallbox.idleFeePerMinuteCents)}
            label="Standgebühr je angefangene Minute, ab 15 Minuten nach Ladeende"
            wide
          />
        </div>
        <BookingCard
          key={person.id}
          wallbox={wallbox}
          person={person}
          day={day}
          today={today}
          dayIsValid={dayIsValid}
          loaded={loaded}
          onDayChange={setDay}
        />
        <section className="info-card description-card">
          <h2 className="eyebrow">Beschreibung</h2>
          <p className="quote">{wallbox.description}</p>
          <p className="quote-by">
            <Initials name={wallbox.hostName} size={40} tone="soft" />
            <span>{wallbox.hostName} über die Wallbox</span>
          </p>
        </section>
        <section className="info-card availability-card">
          <h2 className="eyebrow" id={availabilityId}>
            Verfügbarkeit
          </h2>
          <WeekBars availability={wallbox.availability} labelledBy={availabilityId} />
          {wallbox.availability.length === 0 && <p className="muted">Keine Zeiten eingetragen.</p>}
        </section>
      </div>
    </>
  );
}

function Tile({ icon, value, label, wide = false }: { icon: ReactNode; value: string; label: string; wide?: boolean }) {
  return (
    <div className={wide ? "tile wide" : "tile"}>
      <span className="icon-circle small" aria-hidden="true">
        {icon}
      </span>
      <span className="tile-value">{value}</span>
      <span className="tile-label">{label}</span>
    </div>
  );
}

type BookingCardProps = {
  wallbox: WallboxDetail;
  person: Person;
  day: string;
  today: string;
  dayIsValid: boolean;
  loaded: Loaded<WallboxDetail>;
  onDayChange(day: string): void;
};

function BookingCard({ wallbox, person, day, today, dayIsValid, loaded, onDayChange }: BookingCardProps) {
  const headingId = useId();
  const dayId = useId();
  const [booked, setBooked] = useState<Booking>();
  const [chosen, setChosen] = useState<TimeRange>();

  function changeDay(value: string) {
    setBooked(undefined);
    setChosen(undefined);
    onDayChange(value);
  }

  function edit(range: TimeRange | undefined) {
    setBooked(undefined);
    setChosen(range);
  }

  function book(booking: Booking) {
    setBooked(booking);
    setChosen(undefined);
  }

  return (
    <section className="booking-card" aria-labelledby={headingId}>
      <h2 id={headingId}>Ladefenster wählen</h2>
      {booked && <BookedArea booking={booked} />}
      <div className="field day-field">
        <label htmlFor={dayId}>Tag</label>
        <input id={dayId} type="date" value={day} min={today} onChange={(event) => changeDay(event.target.value)} />
      </div>
      {dayIsValid &&
        (loaded.error ? (
          <p className="message error" role="alert">
            {LOAD_ERROR}
          </p>
        ) : loaded.stale ? (
          <div className="day-loading">
            <p className="muted">{LOADING}</p>
            <div className="day-loading-bar" aria-hidden="true" />
          </div>
        ) : (
          <DayOfWallbox wallbox={wallbox} person={person} reloadDay={loaded.reload} chosen={chosen} onBooked={book} onEdit={edit} />
        ))}
    </section>
  );
}

function BookedArea({ booking }: { booking: Booking }) {
  return (
    <div className="booked-area">
      <span className="booked-check" aria-hidden="true">
        <CheckIcon size={28} />
      </span>
      <p className="booked-text" role="status">
        <span className="booked-title">Gebucht:</span> <span className="booked-when">{dateAndTimes(booking)},</span>{" "}
        <span className="booked-amount">
          voraussichtlich <span className="booked-figure">{money(booking.pricePreviewCents)}</span>.
        </span>
      </p>
      <Link to="/bookings" className="button yellow">
        Zu meinen Buchungen
        <ArrowIcon />
      </Link>
    </div>
  );
}

type DayOfWallboxProps = {
  wallbox: WallboxDetail;
  person: Person;
  reloadDay(): void;
  chosen?: TimeRange;
  onBooked(booking: Booking): void;
  onEdit(chosen: TimeRange | undefined): void;
};

function DayOfWallbox({ wallbox, person, reloadDay, chosen, onBooked, onEdit }: DayOfWallboxProps) {
  const freeId = useId();
  const busyId = useId();
  const { day } = wallbox;
  if (day.windows.length === 0) {
    return (
      <p className="day-note">
        <span className="day-note-icon" aria-hidden="true">
          <MoonIcon size={22} />
        </span>
        An diesem Tag ist die Wallbox nicht verfügbar.
      </p>
    );
  }
  return (
    <>
      <DayBar day={day} chosen={chosen} />
      <div className="slots">
        <div className="slot-column">
          <h2 id={freeId} className="slot-heading free">
            Frei
          </h2>
          {day.free.length === 0 ? (
            <p className="muted">An diesem Tag ist nichts mehr frei.</p>
          ) : (
            <ul className="slot-list" aria-labelledby={freeId}>
              {day.free.map((free) => (
                <li key={free.start} className="slot free">
                  {timesOfDay(free, day.end)}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="slot-column">
          <h2 id={busyId} className="slot-heading busy">
            Belegt
          </h2>
          {day.busy.length === 0 ? (
            <p className="muted">Nichts belegt.</p>
          ) : (
            <ul className="slot-list" aria-labelledby={busyId}>
              {day.busy.map((busy, position) => (
                <li key={position} className="slot busy">
                  <span className="slot-time">{timesOfDay(busy, day.end)}</span>
                  <span className="visually-hidden"> · </span>
                  <span className="slot-kind">{KIND_LABELS[busy.kind]}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      {person.role === "driver" ? (
        <BookingForm key={day.date} wallbox={wallbox} driverId={person.id} reloadDay={reloadDay} onBooked={onBooked} onEdit={onEdit} />
      ) : (
        <p className="day-note host-hint">
          <span className="day-note-icon" aria-hidden="true">
            <PersonIcon size={22} />
          </span>
          Zum Buchen wähle oben einen Fahrer aus.
        </p>
      )}
    </>
  );
}
