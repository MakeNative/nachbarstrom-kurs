import { screen, waitFor, within } from "@testing-library/react";
import { apiError, fakeApi, ok } from "../test/fake-api";
import type { FakeApi } from "../test/fake-api";
import type { User } from "../test/render-app";
import {
  byTextContent,
  expectDecorationHidden,
  expectHiddenText,
  follows,
  hero,
  mainElement,
  photoOf,
  quarterHours,
  renderApp,
  textOf,
  textsOf,
  waitForElement,
} from "../test/render-app";
import { block2, booking1, withDriverName } from "../test/sample-data";
import type { Block, HostBooking, HostWallbox } from "../api";

const JONAS_WALLBOXES = "GET /api/hosts/2/wallboxes";
const JONAS_BOOKINGS = "GET /api/hosts/2/bookings";

const NIGHT_BLOCK: Block = {
  id: 4,
  wallboxId: 4,
  start: "2027-01-15T21:00:00.000Z",
  end: "2027-01-16T05:00:00.000Z",
};

const jonasWallboxes: HostWallbox[] = [
  { id: 3, title: "Garage am Mühlbach", address: "Am Mühlbach 7, Lindenau", pricePerKwhCents: 35, blocks: [] },
  {
    id: 4,
    title: "Hofeinfahrt Gärtnerei",
    address: "Gärtnerweg 2, Lindenau-Weiden",
    pricePerKwhCents: 42,
    blocks: [block2, NIGHT_BLOCK],
  },
];

const garageBooking = {
  wallboxId: 3,
  estimatedKwh: 20,
  completion: null,
  wallboxTitle: "Garage am Mühlbach",
} as const;

const jonasBookings: HostBooking[] = [
  withDriverName(booking1),
  {
    ...garageBooking,
    id: 8,
    driverId: 5,
    start: "2027-01-11T17:00:00.000Z",
    end: "2027-01-11T19:00:00.000Z",
    status: "booked",
    pricePreviewCents: 780,
    cancelledAt: null,
    cancellationFeeCents: null,
    driverName: "Tobias Klein",
  },
  {
    ...garageBooking,
    id: 9,
    driverId: 6,
    start: "2027-01-12T17:00:00.000Z",
    end: "2027-01-12T19:00:00.000Z",
    status: "cancelled",
    pricePreviewCents: 576,
    cancelledAt: "2027-01-12T16:00:00.000Z",
    cancellationFeeCents: 288,
    driverName: "Sophie Wagner",
  },
  {
    ...garageBooking,
    id: 10,
    driverId: 4,
    start: "2027-01-14T17:00:00.000Z",
    end: "2027-01-14T19:00:00.000Z",
    status: "cancelled",
    pricePreviewCents: 1050,
    cancelledAt: "2027-01-10T20:00:00.000Z",
    cancellationFeeCents: 0,
    driverName: "Lena Hoffmann",
  },
];

function answerWithJonasData(api: FakeApi) {
  api.on(JONAS_WALLBOXES, ok(jonasWallboxes));
  api.on(JONAS_BOOKINGS, ok(jonasBookings));
}

function pageHeading() {
  return screen.queryByRole("heading", { level: 1, name: "Gastgeber-Bereich" });
}

async function waitForSections(titles: string[]) {
  await waitFor(() =>
    expect(
      textsOf(within(mainElement()).queryAllByRole("heading", { level: 2 })),
      "one section per own wallbox",
    ).toEqual(titles),
  );
}

function section(title: string) {
  return screen.getByRole("region", { name: title });
}

function entriesOf(region: HTMLElement, list: "Buchungen" | "Sperrzeiten"): HTMLElement[] {
  return within(within(region).getByRole("list", { name: list })).getAllByRole("listitem");
}

function expectAmount(entry: HTMLElement, amount: string) {
  byTextContent(entry, amount, "Gastgeber-Bereich buchungen");
}

function blockEntry(range: string): HTMLElement {
  const entry = screen.getByText(range).closest("li");
  expect(entry, `the entry of the block ${range}`).not.toBeNull();
  return entry as HTMLElement;
}

function blockForm(region: HTMLElement) {
  const start = within(region).getByRole("group", { name: "Start" });
  const end = within(region).getByRole("group", { name: "Ende" });
  return {
    startDay: within(start).getByLabelText("Tag"),
    startTime: within(start).getByRole("combobox", { name: "Uhrzeit" }),
    endDay: within(end).getByLabelText("Tag"),
    endTime: within(end).getByRole("combobox", { name: "Uhrzeit" }),
    button: () => within(region).getByRole("button", { name: /^(Sperrzeit anlegen|Wird angelegt …)$/ }),
  };
}

