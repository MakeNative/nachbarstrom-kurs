import type {
  AvailabilityWindow,
  Block,
  Booking,
  DriverBooking,
  HostBooking,
  HostWallbox,
  Person,
  WallboxDetail,
  WallboxListItem,
} from "../api";

export const people: Person[] = [
  { id: 1, name: "Anna Becker", role: "host" },
  { id: 2, name: "Jonas Weber", role: "host" },
  { id: 3, name: "Petra Schulz", role: "host" },
  { id: 4, name: "Lena Hoffmann", role: "driver" },
  { id: 5, name: "Tobias Klein", role: "driver" },
  { id: 6, name: "Sophie Wagner", role: "driver" },
];

function windows(weekdays: number[], start: string, end: string): AvailabilityWindow[] {
  return weekdays.map((weekday) => ({ weekday, start, end }));
}

function byWeekdayAndStart(availability: AvailabilityWindow[]): AvailabilityWindow[] {
  return [...availability].sort((a, b) => a.weekday - b.weekday || a.start.localeCompare(b.start));
}

const MONDAY_TO_FRIDAY = [1, 2, 3, 4, 5];
const EVERY_DAY = [1, 2, 3, 4, 5, 6, 7];
const WEEKEND = [6, 7];

const marktplatzDescription =
  "Die Wallbox hängt im Hof hinter der Bäckerei. Einfahrt über die Marktgasse, bitte im Schritttempo.";
const carportDescription =
  "Überdachter Carport, das Kabel hängt rechts an der Wand. Tagsüber lade ich selbst, morgens und abends ist sie frei.";

const marktplatzAvailability = [...windows(MONDAY_TO_FRIDAY, "08:00", "18:00"), ...windows([6], "10:00", "14:00")];
const carportAvailability = byWeekdayAndStart([
  ...windows(EVERY_DAY, "07:00", "09:00"),
  ...windows(EVERY_DAY, "17:00", "22:00"),
]);

export const nearbyWallboxes: WallboxListItem[] = [
  {
    id: 1,
    title: "Wallbox am Marktplatz",
    address: "Marktgasse 3, Lindenau",
    powerKw: 11,
    plug: "type2",
    pricePerKwhCents: 39,
    idleFeePerMinuteCents: 5,
    distanceKm: 0.30027283175284053,
    hostName: "Anna Becker",
    description: marktplatzDescription,
    availability: marktplatzAvailability,
  },
  {
    id: 2,
    title: "Carport Lindenstraße",
    address: "Lindenstraße 12, Lindenau",
    powerKw: 22,
    plug: "type2",
    pricePerKwhCents: 45,
    idleFeePerMinuteCents: 10,
    distanceKm: 2.0996770107588607,
    hostName: "Anna Becker",
    description: carportDescription,
    availability: carportAvailability,
  },
  {
    id: 3,
    title: "Garage am Mühlbach",
    address: "Am Mühlbach 7, Lindenau",
    powerKw: 11,
    plug: "type2",
    pricePerKwhCents: 35,
    idleFeePerMinuteCents: 5,
    distanceKm: 3.799530643444921,
    hostName: "Jonas Weber",
    description: "Die Garage steht direkt am Mühlbach. Bitte rückwärts einparken, sonst reicht das Kabel nicht.",
    availability: byWeekdayAndStart([...windows(MONDAY_TO_FRIDAY, "18:00", "23:00"), ...windows(WEEKEND, "08:00", "20:00")]),
  },
  {
    id: 4,
    title: "Hofeinfahrt Gärtnerei",
    address: "Gärtnerweg 2, Lindenau-Weiden",
    powerKw: 22,
    plug: "type2",
    pricePerKwhCents: 42,
    idleFeePerMinuteCents: 8,
    distanceKm: 6.400283120829595,
    hostName: "Jonas Weber",
    description: "Große Hofeinfahrt bei der Gärtnerei, auch für Transporter. Während des Ladens gern im Hofladen stöbern.",
    availability: windows([1, 2, 3, 4, 5, 6], "06:00", "20:00"),
  },
  {
    id: 5,
    title: "Einfahrt Birkenweg",
    address: "Birkenweg 18, Lindenau-Au",
    powerKw: 11,
    plug: "type2",
    pricePerKwhCents: 32,
    idleFeePerMinuteCents: 3,
    distanceKm: 8.900041928630122,
    hostName: "Petra Schulz",
    description: "Ruhige Einfahrt am Waldrand. Nur dienstags und donnerstags, an den anderen Tagen brauche ich sie selbst.",
    availability: windows([2, 4], "09:00", "17:00"),
  },
  {
    id: 6,
    title: "Scheune Oberlindenau",
    address: "Dorfstraße 5, Oberlindenau",
    powerKw: 22,
    plug: "type2",
    pricePerKwhCents: 38,
    idleFeePerMinuteCents: 6,
    distanceKm: 14.699619595551269,
    hostName: "Petra Schulz",
    description: "Alte Scheune mit neuer 22-kW-Wallbox. Am Wochenende frei, Kaffee gibt es auf Nachfrage.",
    availability: windows(WEEKEND, "09:00", "18:00"),
  },
];

