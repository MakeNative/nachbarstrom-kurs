import { screen, waitFor, within } from "@testing-library/react";
import type { Answer } from "../test/fake-api";
import { DEVELOPER_MESSAGE, apiError, dayRoute, fakeApi, ok } from "../test/fake-api";
import type { User } from "../test/render-app";
import {
  byTextContent,
  expectDecorationHidden,
  expectHiddenText,
  follows,
  hero,
  mainElement,
  photoOf,
  photoPlaceholderOf,
  quarterHours,
  renderApp,
  textOf,
  textsOf,
  waitForElement,
} from "../test/render-app";
import { newWallboxes, wallbox1 } from "../test/sample-data";
import type { Booking, Day, WallboxDetail } from "../api";

const KWH_HINT = "Bitte gib eine Zahl über 0 und bis 200 ein, mit höchstens drei Nachkommastellen.";

const PREVIEW_12_5 = "Voraussichtlich 4,88 € (12,5 kWh × 0,39 €/kWh)";

const EMPTY_PRICE = "Hier erscheint der Preis, sobald du Start, Ende und kWh gewählt hast.";

const IDLE_FEE_LABEL = "Standgebühr je angefangene Minute, ab 15 Minuten nach Ladeende";

const FREE_ON_THE_11TH = ["08:00–09:00 Uhr", "12:30–14:00 Uhr", "16:00–18:00 Uhr"];

const BUSY_ON_THE_11TH = ["09:00–11:00 Uhr · Buchung", "11:00–12:30 Uhr · Buchung", "14:00–16:00 Uhr · Sperrzeit"];

function wallbox1On(day: Day): WallboxDetail {
  return { ...wallbox1, day };
}

const tuesdayThe12th: Day = {
  date: "2027-01-12",
  start: "2027-01-11T23:00:00.000Z",
  end: "2027-01-12T23:00:00.000Z",
  windows: [{ start: "2027-01-12T07:00:00.000Z", end: "2027-01-12T17:00:00.000Z" }],
  busy: [],
  free: [{ start: "2027-01-12T07:00:00.000Z", end: "2027-01-12T17:00:00.000Z" }],
};

function pageHeading(title = "Wallbox am Marktplatz") {
  return screen.queryByRole("heading", { level: 1, name: title });
}

function chooseHeading(): HTMLElement {
  const heading = screen.queryByRole("heading", { level: 2, name: "Ladefenster wählen" });
  expect(heading, "heading „Ladefenster wählen“").not.toBeNull();
  return heading as HTMLElement;
}

function tileOf(element: HTMLElement): HTMLElement {
  const tile = element.closest<HTMLElement>(".tile");
  expect(tile, `„${textOf(element)}“ stands in a tile`).not.toBeNull();
  return tile as HTMLElement;
}

function tileRowOf(element: HTMLElement): HTMLElement {
  const row = element.closest<HTMLElement>(".tiles");
  expect(row, `„${textOf(element)}“ stands in the tile row`).not.toBeNull();
  return row as HTMLElement;
}

function priceArea(text: string): HTMLElement {
  const area = byTextContent(mainElement(), text).closest<HTMLElement>("[aria-live]");
  expect(area, `„${text}“ stands in the price area`).not.toBeNull();
  expect(area).toHaveAttribute("aria-live", "polite");
  return area as HTMLElement;
}

function listTexts(name: string): string[] {
  return textsOf(within(screen.getByRole("list", { name })).getAllByRole("listitem"));
}

function optionTexts(select: HTMLElement): string[] {
  return textsOf(within(select).getAllByRole("option"));
}

function startSelect() {
  return screen.getByRole("combobox", { name: "Start" });
}

function endSelect() {
  return screen.getByRole("combobox", { name: "Ende" });
}

function kwhField() {
  return screen.getByRole("textbox", { name: "Geschätzte kWh" });
}

function bookButton() {
  return screen.getByRole("button", { name: "Buchen" });
}