async function fillBlockForm(user: User, region: HTMLElement, start: [string, string], end: [string, string]) {
  const form = blockForm(region);
  await user.type(form.startDay, start[0]);
  await user.selectOptions(form.startTime, start[1]);
  await user.type(form.endDay, end[0]);
  await user.selectOptions(form.endTime, end[1]);
}

describe("Gastgeber-Bereich", () => {
  it("a host's wallboxes, bookings and blocks", async () => {
    const api = fakeApi();
    answerWithJonasData(api);
    await renderApp("/host", { person: 2 });
    const heading = await waitForElement(pageHeading, "heading „Gastgeber-Bereich“");
    await waitForSections(["Garage am Mühlbach", "Hofeinfahrt Gärtnerei"]);
    expect(api.count(JONAS_WALLBOXES), "requests Jonas's wallboxes").toBeGreaterThan(0);
    expect(api.count(JONAS_BOOKINGS), "requests Jonas's bookings").toBeGreaterThan(0);
    const garage = section("Garage am Mühlbach");
    const gardenCentre = section("Hofeinfahrt Gärtnerei");
    expect(follows(garage, gardenCentre), "sections in id order").toBe(true);
    expect(within(garage).getByRole("link", { name: "Garage am Mühlbach" })).toHaveAttribute("href", "/wallboxes/3");
    expect(within(garage).getByText("Am Mühlbach 7, Lindenau")).toBeInTheDocument();
    expect(within(gardenCentre).getByRole("link", { name: "Hofeinfahrt Gärtnerei" })).toHaveAttribute("href", "/wallboxes/4");
    expect(within(gardenCentre).getByText("Gärtnerweg 2, Lindenau-Weiden")).toBeInTheDocument();
    const [completed, booked, cancelledWithFee, cancelledForFree] = entriesOf(garage, "Buchungen");
    for (const text of ["Mo., 28.12.2026, 18:00–20:00 Uhr", "Lena Hoffmann", "abgeschlossen"]) {
      expect(within(completed).getByText(text), text).toBeInTheDocument();
    }
    expectAmount(completed, "Auszahlung 4,52 € (Laden 4,97 € + Standgebühr 0,35 € − Plattformgebühr 0,80 €)");
    expectAmount(booked, "voraussichtlich 7,80 €");
    expectAmount(cancelledWithFee, "Stornogebühr 2,88 €");
    expectAmount(cancelledForFree, "kostenlos storniert");
    expect(within(garage).getByText("Keine Sperrzeiten.")).toBeInTheDocument();
    expect(within(gardenCentre).getByText("Noch keine Buchungen.")).toBeInTheDocument();
    const blocks = entriesOf(gardenCentre, "Sperrzeiten");
    expect(blocks).toHaveLength(2);
    expect(within(blocks[0]).getByText("Mi., 13.01.2027, 06:00–10:00 Uhr")).toBeInTheDocument();
    expect(within(blocks[0]).getByRole("button", { name: "Löschen" })).toBeInTheDocument();
    expect(within(blocks[1]).getByText("Fr., 15.01.2027, 22:00 Uhr – Sa., 16.01.2027, 06:00 Uhr")).toBeInTheDocument();
    expect(within(blocks[1]).getByRole("button", { name: "Löschen" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Gastgeber-Bereich" })).toHaveAttribute("aria-current", "page");
    expect(hero(), "the heading stands in the hero photo").toContainElement(heading);
    expect(photoOf(hero()), "[spec: Fotos kopffoto_nach_seite]").toBe("/photos/hero.jpg");
    expect(photoOf(garage), "wallbox 3").toBe("/photos/garage-2.jpg");
    expect(photoOf(gardenCentre), "wallbox 4").toBe("/photos/gaertnerei-2.jpg");
    expect(within(garage).getByText("0,35 €/kWh"), "price badge").toBeInTheDocument();
    expect(within(gardenCentre).getByText("0,42 €/kWh"), "price badge").toBeInTheDocument();
    for (const region of [garage, gardenCentre]) {
      expect(
        textsOf(within(region).getAllByRole("heading", { level: 3 })),
        "h3 without a count",
      ).toEqual(["Buchungen", "Sperrzeiten"]);
      expect(within(region).getByRole("group", { name: "Start" }), "the form is always open").toBeInTheDocument();
      expect(within(region).getByRole("group", { name: "Ende" }), "the form is always open").toBeInTheDocument();
    }
    expectHiddenText(completed, "LH");
    expectDecorationHidden(mainElement());
  });

  it("another host, after switching", async () => {
    const api = fakeApi();
    const releaseJonas = [api.hold(JONAS_WALLBOXES), api.hold(JONAS_BOOKINGS)];
    const releasePetra = [api.hold("GET /api/hosts/3/wallboxes"), api.hold("GET /api/hosts/3/bookings")];
    const user = await renderApp("/host", { person: 2 });
    await waitForElement(pageHeading, "heading „Gastgeber-Bereich“");
    await user.selectOptions(screen.getByRole("combobox", { name: "Ich bin" }), "Petra Schulz");
    await waitFor(() =>
      expect(
        api.count("GET /api/hosts/3/wallboxes") + api.count("GET /api/hosts/3/bookings"),
        "requests Petra's data",
      ).toBeGreaterThan(0),
    );
    expect(within(mainElement()).getByText("Lädt …")).toBeInTheDocument();
    expect(within(mainElement()).queryAllByRole("region")).toHaveLength(0);
    for (const release of releasePetra) await release();
    await waitForSections(["Einfahrt Birkenweg", "Scheune Oberlindenau"]);
    for (const release of releaseJonas) await release();
    expect(
      textsOf(within(mainElement()).getAllByRole("heading", { level: 2 })),
      "Jonas's late data is dropped",
    ).toEqual(["Einfahrt Birkenweg", "Scheune Oberlindenau"]);
  });

  it("a driver sees a hint", async () => {
    const api = fakeApi();
    const user = await renderApp("/host", { person: 2 });
    await waitForSections(["Garage am Mühlbach", "Hofeinfahrt Gärtnerei"]);
    await user.selectOptions(screen.getByRole("combobox", { name: "Ich bin" }), "Lena Hoffmann");
    await waitForElement(
      () => screen.queryByText("Diese Seite ist für Gastgeber. Wähle oben einen Gastgeber aus."),
      "the hint for a driver",
    );
    expect(within(mainElement()).queryAllByRole("region")).toHaveLength(0);
    expect(
      api.count("GET /api/hosts/4/wallboxes") + api.count("GET /api/hosts/4/bookings"),
      "no host request for a driver",
    ).toBe(0);
  });

  it("no wallboxes", async () => {
    const api = fakeApi();
    api.on(JONAS_WALLBOXES, ok([]));
    api.on(JONAS_BOOKINGS, ok([]));
    await renderApp("/host", { person: 2 });
    await waitForElement(
      () => screen.queryByText("Du bietest noch keine Wallbox an."),
      "the sentence for a host without wallboxes",
    );
  });

  it("failed to load", async () => {
    const api = fakeApi();
    api.on(JONAS_WALLBOXES, apiError(500, "internal"));
    await renderApp("/host", { person: 2 });
    const alert = await waitForElement(() => within(mainElement()).queryByRole("alert"), "the load error");
    expect(textOf(alert)).toBe("Die Daten konnten nicht geladen werden.");
    expect(within(mainElement()).queryAllByRole("region")).toHaveLength(0);
    expect(within(mainElement()).queryAllByRole("button"), "no reload button").toHaveLength(0);
  });

  it("block deleted", async () => {
    const api = fakeApi();
    answerWithJonasData(api);
    const user = await renderApp("/host", { person: 2 });
    await waitForSections(["Garage am Mühlbach", "Hofeinfahrt Gärtnerei"]);
    api.on("DELETE /api/blocks/2", { status: 204 });
    const releaseDelete = api.hold("DELETE /api/blocks/2");
    const entry = blockEntry("Mi., 13.01.2027, 06:00–10:00 Uhr");
    const remove = within(entry).getByRole("button", { name: "Löschen" });
    await user.click(remove);
    expect(api.count("DELETE /api/blocks/2"), "„Löschen“ deletes at once, without confirmation").toBe(1);
    expect(remove).toBeDisabled();
    await user.click(remove);
    expect(api.count("DELETE /api/blocks/2"), "a second click sends nothing").toBe(1);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(within(entry).getAllByRole("button"), "no confirmation in the entry").toHaveLength(1);
    api.on(JONAS_WALLBOXES, ok([jonasWallboxes[0], { ...jonasWallboxes[1], blocks: [NIGHT_BLOCK] }]));
    await releaseDelete();
    await waitFor(() => expect(screen.queryByText("Mi., 13.01.2027, 06:00–10:00 Uhr")).toBeNull());
    expect(screen.getByText("Fr., 15.01.2027, 22:00 Uhr – Sa., 16.01.2027, 06:00 Uhr")).toBeInTheDocument();
  });

  it("block already gone", async () => {
    const api = fakeApi();
    api.on("DELETE /api/blocks/2", apiError(404, "not_found"));
    const user = await renderApp("/host", { person: 2 });
    await waitForSections(["Garage am Mühlbach", "Hofeinfahrt Gärtnerei"]);
    const wallboxLoads = api.count(JONAS_WALLBOXES);
    await user.click(within(blockEntry("Mi., 13.01.2027, 06:00–10:00 Uhr")).getByRole("button", { name: "Löschen" }));
    const gardenCentre = section("Hofeinfahrt Gärtnerei");
    const alert = await waitForElement(() => within(gardenCentre).queryByRole("alert"), "the delete error");
    expect(textOf(alert)).toBe("Diese Sperrzeit gibt es nicht mehr.");
    expect(follows(within(gardenCentre).getByRole("list", { name: "Sperrzeiten" }), alert), "below the „Sperrzeiten“ list").toBe(
      true,
    );
    expect(follows(alert, within(gardenCentre).getByRole("group", { name: "Start" })), "above the block form").toBe(true);
    await waitFor(() => expect(api.count(JONAS_WALLBOXES), "the host's wallboxes reload").toBe(wallboxLoads + 1));
  });

  it("block created across both clock changes", async () => {
    const api = fakeApi();
    const user = await renderApp("/host", { person: 2 });
    await waitForSections(["Garage am Mühlbach", "Hofeinfahrt Gärtnerei"]);
    const garage = section("Garage am Mühlbach");
    const form = blockForm(garage);
    for (const time of [form.startTime, form.endTime]) {
      expect(textsOf(within(time).getAllByRole("option"))).toEqual(["Bitte wählen", ...quarterHours("00:00", "23:45")]);
    }
    for (const field of [form.startDay, form.startTime, form.endDay, form.endTime]) {
      for (const attribute of ["required", "min", "max", "pattern"]) {
        expect(field, "no native validation").not.toHaveAttribute(attribute);
      }
    }
    expect(form.button(), "nothing set yet").toBeDisabled();
    await user.type(form.startDay, "2027-03-28");
    expect(form.button(), "only the start day").toBeDisabled();
    await user.selectOptions(form.startTime, "02:30");
    expect(form.button(), "only the start").toBeDisabled();
    await user.type(form.endDay, "2027-10-31");
    expect(form.button(), "the end time is missing").toBeDisabled();
    await user.selectOptions(form.endTime, "02:30");
    expect(form.button()).toBeEnabled();
    api.on("POST /api/wallboxes/3/blocks", {
      status: 201,
      body: { id: 4, wallboxId: 3, start: "2027-03-28T01:30:00.000Z", end: "2027-10-31T00:30:00.000Z" },
    });
    const releaseCreate = api.hold("POST /api/wallboxes/3/blocks");
    await user.click(form.button());
    const sending = within(garage).getByRole("button", { name: "Wird angelegt …" });
    expect(sending).toBeDisabled();
    await user.click(sending);
    expect(
      api.bodies("POST /api/wallboxes/3/blocks"),
      "02:30 on 28.03. moves forward by one hour, on 31.10. it is the first occurrence",
    ).toEqual([{ start: "2027-03-28T01:30:00.000Z", end: "2027-10-31T00:30:00.000Z" }]);
    const wallboxLoads = api.count(JONAS_WALLBOXES);
    const releaseReload = api.hold(JONAS_WALLBOXES);
    await releaseCreate();
    const garageAfter = section("Garage am Mühlbach");
    expect(textOf(within(garageAfter).getByRole("status"))).toBe("Sperrzeit angelegt.");
    const emptied = blockForm(garageAfter);
    expect(emptied.startDay).toHaveValue("");
    expect(emptied.endDay).toHaveValue("");
    expect(emptied.startTime).toHaveDisplayValue("Bitte wählen");
    expect(emptied.endTime).toHaveDisplayValue("Bitte wählen");
    await waitFor(() => expect(api.count(JONAS_WALLBOXES), "the section reloads").toBe(wallboxLoads + 1));
    expect(within(mainElement()).queryByText("Lädt …"), "a reload keeps the shown sections").toBeNull();
    expect(section("Garage am Mühlbach")).toBeInTheDocument();
    expect(section("Hofeinfahrt Gärtnerei")).toBeInTheDocument();
    await releaseReload();
  });

  it("block refused", async () => {
    const api = fakeApi();
    api.on("POST /api/wallboxes/3/blocks", apiError(409, "overlap"));
    const user = await renderApp("/host", { person: 2 });
    await waitForSections(["Garage am Mühlbach", "Hofeinfahrt Gärtnerei"]);
    const garage = section("Garage am Mühlbach");
    await fillBlockForm(user, garage, ["2027-01-11", "18:00"], ["2027-01-11", "20:00"]);
    await user.click(blockForm(garage).button());
    const alert = await waitForElement(() => within(garage).queryByRole("alert"), "the error sentence");
    expect(textOf(alert)).toBe("Die Sperrzeit überschneidet sich mit einer Buchung.");
    const form = blockForm(section("Garage am Mühlbach"));
    expect(follows(form.button(), alert), "the sentence stands below the form").toBe(true);
    expect(form.startDay).toHaveValue("2027-01-11");
    expect(form.startTime).toHaveDisplayValue("18:00");
    expect(form.endDay).toHaveValue("2027-01-11");
    expect(form.endTime).toHaveDisplayValue("20:00");
  });
});