export const newWallboxes: WallboxListItem[] = [
  {
    id: 7,
    title: "Neue Wallbox mit einem sehr langen Titel, der umbrechen muss, Hinterhof Lindenau",
    address: "Hinterhof 1, Lindenau",
    powerKw: 11,
    plug: "type2",
    pricePerKwhCents: 29,
    idleFeePerMinuteCents: 4,
    distanceKm: 0.8,
    hostName: "Cher",
    description:
      "Ganz neu im Hinterhof, die Zeiten trage ich bald ein. Die Einfahrt ist schmal, bitte langsam fahren und auf die Fahrräder an der Mauer achten. Das Kabel liegt in der grünen Kiste neben dem Tor, nach dem Laden bitte wieder aufrollen und den Deckel schließen.",
    availability: [],
  },
  {
    id: 8,
    title: "Stellplatz Kirchgasse",
    address: "Kirchgasse 4, Lindenau",
    powerKw: 11,
    plug: "type2",
    pricePerKwhCents: 36,
    idleFeePerMinuteCents: 5,
    distanceKm: 1.6,
    hostName: "Jonas Weber",
    description: "Stellplatz hinter der Kirche, vormittags frei.",
    availability: windows([1, 3, 5], "09:00", "12:00"),
  },
  {
    id: 9,
    title: "Hof Lindenallee",
    address: "Lindenallee 9, Lindenau",
    powerKw: 22,
    plug: "type2",
    pricePerKwhCents: 41,
    idleFeePerMinuteCents: 7,
    distanceKm: 3.2,
    hostName: "Petra Schulz",
    description: "Hof mit Tor, das Tor steht vormittags offen.",
    availability: windows([1, 2, 3, 5], "09:00", "12:00"),
  },
  {
    id: 10,
    title: "Werkstatt am Bahnhof",
    address: "Bahnhofstraße 2, Lindenau",
    powerKw: 11,
    plug: "type2",
    pricePerKwhCents: 33,
    idleFeePerMinuteCents: 4,
    distanceKm: 5.9,
    hostName: "Anna Becker",
    description: "Vor der Werkstatt, dienstags in den Pausen.",
    availability: byWeekdayAndStart([
      ...windows([1, 7], "09:00", "12:00"),
      ...windows([2], "07:00", "08:00"),
      ...windows([2], "12:00", "13:00"),
      ...windows([2], "18:00", "19:00"),
    ]),
  },
];

export function nearbyWithin(radiusKm: number): WallboxListItem[] {
  return nearbyWallboxes.filter((wallbox) => wallbox.distanceKm <= radiusKm);
}

export const wallbox1: WallboxDetail = {
  id: 1,
  hostId: 1,
  hostName: "Anna Becker",
  title: "Wallbox am Marktplatz",
  description: marktplatzDescription,
  address: "Marktgasse 3, Lindenau",
  powerKw: 11,
  plug: "type2",
  pricePerKwhCents: 39,
  idleFeePerMinuteCents: 5,
  availability: [
    { weekday: 1, start: "08:00", end: "18:00" },
    { weekday: 2, start: "08:00", end: "18:00" },
    { weekday: 3, start: "08:00", end: "18:00" },
    { weekday: 4, start: "08:00", end: "18:00" },
    { weekday: 5, start: "08:00", end: "18:00" },
    { weekday: 6, start: "10:00", end: "14:00" },
  ],
  day: {
    date: "2027-01-11",
    start: "2027-01-10T23:00:00.000Z",
    end: "2027-01-11T23:00:00.000Z",
    windows: [{ start: "2027-01-11T07:00:00.000Z", end: "2027-01-11T17:00:00.000Z" }],
    busy: [
      { start: "2027-01-11T08:00:00.000Z", end: "2027-01-11T10:00:00.000Z", kind: "booking" },
      { start: "2027-01-11T10:00:00.000Z", end: "2027-01-11T11:30:00.000Z", kind: "booking" },
      { start: "2027-01-11T13:00:00.000Z", end: "2027-01-11T15:00:00.000Z", kind: "block" },
    ],
    free: [
      { start: "2027-01-11T07:00:00.000Z", end: "2027-01-11T08:00:00.000Z" },
      { start: "2027-01-11T11:30:00.000Z", end: "2027-01-11T13:00:00.000Z" },
      { start: "2027-01-11T15:00:00.000Z", end: "2027-01-11T17:00:00.000Z" },
    ],
  },
};