async function fillForm(user: User, start: string, end: string, kwh: string) {
  await user.selectOptions(startSelect(), start);
  await user.selectOptions(endSelect(), end);
  await user.type(kwhField(), kwh);
}

async function chooseDay(user: User, date: string) {
  const day = screen.getByLabelText("Tag");
  await user.clear(day);
  await user.type(day, date);
  return day;
}

function expectNothingBelowTheDay(what: string) {
  expect(screen.queryByRole("heading", { name: "Frei" }), what).toBeNull();
  expect(screen.queryByRole("heading", { name: "Belegt" }), what).toBeNull();
  expect(screen.queryByRole("combobox", { name: "Start" }), what).toBeNull();
  expect(screen.queryByText("Lädt …"), what).toBeNull();
  expect(screen.queryByText("An diesem Tag ist die Wallbox nicht verfügbar."), what).toBeNull();
}

describe("Wallbox", () => {
  it("wallbox and its day, for a driver", async () => {
    const api = fakeApi();
    const description = "Hof <b>hinten</b>, **langsam** fahren";
    api.on(dayRoute(1, "2027-01-11"), ok({ ...wallbox1, description }));
    await renderApp("/wallboxes/1");
    await waitForElement(pageHeading, "heading „Wallbox am Marktplatz“");
    const wallboxRoutes = api.routes().filter((route) => route.startsWith("GET /api/wallboxes/1"));
    expect(new Set(wallboxRoutes), "today in Berlin, not in UTC or the test zone").toEqual(
      new Set([dayRoute(1, "2027-01-11")]),
    );
    expect(screen.getByText("Angeboten von Anna Becker")).toBeInTheDocument();
    expect(screen.getByText("Marktgasse 3, Lindenau")).toBeInTheDocument();
    const power = screen.getByText("11 kW");
    const plug = screen.getByText("Typ 2");
    expect(tileRowOf(power), "the plug stands in the power's tile row (sample ticket NS-2)").toContainElement(plug);
    expect(follows(power, plug)).toBe(true);
    expect(screen.getByText("0,39 €/kWh")).toBeInTheDocument();
    const idleFee = screen.getByText("0,05 €");
    expect(within(tileOf(idleFee)).getByText(IDLE_FEE_LABEL), "value and label in one tile").toBeInTheDocument();
    expect(within(tileOf(power)).getByText("Leistung"), "[spec: Wallbox kacheln]").toBeInTheDocument();
    expect(within(tileOf(plug)).getByText("Stecker"), "[spec: Wallbox kacheln]").toBeInTheDocument();
    const heading = pageHeading() as HTMLElement;
    expect(hero(), "the title stands in the hero photo").toContainElement(heading);
    expect(photoOf(hero()), "the wallbox's photo").toBe("/photos/marktplatz.jpg");
    expect(within(hero()).getByText("0,39 €/kWh"), "price badge in the hero").toBeInTheDocument();
    expectHiddenText(hero(), "AB");
    expect(within(hero()).getByText("Angeboten von Anna Becker"), "[spec: Wallbox kopffoto]").toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Beschreibung" })).toBeInTheDocument();
    const descriptionText = screen.getByText(description);
    expect(descriptionText.children, "the description is plain text, no HTML, no Markdown").toHaveLength(0);
    expect(mainElement().querySelector("b, strong")).toBeNull();
    expect(
      follows(descriptionText, screen.getByText("Anna Becker über die Wallbox")),
      "the host's line below the quote",
    ).toBe(true);
    expect(listTexts("Verfügbarkeit")).toEqual([
      "Mo 08:00–18:00",
      "Di 08:00–18:00",
      "Mi 08:00–18:00",
      "Do 08:00–18:00",
      "Fr 08:00–18:00",
      "Sa 10:00–14:00",
    ]);
    const day = screen.getByLabelText("Tag");
    expect(day).toHaveValue("2027-01-11");
    expect(day).toHaveAttribute("min", "2027-01-11");
    expect(listTexts("Frei")).toEqual(FREE_ON_THE_11TH);
    expect(listTexts("Belegt")).toEqual(BUSY_ON_THE_11TH);
    expect(optionTexts(startSelect())).toEqual(["Bitte wählen", ...quarterHours("08:00", "17:45")]);
    expect(optionTexts(endSelect())).toEqual(["Bitte wählen", ...quarterHours("08:15", "18:00")]);
    for (const select of [startSelect(), endSelect()]) {
      expect(select).toHaveValue("");
      expect(select).toHaveDisplayValue("Bitte wählen");
    }
    expect(kwhField()).toHaveValue("");
    expect(kwhField()).toHaveAttribute("inputmode", "decimal");
    expect(screen.queryByText(/Voraussichtlich/)).toBeNull();
    expect(screen.queryByText(KWH_HINT)).toBeNull();
    expect(textOf(priceArea(EMPTY_PRICE)), "[spec: Buchungsformular preisfläche]").toBe(EMPTY_PRICE);
    expect(bookButton()).toBeDisabled();
    for (const field of [startSelect(), endSelect(), kwhField()]) {
      for (const attribute of ["required", "min", "max", "pattern"]) {
        expect(field, `no native validation`).not.toHaveAttribute(attribute);
      }
    }
    for (const link of within(screen.getByRole("banner")).getAllByRole("link")) {
      expect(link, textOf(link)).not.toHaveAttribute("aria-current");
    }
    expect(follows(chooseHeading(), day), "„Ladefenster wählen“ above „Tag“").toBe(true);
    expectDecorationHidden(mainElement());
  });

  it("another day, after changing it", async () => {
    const api = fakeApi();
    api.on(dayRoute(1, "2027-01-12"), ok(wallbox1On(tuesdayThe12th)));
    api.on(
      dayRoute(1, "2027-01-13"),
      ok(
        wallbox1On({
          date: "2027-01-13",
          start: "2027-01-12T23:00:00.000Z",
          end: "2027-01-13T23:00:00.000Z",
          windows: [{ start: "2027-01-13T07:10:00.000Z", end: "2027-01-13T16:50:00.000Z" }],
          busy: [],
          free: [{ start: "2027-01-13T07:10:00.000Z", end: "2027-01-13T16:50:00.000Z" }],
        }),
      ),
    );
    const user = await renderApp("/wallboxes/1");
    const heading = await waitForElement(pageHeading, "heading „Wallbox am Marktplatz“");
    const availability = screen.getByRole("list", { name: "Verfügbarkeit" });
    await fillForm(user, "08:00", "09:00", "20");
    const releaseThe12th = api.hold(dayRoute(1, "2027-01-12"));
    const day = await chooseDay(user, "2027-01-12");
    const loading = await waitForElement(() => screen.queryByText("Lädt …"), "„Lädt …“ below „Tag“");
    expect(follows(day, loading)).toBe(true);
    expect(screen.queryByRole("heading", { name: "Frei" })).toBeNull();
    expect(screen.queryByRole("heading", { name: "Belegt" })).toBeNull();
    expect(screen.queryByRole("combobox", { name: "Start" })).toBeNull();
    expect(heading).toBeInTheDocument();
    expect(availability).toBeInTheDocument();
    expect(screen.getByText(wallbox1.description)).toBeInTheDocument();
    expect(day).toBeInTheDocument();
    expect(day).toHaveFocus();
    await chooseDay(user, "2027-01-13");
    await waitFor(() => expect(listTexts("Frei")).toEqual(["08:10–17:50 Uhr"]));
    expect(screen.getByRole("heading", { name: "Belegt" })).toBeInTheDocument();
    expect(screen.getByText("Nichts belegt.")).toBeInTheDocument();
    expect(startSelect()).toHaveDisplayValue("Bitte wählen");
    expect(endSelect()).toHaveDisplayValue("Bitte wählen");
    expect(optionTexts(startSelect())).toEqual(["Bitte wählen", ...quarterHours("08:15", "17:30")]);
    expect(optionTexts(endSelect())).toEqual(["Bitte wählen", ...quarterHours("08:30", "17:45")]);
    await releaseThe12th();
    expect(listTexts("Frei"), "the late answer for the 12th is dropped").toEqual(["08:10–17:50 Uhr"]);
  });

  it("a day with nothing free", async () => {
    const api = fakeApi();
    api.on(
      dayRoute(1, "2027-01-13"),
      ok(
        wallbox1On({
          date: "2027-01-13",
          start: "2027-01-12T23:00:00.000Z",
          end: "2027-01-13T23:00:00.000Z",
          windows: [{ start: "2027-01-13T07:00:00.000Z", end: "2027-01-13T17:00:00.000Z" }],
          busy: [{ start: "2027-01-13T07:00:00.000Z", end: "2027-01-13T23:00:00.000Z", kind: "block" }],
          free: [],
        }),
      ),
    );
    const user = await renderApp("/wallboxes/1");
    await waitForElement(pageHeading, "heading „Wallbox am Marktplatz“");
    await chooseDay(user, "2027-01-13");
    await waitForElement(
      () => screen.queryByText("An diesem Tag ist nichts mehr frei."),
      "the sentence for a day without free time",
    );
    expect(listTexts("Belegt")).toEqual(["08:00–24:00 Uhr · Sperrzeit"]);
    expect(startSelect()).toBeInTheDocument();
  });

  it("a day without windows", async () => {
    const api = fakeApi();
    api.on(
      dayRoute(1, "2027-01-17"),
      ok(
        wallbox1On({
          date: "2027-01-17",
          start: "2027-01-16T23:00:00.000Z",
          end: "2027-01-17T23:00:00.000Z",
          windows: [],
          busy: [],
          free: [],
        }),
      ),
    );
    const user = await renderApp("/wallboxes/1");
    await waitForElement(pageHeading, "heading „Wallbox am Marktplatz“");
    await chooseDay(user, "2027-01-17");
    await waitForElement(
      () => screen.queryByText("An diesem Tag ist die Wallbox nicht verfügbar."),
      "the sentence for a day without windows",
    );
    expect(screen.queryByRole("heading", { name: "Frei" })).toBeNull();
    expect(screen.queryByRole("heading", { name: "Belegt" })).toBeNull();
    expect(screen.queryByRole("combobox", { name: "Start" })).toBeNull();
    expect(screen.queryByRole("textbox", { name: "Geschätzte kWh" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Buchen" })).toBeNull();
  });

  it("no valid day in the field", async () => {
    const api = fakeApi();
    api.on(dayRoute(1, "2027-01-12"), ok(wallbox1On(tuesdayThe12th)));
    const user = await renderApp("/wallboxes/1");
    await waitForElement(pageHeading, "heading „Wallbox am Marktplatz“");
    await waitFor(() => expect(listTexts("Frei")).toEqual(FREE_ON_THE_11TH));
    const requestsBefore = api.requests.length;
    const day = screen.getByLabelText("Tag");
    await user.clear(day);
    expectNothingBelowTheDay("an empty „Tag“ shows nothing below it");
    expect(api.requests.length, "an empty „Tag“ sends no request").toBe(requestsBefore);
    await user.type(day, "2027-01-05");
    expect(day).toHaveValue("2027-01-05");
    expectNothingBelowTheDay("a day before today shows nothing below „Tag“");
    expect(api.count(dayRoute(1, "2027-01-05")), "no request for a day before today").toBe(0);
    await chooseDay(user, "2027-01-12");
    await waitFor(() => expect(listTexts("Frei")).toEqual(["08:00–18:00 Uhr"]));
  });

  it("price preview while typing", async () => {
    const api = fakeApi();
    const user = await renderApp("/wallboxes/1");
    await waitForElement(pageHeading, "heading „Wallbox am Marktplatz“");
    const kwh = kwhField();
    for (const typed of ["12,5", "12.5"]) {
      await user.clear(kwh);
      await user.type(kwh, typed);
      expect(textOf(priceArea(PREVIEW_12_5)), `„${typed}“`).toBe(PREVIEW_12_5);
    }
    await user.clear(kwh);
    await user.type(kwh, "200");
    const preview200 = "Voraussichtlich 78,00 € (200 kWh × 0,39 €/kWh)";
    expect(textOf(priceArea(preview200)), "[spec: Buchungsformular preisfläche]").toBe(preview200);
    await user.clear(kwh);
    expect(screen.queryByText(/Voraussichtlich/), "an empty field shows no amount").toBeNull();
    expect(screen.queryByText(KWH_HINT), "an empty field shows no hint").toBeNull();
    expect(textOf(priceArea(EMPTY_PRICE)), "an empty field shows the hint sentence").toBe(EMPTY_PRICE);
    for (const typed of ["0", "-3", "abc", "200,001", "12,3456"]) {
      await user.clear(kwh);
      await user.type(kwh, typed);
      const hint = screen.getByText(KWH_HINT);
      expect(screen.queryByText(/Voraussichtlich/), `no amount for „${typed}“`).toBeNull();
      expect(kwh, `„${typed}“`).toHaveAttribute("aria-invalid", "true");
      expect(bookButton(), `„${typed}“`).toBeDisabled();
      expect(screen.queryByRole("alert"), "the hint is not an alert").toBeNull();
      expect(hint.closest("[aria-live]"), "the preview line").toHaveAttribute("aria-live", "polite");
    }
    await user.clear(kwh);
    await user.type(kwh, "12,5");
    expect(bookButton(), "kWh alone is not enough").toBeDisabled();
    await user.selectOptions(startSelect(), "08:00");
    await user.selectOptions(endSelect(), "09:00");
    expect(bookButton()).toBeEnabled();
    expect(api.routes(), "typing sends no request").toEqual([
      "GET /api/people",
      dayRoute(1, "2027-01-11"),
    ]);
    expect(textOf(priceArea(PREVIEW_12_5)), "the amount depends on kWh only").toBe(PREVIEW_12_5);
    await user.clear(kwh);
    await user.type(kwh, "   ");
    expect(textOf(priceArea(EMPTY_PRICE)), "only spaces count as empty").toBe(EMPTY_PRICE);
    expect(kwh, "only spaces are not invalid").not.toHaveAttribute("aria-invalid", "true");
  });

  it("booked", async () => {
    const api = fakeApi();
    const booking8: Booking = {
      id: 8,
      wallboxId: 1,
      driverId: 4,
      start: "2027-01-11T15:00:00.000Z",
      end: "2027-01-11T17:00:00.000Z",
      estimatedKwh: 20,
      status: "booked",
      pricePreviewCents: 780,
      cancelledAt: null,
      cancellationFeeCents: null,
      completion: null,
    };
    const user = await renderApp("/wallboxes/1");
    await waitForElement(pageHeading, "heading „Wallbox am Marktplatz“");
    await fillForm(user, "16:00", "18:00", "20");
    const releaseBooking = api.hold("POST /api/bookings");
    await user.click(bookButton());
    const sending = screen.getByRole("button", { name: "Wird gebucht …" });
    expect(sending).toBeDisabled();
    await user.click(sending);
    expect(api.bodies("POST /api/bookings"), "one POST with the local times in UTC").toEqual([
      { wallboxId: 1, driverId: 4, start: "2027-01-11T15:00:00.000Z", end: "2027-01-11T17:00:00.000Z", estimatedKwh: 20 },
    ]);
    const releaseReload = api.hold(dayRoute(1, "2027-01-11"));
    await releaseBooking({ status: 201, body: booking8 });
    const status = screen.getByRole("status");
    expect(textOf(status)).toBe("Gebucht: Mo., 11.01.2027, 16:00–18:00 Uhr, voraussichtlich 7,80 €.");
    const toBookings = screen.getByRole("link", { name: "Zu meinen Buchungen" });
    expect(toBookings).toHaveAttribute("href", "/bookings");
    expect(status, "the sentence and its link are separate elements").not.toContainElement(toBookings);
    expect(follows(status, toBookings)).toBe(true);
    expect(follows(chooseHeading(), status), "the success area at the top of the card").toBe(true);
    expect(follows(status, screen.getByLabelText("Tag")), "the success area above „Tag“").toBe(true);
    expect(startSelect()).toHaveDisplayValue("Bitte wählen");
    expect(endSelect()).toHaveDisplayValue("Bitte wählen");
    expect(kwhField()).toHaveValue("");
    await waitFor(() => expect(api.count(dayRoute(1, "2027-01-11")), "the day reloads").toBe(2));
    expect(screen.queryByText("Lädt …"), "a reload keeps the shown day").toBeNull();
    expect(listTexts("Frei")).toEqual(FREE_ON_THE_11TH);
    expect(listTexts("Belegt")).toEqual(BUSY_ON_THE_11TH);
    expect(screen.getByRole("status")).toBe(status);
    await releaseReload(
      ok(
        wallbox1On({
          ...wallbox1.day,
          busy: [...wallbox1.day.busy, { start: "2027-01-11T15:00:00.000Z", end: "2027-01-11T17:00:00.000Z", kind: "booking" }],
          free: wallbox1.day.free.slice(0, 2),
        }),
      ),
    );
    expect(listTexts("Belegt")).toEqual([...BUSY_ON_THE_11TH, "16:00–18:00 Uhr · Buchung"]);
    api.on(dayRoute(1, "2027-01-12"), ok(wallbox1On(tuesdayThe12th)));
    await chooseDay(user, "2027-01-12");
    expect(screen.queryByRole("status"), "a changed day removes the sentence").toBeNull();
  });

  it("booking refused", async () => {
    const api = fakeApi();
    const user = await renderApp("/wallboxes/2");
    await waitForElement(() => pageHeading("Carport Lindenstraße"), "heading „Carport Lindenstraße“");
    const availability = listTexts("Verfügbarkeit");
    expect(availability.slice(0, 3), "one line per weekday").toEqual([
      "Mo 07:00–09:00 und 17:00–22:00",
      "Di 07:00–09:00 und 17:00–22:00",
      "Mi 07:00–09:00 und 17:00–22:00",
    ]);
    expect(availability, "one entry per weekday with windows").toHaveLength(7);
    expect(optionTexts(startSelect())).toEqual(["Bitte wählen", ...quarterHours("07:00", "21:45")]);
    expect(optionTexts(endSelect())).toEqual(["Bitte wählen", ...quarterHours("07:15", "22:00")]);
    await fillForm(user, "08:30", "10:00", "8,7");
    expect(
      textOf(priceArea("Voraussichtlich 3,92 € (8,7 kWh × 0,45 €/kWh)")),
      "391.5 rounds up, where naive float math gives 391",
    ).toBe("Voraussichtlich 3,92 € (8,7 kWh × 0,45 €/kWh)");
    api.on("POST /api/bookings", apiError(409, "outside_availability"));
    const releaseReload = api.hold(dayRoute(2, "2027-01-11"));
    await user.click(bookButton());
    const alert = await waitForElement(() => screen.queryByRole("alert"), "the error sentence");
    expect(textOf(alert)).toBe("Die Wallbox ist in diesem Zeitraum nicht verfügbar.");
    expect(follows(bookButton(), alert), "the sentence stands below the form").toBe(true);
    expect(screen.queryByText(DEVELOPER_MESSAGE, { exact: false }), "never the API's message").toBeNull();
    expect(startSelect()).toHaveDisplayValue("08:30");
    expect(endSelect()).toHaveDisplayValue("10:00");
    expect(kwhField()).toHaveValue("8,7");
    await waitFor(() => expect(api.count(dayRoute(2, "2027-01-11")), "the day reloads after a 409").toBe(2));
    expect(listTexts("Frei"), "the shown lists stay while the day reloads").toEqual(["07:00–09:00 Uhr", "17:00–22:00 Uhr"]);
    expect(screen.getByText("Nichts belegt.")).toBeInTheDocument();
    await releaseReload();
    const answers: { answer: Answer | "offline"; edge: string; sentence: string }[] = [
      { edge: "409 overlap", answer: apiError(409, "overlap"), sentence: "Dieses Zeitfenster überschneidet sich mit einer anderen Buchung." },
      { edge: "500 internal", answer: apiError(500, "internal"), sentence: "Das hat nicht geklappt. Bitte versuch es noch einmal." },
      { edge: "409 blocked", answer: apiError(409, "blocked"), sentence: "Der Gastgeber hat die Wallbox in diesem Zeitraum gesperrt." },
      { edge: "400 end_before_start", answer: apiError(400, "end_before_start"), sentence: "Das Ende muss nach dem Start liegen." },
      { edge: "409 with an unknown code", answer: apiError(409, "not_a_known_code"), sentence: "Das hat nicht geklappt. Bitte versuch es noch einmal." },
      {
        edge: "400 not_quarter_hour",
        answer: apiError(400, "not_quarter_hour"),
        sentence: "Start und Ende müssen auf eine Viertelstunde fallen, zum Beispiel 09:00 oder 09:15.",
      },
      {
        edge: "400 invalid_duration",
        answer: apiError(400, "invalid_duration"),
        sentence: "Ein Ladefenster muss zwischen 30 Minuten und 8 Stunden lang sein.",
      },
      { edge: "400 start_in_past", answer: apiError(400, "start_in_past"), sentence: "Der Start muss in der Zukunft liegen." },
      { edge: "400 invalid_input", answer: apiError(400, "invalid_input"), sentence: "Bitte prüfe deine Eingaben." },
      { edge: "no answer (offline)", answer: "offline", sentence: "Der Server ist nicht erreichbar." },
    ];
    for (const { edge, answer, sentence } of answers) {
      if (answer === "offline") api.offline("POST /api/bookings");
      else api.on("POST /api/bookings", answer);
      const postsBefore = api.count("POST /api/bookings");
      await user.click(bookButton());
      await waitFor(() => expect(api.count("POST /api/bookings"), edge).toBe(postsBefore + 1));
      await waitFor(() => expect(textOf(screen.getByRole("alert")), `${edge}`).toBe(sentence));
      expect(screen.queryByText(DEVELOPER_MESSAGE, { exact: false }), `${edge}: never the API's message`).toBeNull();
    }
    await user.selectOptions(startSelect(), "08:45");
    expect(screen.queryByRole("alert"), "using the form again removes the sentence").toBeNull();
  });

  it("a host sees a hint instead of the form", async () => {
    fakeApi();
    const user = await renderApp("/wallboxes/1");
    await waitForElement(pageHeading, "heading „Wallbox am Marktplatz“");
    expect(startSelect(), "Lena Hoffmann gets the form").toBeInTheDocument();
    await user.selectOptions(screen.getByRole("combobox", { name: "Ich bin" }), "Anna Becker");
    await waitForElement(
      () => screen.queryByText("Zum Buchen wähle oben einen Fahrer aus."),
      "the hint for a host",
    );
    expect(screen.queryByRole("combobox", { name: "Start" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Buchen" })).toBeNull();
    expect(listTexts("Frei")).toEqual(FREE_ON_THE_11TH);
    expect(listTexts("Belegt")).toEqual(BUSY_ON_THE_11TH);
    expect(chooseHeading(), "the day part is the same for hosts").toBeInTheDocument();
    expect(screen.getByLabelText("Tag"), "the day part is the same for hosts").toBeInTheDocument();
    expect(
      follows(screen.getByRole("list", { name: "Belegt" }), screen.getByText("Zum Buchen wähle oben einen Fahrer aus.")),
      "the hint takes the form's place",
    ).toBe(true);
  });

  it("unknown wallbox", async () => {
    const api = fakeApi();
    api.on(dayRoute(99, "2027-01-11"), apiError(404, "not_found"));
    await renderApp("/wallboxes/99");
    const heading = await waitForElement(
      () => pageHeading("Diese Wallbox gibt es nicht."),
      "heading „Diese Wallbox gibt es nicht.“",
    );
    const overview = screen.getByRole("link", { name: "Zur Übersicht" });
    expect(overview).toHaveAttribute("href", "/");
    expect(follows(heading, overview)).toBe(true);
    expect(mainElement().querySelector("img"), "no photo").toBeNull();
    expect(mainElement().querySelector(".hero"), "no hero").toBeNull();
  });

  it("failed to load", async () => {
    const api = fakeApi();
    api.on(dayRoute(1, "2027-01-11"), apiError(500, "internal"));
    await renderApp("/wallboxes/1");
    const alert = await waitForElement(() => screen.queryByRole("alert"), "the load error");
    expect(textOf(alert)).toBe("Die Daten konnten nicht geladen werden.");
    expect(textOf(mainElement()), "the page holds only the load error").toBe("Die Daten konnten nicht geladen werden.");
    expect(pageHeading()).toBeNull();
    expect(screen.queryByLabelText("Tag")).toBeNull();
    expect(within(mainElement()).queryAllByRole("button"), "no reload button").toHaveLength(0);
    expect(within(mainElement()).queryAllByRole("link"), "no link").toHaveLength(0);
  });

  describe("a new wallbox without a photo and without times", () => {
    it("green surface in the hero, no times", async () => {
      const api = fakeApi();
      const listed = newWallboxes[0];
      const newWallbox: WallboxDetail = {
        ...wallbox1,
        id: listed.id,
        hostId: 1,
        hostName: listed.hostName,
        title: listed.title,
        description: listed.description,
        address: listed.address,
        pricePerKwhCents: listed.pricePerKwhCents,
        idleFeePerMinuteCents: listed.idleFeePerMinuteCents,
        availability: [],
        day: { ...wallbox1.day, windows: [], busy: [], free: [] },
      };
      api.on(dayRoute(7, "2027-01-11"), ok(newWallbox));
      await renderApp("/wallboxes/7");
      const heading = await waitForElement(() => pageHeading(listed.title), `heading „${listed.title}“`);
      expect(hero(), "the title stands in the hero").toContainElement(heading);
      expect(photoOf(hero()), "no photo for an unknown id").toBeNull();
      const placeholder = photoPlaceholderOf(hero());
      expect(placeholder, "the green surface in place of the photo").not.toBeNull();
      expect(placeholder, "[spec: Fotos alt_text]").toHaveAttribute("aria-hidden", "true");
      expect(within(hero()).getByText("0,29 €/kWh"), "price badge in the hero").toBeInTheDocument();
      expectHiddenText(hero(), "C");
      expect(within(hero()).getByText("Angeboten von Cher"), "[spec: Initialen]").toBeInTheDocument();
      const availability = screen.getByRole("list", { name: "Verfügbarkeit" });
      expect(within(availability).queryAllByRole("listitem"), "no windows").toHaveLength(0);
      const noTimes = screen.getByText("Keine Zeiten eingetragen.");
      expect(follows(availability, noTimes), "the sentence after the empty list").toBe(true);
      expect(screen.getByText("An diesem Tag ist die Wallbox nicht verfügbar."), "[spec: Wallbox buchungskarte]").toBeInTheDocument();
      expect(screen.queryByRole("combobox", { name: "Start" }), "no form").toBeNull();
      expect(screen.queryByRole("button", { name: "Buchen" }), "no form").toBeNull();
      expect(chooseHeading(), "[spec: Wallbox buchungskarte]").toBeInTheDocument();
    });
  });
});
