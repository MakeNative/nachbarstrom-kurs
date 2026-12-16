import type { DatabaseSync } from "node:sqlite";
import {
  cancelBooking,
  completeBooking,
  hasPeople,
  insertBlock,
  insertBooking,
  insertPerson,
  insertWallbox,
} from "./db.js";
import type { Person, Wallbox } from "./db.js";
import type { AvailabilityWindow } from "./rules/bookable.js";
import { cancellationFeeCents } from "./rules/cancellation.js";
import { completionAmounts } from "./rules/completion.js";
import { addDays, localDate, toUtc, weekdayOf } from "./rules/local-time.js";
import { pricePreviewCents } from "./rules/price-preview.js";

type SampleWallbox = Omit<Wallbox, "hostName"> & { availability: AvailabilityWindow[] };

type SampleBooking = {
  wallbox: SampleWallbox;
  driverId: number;
  day: number;
  from: string;
  to: string;
  estimatedKwh: number;
  cancelled?: { day: number; at: string };
  completed?: { chargedKwh: number; chargingEnded: string; unplugged: string };
};

type SampleBlock = { wallbox: SampleWallbox; day: number; from: string; to: string };

function windows(weekdays: number[], start: string, end: string): AvailabilityWindow[] {
  return weekdays.map((weekday) => ({ weekday, start, end }));
}

const MONDAY_TO_FRIDAY = [1, 2, 3, 4, 5];
const SATURDAY = [6];
const TUESDAY_AND_THURSDAY = [2, 4];
const MONDAY_TO_SATURDAY = [1, 2, 3, 4, 5, 6];
const WEEKEND = [6, 7];
const EVERY_DAY = [1, 2, 3, 4, 5, 6, 7];

const PEOPLE: Person[] = [
  { id: 1, name: "Anna Becker", role: "host" },
  { id: 2, name: "Jonas Weber", role: "host" },
  { id: 3, name: "Petra Schulz", role: "host" },
  { id: 4, name: "Lena Hoffmann", role: "driver" },
  { id: 5, name: "Tobias Klein", role: "driver" },
  { id: 6, name: "Sophie Wagner", role: "driver" },
];

const marktplatz: SampleWallbox = {
  id: 1,
  hostId: 1,
  title: "Wallbox am Marktplatz",
  description: "Die Wallbox hängt im Hof hinter der Bäckerei. Einfahrt über die Marktgasse, bitte im Schritttempo.",
  address: "Marktgasse 3, Lindenau",
  lat: 51.10191,
  lng: 10.20304,
  powerKw: 11,
  plug: "type2",
  pricePerKwhCents: 39,
  idleFeePerMinuteCents: 5,
  availability: [...windows(MONDAY_TO_FRIDAY, "08:00", "18:00"), ...windows(SATURDAY, "10:00", "14:00")],
};

const carport: SampleWallbox = {
  id: 2,
  hostId: 1,
  title: "Carport Lindenstraße",
  description:
    "Überdachter Carport, das Kabel hängt rechts an der Wand. Tagsüber lade ich selbst, morgens und abends ist sie frei.",
  address: "Lindenstraße 12, Lindenau",
  lat: 51.1,
  lng: 10.23007,
  powerKw: 22,
  plug: "type2",
  pricePerKwhCents: 45,
  idleFeePerMinuteCents: 10,
  availability: [...windows(EVERY_DAY, "07:00", "09:00"), ...windows(EVERY_DAY, "17:00", "22:00")],
};

const garage: SampleWallbox = {
  id: 3,
  hostId: 2,
  title: "Garage am Mühlbach",
  description: "Die Garage steht direkt am Mühlbach. Bitte rückwärts einparken, sonst reicht das Kabel nicht.",
  address: "Am Mühlbach 7, Lindenau",
  lat: 51.06583,
  lng: 10.2,
  powerKw: 11,
  plug: "type2",
  pricePerKwhCents: 35,
  idleFeePerMinuteCents: 5,
  availability: [...windows(MONDAY_TO_FRIDAY, "18:00", "23:00"), ...windows(WEEKEND, "08:00", "20:00")],
};

const gaertnerei: SampleWallbox = {
  id: 4,
  hostId: 2,
  title: "Hofeinfahrt Gärtnerei",
  description: "Große Hofeinfahrt bei der Gärtnerei, auch für Transporter. Während des Ladens gern im Hofladen stöbern.",
  address: "Gärtnerweg 2, Lindenau-Weiden",
  lat: 51.09996,
  lng: 10.10834,
  powerKw: 22,
  plug: "type2",
  pricePerKwhCents: 42,
  idleFeePerMinuteCents: 8,
  availability: windows(MONDAY_TO_SATURDAY, "06:00", "20:00"),
};