export const wallbox2: WallboxDetail = {
  id: 2,
  hostId: 1,
  hostName: "Anna Becker",
  title: "Carport Lindenstraße",
  description: carportDescription,
  address: "Lindenstraße 12, Lindenau",
  powerKw: 22,
  plug: "type2",
  pricePerKwhCents: 45,
  idleFeePerMinuteCents: 10,
  availability: [
    { weekday: 1, start: "07:00", end: "09:00" },
    { weekday: 1, start: "17:00", end: "22:00" },
    { weekday: 2, start: "07:00", end: "09:00" },
    { weekday: 2, start: "17:00", end: "22:00" },
    { weekday: 3, start: "07:00", end: "09:00" },
    { weekday: 3, start: "17:00", end: "22:00" },
    { weekday: 4, start: "07:00", end: "09:00" },
    { weekday: 4, start: "17:00", end: "22:00" },
    { weekday: 5, start: "07:00", end: "09:00" },
    { weekday: 5, start: "17:00", end: "22:00" },
    { weekday: 6, start: "07:00", end: "09:00" },
    { weekday: 6, start: "17:00", end: "22:00" },
    { weekday: 7, start: "07:00", end: "09:00" },
    { weekday: 7, start: "17:00", end: "22:00" },
  ],
  day: {
    date: "2027-01-11",
    start: "2027-01-10T23:00:00.000Z",
    end: "2027-01-11T23:00:00.000Z",
    windows: [
      { start: "2027-01-11T06:00:00.000Z", end: "2027-01-11T08:00:00.000Z" },
      { start: "2027-01-11T16:00:00.000Z", end: "2027-01-11T21:00:00.000Z" },
    ],
    busy: [],
    free: [
      { start: "2027-01-11T06:00:00.000Z", end: "2027-01-11T08:00:00.000Z" },
      { start: "2027-01-11T16:00:00.000Z", end: "2027-01-11T21:00:00.000Z" },
    ],
  },
};

export const booking1: DriverBooking = {
  id: 1,
  wallboxId: 3,
  driverId: 4,
  start: "2026-12-28T17:00:00.000Z",
  end: "2026-12-28T19:00:00.000Z",
  estimatedKwh: 15,
  status: "completed",
  pricePreviewCents: 525,
  cancelledAt: null,
  cancellationFeeCents: null,
  completion: {
    chargedKwh: 14.2,
    chargingEndedAt: "2026-12-28T18:40:00.000Z",
    unpluggedAt: "2026-12-28T19:02:00.000Z",
    idleMinutes: 7,
    chargingPriceCents: 497,
    idleFeeCents: 35,
    platformFeeCents: 80,
    payoutCents: 452,
    totalCents: 532,
  },
  wallboxTitle: "Garage am Mühlbach",
};

export const booking2: DriverBooking = {
  id: 2,
  wallboxId: 4,
  driverId: 5,
  start: "2026-12-30T09:00:00.000Z",
  end: "2026-12-30T11:00:00.000Z",
  estimatedKwh: 25,
  status: "cancelled",
  pricePreviewCents: 1050,
  cancelledAt: "2026-12-27T09:00:00.000Z",
  cancellationFeeCents: 0,
  completion: null,
  wallboxTitle: "Hofeinfahrt Gärtnerei",
};

export const booking3: DriverBooking = {
  id: 3,
  wallboxId: 5,
  driverId: 6,
  start: "2026-12-31T08:00:00.000Z",
  end: "2026-12-31T11:00:00.000Z",
  estimatedKwh: 18,
  status: "cancelled",
  pricePreviewCents: 576,
  cancelledAt: "2026-12-31T07:00:00.000Z",
  cancellationFeeCents: 288,
  completion: null,
  wallboxTitle: "Einfahrt Birkenweg",
};

