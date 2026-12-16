import { type CSSProperties, useId, useState } from "react";
import { Link } from "react-router";
import { type WallboxListItem, getNearbyWallboxes } from "../api";
import { Hero } from "../components/Hero";
import { ArrowIcon, ClockIcon, PinIcon } from "../components/Icons";
import { Initials } from "../components/Initials";
import { Notice } from "../components/Notice";
import { WallboxPhoto } from "../components/WallboxPhoto";
import { availabilityLine, kilometers, kilowatts, perKwh, perMinute, plugName } from "../format";
import { LOADING, LOAD_ERROR } from "../texts";
import { type Loaded, useLoad } from "../use-load";

const MARKETPLACE = { lat: 51.1, lng: 10.2 };

const RADII_KM = [5, 10, 20];

export function NearbyPage() {
  const radiusName = useId();
  const [radiusKm, setRadiusKm] = useState(10);
  const wallboxes = useLoad(() => getNearbyWallboxes(MARKETPLACE.lat, MARKETPLACE.lng, radiusKm), [radiusKm]);
  return (
    <>
      <Hero page="nearby" photo={<img src="/photos/hero.jpg" alt="" />}>
        <h1>
          <span className="line">Laden bei</span> <span className="line">Nachbarn.</span>
        </h1>
      </Hero>
      <div className="page-body">
        <div className="location-bar">
          <div className="location">
            <span className="icon-circle" aria-hidden="true">
              <PinIcon size={22} />
            </span>
            <span className="location-text">
              <span className="location-label">Standort</span>
              <span className="location-value">Lindenau, Marktplatz</span>
            </span>
          </div>
          <div className="radius-pills" role="radiogroup" aria-label="Umkreis">
            {RADII_KM.map((radius) => (
              <label key={radius} className="radius-pill">
                <input
                  type="radio"
                  className="visually-hidden"
                  name={radiusName}
                  value={radius}
                  checked={radius === radiusKm}
                  onChange={() => setRadiusKm(radius)}
                />
                {`${radius} km`}
              </label>
            ))}
          </div>
        </div>
        <h2 className="count-heading">{countHeading(wallboxes)}</h2>
        <WallboxList wallboxes={wallboxes} radiusKm={radiusKm} />
      </div>
    </>
  );
}

function countHeading(wallboxes: Loaded<WallboxListItem[]>): string {
  const count = !wallboxes.error && !wallboxes.stale ? wallboxes.data?.length : undefined;
  if (!count) return "Wallboxen in der Nähe";
  return count === 1 ? "1 Wallbox in der Nähe" : `${count} Wallboxen in der Nähe`;
}

function WallboxList({ wallboxes, radiusKm }: { wallboxes: Loaded<WallboxListItem[]>; radiusKm: number }) {
  if (wallboxes.error) return <Notice kind="error">{LOAD_ERROR}</Notice>;
  if (!wallboxes.data || wallboxes.stale) return <Notice kind="loading">{LOADING}</Notice>;
  if (wallboxes.data.length === 0) return <Notice kind="empty">Im Umkreis von {radiusKm} km gibt es keine Wallbox.</Notice>;
  return (
    <ul className="wallbox-cards">
      {wallboxes.data.map((wallbox, index) => (
        <WallboxCard key={wallbox.id} wallbox={wallbox} index={index} />
      ))}
    </ul>
  );
}

function WallboxCard({ wallbox, index }: { wallbox: WallboxListItem; index: number }) {
  const isNearest = index === 0;
  const times = availabilityLine(wallbox.availability);
  return (
    <li className={isNearest ? "wallbox-card nearest" : "wallbox-card"} style={{ "--i": index } as CSSProperties}>
      <WallboxPhoto
        wallboxId={wallbox.id}
        distance={`${kilometers(wallbox.distanceKm)} entfernt`}
      />
      <div className="card-body">
        <p className="host-line">
          <Initials name={wallbox.hostName} size={isNearest ? 40 : 32} tone="soft" />
          <span>Angeboten von {wallbox.hostName}</span>
        </p>
        <p className="card-title">
          <Link to={`/wallboxes/${wallbox.id}`} className="card-link">
            {wallbox.title}
          </Link>
        </p>
        <p className="quote">{wallbox.description}</p>
        <div className="card-facts">
          <p className="facts">
            <span>{kilowatts(wallbox.powerKw)}</span>
            <span>{perKwh(wallbox.pricePerKwhCents)}</span>
            <span>{plugName(wallbox.plug)}</span>
            <span>Standgebühr {perMinute(wallbox.idleFeePerMinuteCents)}</span>
          </p>
          {times && (
            <p className="times">
              <ClockIcon size={isNearest ? 16 : 15} />
              {times}
            </p>
          )}
        </div>
        {isNearest && (
          <Link to={`/wallboxes/${wallbox.id}`} className="button primary choose">
            Ladefenster wählen
            <ArrowIcon />
          </Link>
        )}
      </div>
    </li>
  );
}
