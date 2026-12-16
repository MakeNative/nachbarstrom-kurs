import { HouseMark } from "./Icons";

const PHOTOS_BY_WALLBOX: Record<number, string> = {
  1: "marktplatz.jpg",
  2: "carport.jpg",
  3: "garage-2.jpg",
  4: "gaertnerei-2.jpg",
  5: "birkenweg.jpg",
  6: "scheune.jpg",
};

export function wallboxPhotoUrl(wallboxId: number): string | undefined {
  const file = PHOTOS_BY_WALLBOX[wallboxId];
  return file && `/photos/${file}`;
}

type WallboxPhotoProps = { wallboxId: number; price?: string; distance?: string; grey?: boolean };

export function WallboxPhoto({ wallboxId, price, distance, grey = false }: WallboxPhotoProps) {
  const url = wallboxPhotoUrl(wallboxId);
  return (
    <div className={grey ? "wallbox-photo grey" : "wallbox-photo"}>
      {url ? (
        <img src={url} alt="" />
      ) : (
        <div className="photo-placeholder" aria-hidden="true">
          <HouseMark size={120} />
        </div>
      )}
      {price && <span className="price-badge">{price}</span>}
      {distance && <span className="distance-badge">{distance}</span>}
    </div>
  );
}