export const booking4: DriverBooking = {
  id: 4,
  wallboxId: 1,
  driverId: 4,
  start: "2027-01-11T08:00:00.000Z",
  end: "2027-01-11T10:00:00.000Z",
  estimatedKwh: 20,
  status: "booked",
  pricePreviewCents: 780,
  cancelledAt: null,
  cancellationFeeCents: null,
  completion: null,
  wallboxTitle: "Wallbox am Marktplatz",
};

export const booking5: DriverBooking = {
  id: 5,
  wallboxId: 1,
  driverId: 5,
  start: "2027-01-11T10:00:00.000Z",
  end: "2027-01-11T11:30:00.000Z",
  estimatedKwh: 12.5,
  status: "booked",
  pricePreviewCents: 488,
  cancelledAt: null,
  cancellationFeeCents: null,
  completion: null,
  wallboxTitle: "Wallbox am Marktplatz",
};

export const booking6: DriverBooking = {
  id: 6,
  wallboxId: 2,
  driverId: 6,
  start: "2027-01-12T16:00:00.000Z",
  end: "2027-01-12T18:00:00.000Z",
  estimatedKwh: 30,
  status: "booked",
  pricePreviewCents: 1350,
  cancelledAt: null,
  cancellationFeeCents: null,
  completion: null,
  wallboxTitle: "Carport Lindenstraße",
};

export const booking7: DriverBooking = {
  id: 7,
  wallboxId: 6,
  driverId: 4,
  start: "2027-01-16T09:00:00.000Z",
  end: "2027-01-16T12:00:00.000Z",
  estimatedKwh: 40,
  status: "booked",
  pricePreviewCents: 1520,
  cancelledAt: null,
  cancellationFeeCents: null,
  completion: null,
  wallboxTitle: "Scheune Oberlindenau",
};

export const bookings: DriverBooking[] = [
  booking1,
  booking2,
  booking3,
  booking4,
  booking5,
  booking6,
  booking7,
];

export function driverBookings(driverId: number): DriverBooking[] {
  return bookings.filter((booking) => booking.driverId === driverId);
}

export function asBooking({ wallboxTitle: _wallboxTitle, ...booking }: DriverBooking): Booking {
  return booking;
}

export function withDriverName(booking: DriverBooking): HostBooking {
  const driver = people.find((person) => person.id === booking.driverId);
  return { ...booking, driverName: driver?.name ?? "" };
}

export const block1: Block = {
  id: 1,
  wallboxId: 1,
  start: "2027-01-11T13:00:00.000Z",
  end: "2027-01-11T15:00:00.000Z",
};

export const block2: Block = {
  id: 2,
  wallboxId: 4,
  start: "2027-01-13T05:00:00.000Z",
  end: "2027-01-13T09:00:00.000Z",
};

export const block3: Block = {
  id: 3,
  wallboxId: 6,
  start: "2027-01-17T08:00:00.000Z",
  end: "2027-01-17T17:00:00.000Z",
};

export const hostWallboxes: Record<number, HostWallbox[]> = {
  1: [
    { id: 1, title: "Wallbox am Marktplatz", address: "Marktgasse 3, Lindenau", pricePerKwhCents: 39, blocks: [block1] },
    { id: 2, title: "Carport Lindenstraße", address: "Lindenstraße 12, Lindenau", pricePerKwhCents: 45, blocks: [] },
  ],
  2: [
    { id: 3, title: "Garage am Mühlbach", address: "Am Mühlbach 7, Lindenau", pricePerKwhCents: 35, blocks: [] },
    { id: 4, title: "Hofeinfahrt Gärtnerei", address: "Gärtnerweg 2, Lindenau-Weiden", pricePerKwhCents: 42, blocks: [block2] },
  ],
  3: [
    { id: 5, title: "Einfahrt Birkenweg", address: "Birkenweg 18, Lindenau-Au", pricePerKwhCents: 32, blocks: [] },
    { id: 6, title: "Scheune Oberlindenau", address: "Dorfstraße 5, Oberlindenau", pricePerKwhCents: 38, blocks: [block3] },
  ],
};

export function hostBookings(hostId: number): HostBooking[] {
  const wallboxIds = hostWallboxes[hostId].map((wallbox) => wallbox.id);
  return bookings.filter((booking) => wallboxIds.includes(booking.wallboxId)).map(withDriverName);
}