const birkenweg: SampleWallbox = {
  id: 5,
  hostId: 3,
  title: "Einfahrt Birkenweg",
  description: "Ruhige Einfahrt am Waldrand. Nur dienstags und donnerstags, an den anderen Tagen brauche ich sie selbst.",
  address: "Birkenweg 18, Lindenau-Au",
  lat: 51.18004,
  lng: 10.2,
  powerKw: 11,
  plug: "type2",
  pricePerKwhCents: 32,
  idleFeePerMinuteCents: 3,
  availability: windows(TUESDAY_AND_THURSDAY, "09:00", "17:00"),
};

const scheune: SampleWallbox = {
  id: 6,
  hostId: 3,
  title: "Scheune Oberlindenau",
  description: "Alte Scheune mit neuer 22-kW-Wallbox. Am Wochenende frei, Kaffee gibt es auf Nachfrage.",
  address: "Dorfstraße 5, Oberlindenau",
  lat: 51.00643,
  lng: 10.34856,
  powerKw: 22,
  plug: "type2",
  pricePerKwhCents: 38,
  idleFeePerMinuteCents: 6,
  availability: windows(WEEKEND, "09:00", "18:00"),
};

const WALLBOXES = [marktplatz, carport, garage, gaertnerei, birkenweg, scheune];

const BOOKINGS: SampleBooking[] = [
  {
    wallbox: garage,
    driverId: 4,
    day: -14,
    from: "18:00",
    to: "20:00",
    estimatedKwh: 15,
    completed: { chargedKwh: 14.2, chargingEnded: "19:40", unplugged: "20:02" },
  },
  { wallbox: gaertnerei, driverId: 5, day: -12, from: "10:00", to: "12:00", estimatedKwh: 25, cancelled: { day: -15, at: "10:00" } },
  { wallbox: birkenweg, driverId: 6, day: -11, from: "09:00", to: "12:00", estimatedKwh: 18, cancelled: { day: -11, at: "08:00" } },
  { wallbox: marktplatz, driverId: 4, day: 0, from: "09:00", to: "11:00", estimatedKwh: 20 },
  { wallbox: marktplatz, driverId: 5, day: 0, from: "11:00", to: "12:30", estimatedKwh: 12.5 },
  { wallbox: carport, driverId: 6, day: 1, from: "17:00", to: "19:00", estimatedKwh: 30 },
  { wallbox: scheune, driverId: 4, day: 5, from: "10:00", to: "13:00", estimatedKwh: 40 },
];

const BLOCKS: SampleBlock[] = [
  { wallbox: marktplatz, day: 0, from: "14:00", to: "16:00" },
  { wallbox: gaertnerei, day: 2, from: "06:00", to: "10:00" },
  { wallbox: scheune, day: 6, from: "09:00", to: "18:00" },
];

export function seedIfEmpty(db: DatabaseSync, now: string): void {
  if (hasPeople(db)) return;
  const today = localDate(now);
  const firstMondayAfterToday = addDays(today, 8 - weekdayOf(today));
  const at = (day: number, time: string) => toUtc(addDays(firstMondayAfterToday, day), time);
  db.exec("BEGIN");
  try {
    for (const person of PEOPLE) insertPerson(db, person);
    for (const { availability, ...wallbox } of WALLBOXES) insertWallbox(db, wallbox, availability);
    for (const sample of BOOKINGS) {
      const booking = insertBooking(db, {
        wallboxId: sample.wallbox.id,
        driverId: sample.driverId,
        start: at(sample.day, sample.from),
        end: at(sample.day, sample.to),
        estimatedKwh: sample.estimatedKwh,
        pricePreviewCents: pricePreviewCents(sample.estimatedKwh, sample.wallbox.pricePerKwhCents),
      });
      if (sample.cancelled) {
        const cancelledAt = at(sample.cancelled.day, sample.cancelled.at);
        cancelBooking(db, booking, cancelledAt, cancellationFeeCents(booking, cancelledAt));
      }
      if (sample.completed) {
        const { chargedKwh, chargingEnded, unplugged } = sample.completed;
        const input = { chargedKwh, chargingEndedAt: at(sample.day, chargingEnded), unpluggedAt: at(sample.day, unplugged) };
        completeBooking(db, booking, completionAmounts(booking, input, sample.wallbox));
      }
    }
    for (const block of BLOCKS) {
      insertBlock(db, block.wallbox.id, { start: at(block.day, block.from), end: at(block.day, block.to) });
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
