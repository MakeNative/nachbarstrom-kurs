import { type CSSProperties, useId, useState } from "react";
import { Link } from "react-router";
import {
  type HostBooking,
  type HostWallbox,
  type Person,
  deleteBlock,
  getHostBookings,
  getHostWallboxes,
  toApiError,
} from "../api";
import { Amount } from "../components/Amount";
import { BlockForm } from "../components/BlockForm";
import { Hero } from "../components/Hero";
import { HouseIcon, PinIcon } from "../components/Icons";
import { Initials } from "../components/Initials";
import { Notice } from "../components/Notice";
import { WallboxPhoto } from "../components/WallboxPhoto";
import { dateAndTimes, hostAmount, perKwh, statusLabel } from "../format";
import { LOADING, LOAD_ERROR, errorText } from "../texts";
import { type Loaded, useLoad } from "../use-load";

type HostData = { wallboxes: HostWallbox[]; bookings: HostBooking[] };

async function loadHost(hostId: number): Promise<HostData> {
  const [wallboxes, bookings] = await Promise.all([getHostWallboxes(hostId), getHostBookings(hostId)]);
  return { wallboxes, bookings };
}

export function HostPage({ person }: { person: Person }) {
  const isHost = person.role === "host";
  const host = useLoad(isHost ? () => loadHost(person.id) : null, [person.id]);
  return (
    <>
      <Hero page="host" photo={<img src="/photos/hero.jpg" alt="" />}>
        <h1>Gastgeber-Bereich</h1>
      </Hero>
      <div className="page-body host-sections">
        {isHost ? (
          <HostWallboxes host={host} />
        ) : (
          <Notice kind="role">Diese Seite ist für Gastgeber. Wähle oben einen Gastgeber aus.</Notice>
        )}
      </div>
    </>
  );
}

function HostWallboxes({ host }: { host: Loaded<HostData> }) {
  if (host.error) return <Notice kind="error">{LOAD_ERROR}</Notice>;
  if (!host.data || host.stale) return <Notice kind="loading">{LOADING}</Notice>;
  const { wallboxes, bookings } = host.data;
  if (wallboxes.length === 0) {
    return (
      <Notice kind="empty" sample={false} icon={<HouseIcon size={24} />}>
        Du bietest noch keine Wallbox an.
      </Notice>
    );
  }
  return wallboxes.map((wallbox, index) => (
    <WallboxSection
      key={wallbox.id}
      index={index}
      wallbox={wallbox}
      bookings={bookings.filter((booking) => booking.wallboxId === wallbox.id)}
      onChanged={host.reload}
    />
  ));
}

type WallboxSectionProps = { wallbox: HostWallbox; index: number; bookings: HostBooking[]; onChanged(): void };

function WallboxSection({ wallbox, index, bookings, onChanged }: WallboxSectionProps) {
  const headingId = useId();
  const bookingsId = useId();
  const blocksId = useId();
  const [deleting, setDeleting] = useState<number[]>([]);
  const [deleteError, setDeleteError] = useState<string>();

  async function remove(blockId: number) {
    setDeleting((ids) => [...ids, blockId]);
    setDeleteError(undefined);
    try {
      await deleteBlock(blockId);
    } catch (error) {
      setDeleteError(errorText(toApiError(error).code, "block"));
      setDeleting((ids) => ids.filter((id) => id !== blockId));
    }
    onChanged();
  }

  return (
    <section className="host-card" aria-labelledby={headingId} style={{ "--i": index } as CSSProperties}>
      <div className="host-head">
        <WallboxPhoto wallboxId={wallbox.id} price={perKwh(wallbox.pricePerKwhCents)} />
        <div className="host-head-text">
          <h2 id={headingId}>
            <Link to={`/wallboxes/${wallbox.id}`}>{wallbox.title}</Link>
          </h2>
          <p className="address">
            <PinIcon size={17} />
            {wallbox.address}
          </p>
        </div>
      </div>
      <div className="host-columns">
        <div className="host-column">
          <h3 id={bookingsId} className="eyebrow">
            Buchungen
          </h3>
          {bookings.length === 0 ? (
            <p className="empty-row">Noch keine Buchungen.</p>
          ) : (
            <ul className="host-bookings" aria-labelledby={bookingsId}>
              {bookings.map((booking) => (
                <li key={booking.id} className="host-booking">
                  <Initials name={booking.driverName} size={44} tone="yellow" />
                  <div className="host-booking-text">
                    <p className="host-booking-head">
                      <span className="driver-name">{booking.driverName}</span>{" "}
                      <span className={`tag ${booking.status}`}>{statusLabel(booking.status)}</span>
                    </p>
                    <p className="when">{dateAndTimes(booking)}</p>
                    <Amount parts={hostAmount(booking)} className="small" />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="host-column">
          <h3 id={blocksId} className="eyebrow">
            Sperrzeiten
          </h3>
          {wallbox.blocks.length === 0 ? (
            <p className="empty-row">Keine Sperrzeiten.</p>
          ) : (
            <ul className="block-rows" aria-labelledby={blocksId}>
              {wallbox.blocks.map((block) => (
                <li key={block.id} className={deleting.includes(block.id) ? "block-row leaving" : "block-row"}>
                  <span className="block-swatch" aria-hidden="true" />
                  <span className="block-when">{dateAndTimes(block)}</span>
                  <button type="button" className="outline" disabled={deleting.includes(block.id)} onClick={() => remove(block.id)}>
                    Löschen
                  </button>
                </li>
              ))}
            </ul>
          )}
          {deleteError && (
            <p className="message error" role="alert">
              {deleteError}
            </p>
          )}
          <BlockForm wallboxId={wallbox.id} onCreated={onChanged} />
        </div>
      </div>
    </section>
  );
}
