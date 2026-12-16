import { screen, waitFor, within } from "@testing-library/react";
import { apiError, fakeApi, ok } from "../test/fake-api";
import type { User } from "../test/render-app";
import {
  DEFAULT_NOW,
  byTextContent,
  expectDecorationHidden,
  follows,
  hero,
  mainElement,
  photoOf,
  renderApp,
  textOf,
  textsOf,
  waitForElement,
} from "../test/render-app";
import { asBooking, booking1, booking4, booking7 } from "../test/sample-data";
import type { DriverBooking } from "../api";

const LENAS_LIST = "GET /api/bookings?driverId=4";

const ALREADY_STARTED = "Die Buchung hat schon begonnen und lässt sich nicht mehr stornieren.";

function pageHeading() {
  return screen.queryByRole("heading", { level: 1, name: "Meine Buchungen" });
}

async function waitForEntries(count: number): Promise<HTMLElement[]> {
  return waitFor(() => {
    const entries = within(mainElement()).queryAllByRole("listitem");
    expect(entries, `${count} booking entries`).toHaveLength(count);
    return entries;
  });
}

function entryOf(title: string): HTMLElement {
  const entry = within(mainElement()).getByRole("link", { name: title }).closest("li");
  expect(entry, `the entry of „${title}“`).not.toBeNull();
  return entry as HTMLElement;
}

function expectAmount(entry: HTMLElement, amount: string) {
  byTextContent(entry, amount, "Meine Buchungen Betrag");
}

function titlesOf(entries: HTMLElement[]): string[] {
  return entries.map((entry) => textOf(within(entry).getByRole("link")));
}

async function cancelAt(user: User, title: string) {
  await user.click(within(entryOf(title)).getByRole("button", { name: "Stornieren" }));
  await user.click(within(entryOf(title)).getByRole("button", { name: "Ja, stornieren" }));
}

function cancelled(booking: DriverBooking, cancelledAt: string, cancellationFeeCents: number): DriverBooking {
  return { ...booking, status: "cancelled", cancelledAt, cancellationFeeCents };
}

describe("Meine Buchungen", () => {
  it("a driver's bookings", async () => {
    const api = fakeApi();
    await renderApp("/bookings", { now: "2027-01-11T08:30:00.000Z" });
    const heading = await waitForElement(pageHeading, "heading „Meine Buchungen“");
    const [completed, begun, upcoming] = await waitForEntries(3);
    expect(api.count(LENAS_LIST), "requests Lena's bookings").toBeGreaterThan(0);
    expect(within(completed).getByRole("link", { name: "Garage am Mühlbach" })).toHaveAttribute("href", "/wallboxes/3");
    for (const text of ["Mo., 28.12.2026, 18:00–20:00 Uhr", "abgeschlossen"]) {
      expect(within(completed).getByText(text), text).toBeInTheDocument();
    }
    expectAmount(completed, "5,32 € (Laden 4,97 € + Standgebühr 0,35 €)");
    expect(within(completed).queryByRole("button", { name: "Stornieren" })).toBeNull();
    expect(within(begun).getByRole("link", { name: "Wallbox am Marktplatz" })).toBeInTheDocument();
    for (const text of ["Mo., 11.01.2027, 09:00–11:00 Uhr", "gebucht"]) {
      expect(within(begun).getByText(text), text).toBeInTheDocument();
    }
    expectAmount(begun, "voraussichtlich 7,80 €");
    expect(within(begun).queryByRole("button", { name: "Stornieren" }), "its start has passed").toBeNull();
    expect(within(upcoming).getByRole("link", { name: "Scheune Oberlindenau" })).toBeInTheDocument();
    for (const text of ["Sa., 16.01.2027, 10:00–13:00 Uhr", "gebucht"]) {
      expect(within(upcoming).getByText(text), text).toBeInTheDocument();
    }
    expectAmount(upcoming, "voraussichtlich 15,20 €");
    expect(within(upcoming).getByRole("button", { name: "Stornieren" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Meine Buchungen" })).toHaveAttribute("aria-current", "page");
    expect(hero(), "the heading stands in the hero photo").toContainElement(heading);
    expect(photoOf(hero()), "[spec: Fotos kopffoto_nach_seite]").toBe("/photos/birkenweg.jpg");
    expect(photoOf(completed), "wallbox 3").toBe("/photos/garage-2.jpg");
    expect(photoOf(begun), "wallbox 1").toBe("/photos/marktplatz.jpg");
    expect(photoOf(upcoming), "wallbox 6").toBe("/photos/scheune.jpg");
    expectDecorationHidden(mainElement());
  });

  it("another driver, after switching", async () => {
    const api = fakeApi();
    const releaseLena = api.hold(LENAS_LIST);
    const releaseTobias = api.hold("GET /api/bookings?driverId=5");
    const user = await renderApp("/bookings");
    const heading = await waitForElement(pageHeading, "heading „Meine Buchungen“");
    await user.selectOptions(screen.getByRole("combobox", { name: "Ich bin" }), "Tobias Klein");
    await waitFor(() => expect(api.count("GET /api/bookings?driverId=5"), "requests Tobias's bookings").toBe(1));
    expect(within(mainElement()).getByText("Lädt …")).toBeInTheDocument();
    expect(within(mainElement()).queryAllByRole("listitem")).toHaveLength(0);
    expect(heading).toBeInTheDocument();
    await releaseTobias();
    const [gardenCentre, marketplace] = await waitForEntries(2);
    expect(within(gardenCentre).getByRole("link", { name: "Hofeinfahrt Gärtnerei" })).toBeInTheDocument();
    expect(within(gardenCentre).getByText("storniert")).toBeInTheDocument();
    expect(within(gardenCentre).getByText("kostenlos storniert")).toBeInTheDocument();
    expect(photoOf(gardenCentre), "wallbox 4").toBe("/photos/gaertnerei-2.jpg");
    expect(within(marketplace).getByRole("link", { name: "Wallbox am Marktplatz" })).toBeInTheDocument();
    expect(within(marketplace).getByText("gebucht")).toBeInTheDocument();
    expectAmount(marketplace, "voraussichtlich 4,88 €");
    await releaseLena();
    expect(
      titlesOf(within(mainElement()).getAllByRole("listitem")),
      "Lena's late list is dropped",
    ).toEqual(["Hofeinfahrt Gärtnerei", "Wallbox am Marktplatz"]);
  });

  it("a host sees a hint", async () => {
    const api = fakeApi();
    const user = await renderApp("/bookings");
    await waitForEntries(3);
    await user.selectOptions(screen.getByRole("combobox", { name: "Ich bin" }), "Anna Becker");
    await waitForElement(
      () => screen.queryByText("Diese Seite ist für Fahrer. Wähle oben einen Fahrer aus."),
      "the hint for a host",
    );
    expect(within(mainElement()).queryAllByRole("listitem")).toHaveLength(0);
    expect(api.count("GET /api/bookings?driverId=1"), "no bookings request for a host").toBe(0);
  });

  it("no bookings yet", async () => {
    const api = fakeApi();
    api.on(LENAS_LIST, ok([]));
    await renderApp("/bookings");
    const empty = await waitForElement(
      () => screen.queryByText("Du hast noch keine Buchungen."),
      "the empty sentence",
    );
    const nearby = screen.getByRole("link", { name: "Wallboxen in der Nähe" });
    expect(nearby).toHaveAttribute("href", "/");
    expect(empty).not.toContainElement(nearby);
    expect(follows(empty, nearby)).toBe(true);
    expect(within(mainElement()).queryAllByRole("listitem"), "the sample card is aria-hidden").toHaveLength(0);
  });

  it("list failed to load", async () => {
    const api = fakeApi();
    api.on(LENAS_LIST, apiError(500, "internal"));
    await renderApp("/bookings");
    const alert = await waitForElement(() => within(mainElement()).queryByRole("alert"), "the load error");
    expect(textOf(alert)).toBe("Die Daten konnten nicht geladen werden.");
    expect(within(mainElement()).queryAllByRole("listitem")).toHaveLength(0);
    expect(within(mainElement()).queryAllByRole("button"), "no reload button").toHaveLength(0);
  });

  it("confirmation inside the entry", async () => {
    const api = fakeApi();
    const user = await renderApp("/bookings", { now: "2027-01-11T06:30:00.000Z" });
    await waitForEntries(3);
    await user.click(within(entryOf("Wallbox am Marktplatz")).getByRole("button", { name: "Stornieren" }));
    const entry = entryOf("Wallbox am Marktplatz");
    expect(within(entry).queryByRole("button", { name: "Stornieren" })).toBeNull();
    expect(within(entry).getByText("Stornieren kostet 3,90 € (50 % der Preisvorschau).")).toBeInTheDocument();
    expect(within(entry).getByRole("button", { name: "Ja, stornieren" })).toBeInTheDocument();
    expect(within(entry).getByRole("button", { name: "Nicht stornieren" })).toHaveFocus();
    expect(api.count("POST /api/bookings/4/cancel"), "opening the confirmation sends nothing").toBe(0);
    await user.click(within(entry).getByRole("button", { name: "Nicht stornieren" }));
    expect(within(entryOf("Wallbox am Marktplatz")).queryByText(/Stornieren kostet/)).toBeNull();
    expect(within(entryOf("Wallbox am Marktplatz")).getByRole("button", { name: "Stornieren" })).toBeInTheDocument();
    expect(api.requests.filter((request) => request.method === "POST"), "„Nicht stornieren“ sends nothing").toEqual([]);
    await user.click(within(entryOf("Scheune Oberlindenau")).getByRole("button", { name: "Stornieren" }));
    expect(within(entryOf("Scheune Oberlindenau")).getByText("Kostenlos stornieren?")).toBeInTheDocument();
  });

  it("the start passed before the click", async () => {
    const api = fakeApi();
    const user = await renderApp("/bookings", { now: "2027-01-11T07:59:00.000Z" });
    await waitForEntries(3);
    const cancel = within(entryOf("Wallbox am Marktplatz")).getByRole("button", { name: "Stornieren" });
    vi.setSystemTime("2027-01-11T08:00:00.000Z");
    await user.click(cancel);
    const entry = entryOf("Wallbox am Marktplatz");
    expect(within(entry).getByText(ALREADY_STARTED)).toBeInTheDocument();
    expect(within(entry).queryByRole("button", { name: "Ja, stornieren" })).toBeNull();
    expect(within(entry).queryByRole("button", { name: "Nicht stornieren" })).toBeNull();
    expect(api.requests.filter((request) => request.method === "POST"), "nothing sent").toEqual([]);
  });

  it("cancelled after the 2-hour mark passed", async () => {
    const api = fakeApi();
    const user = await renderApp("/bookings", { now: "2027-01-11T05:59:00.000Z" });
    await waitForEntries(3);
    await user.click(within(entryOf("Wallbox am Marktplatz")).getByRole("button", { name: "Stornieren" }));
    expect(within(entryOf("Wallbox am Marktplatz")).getByText("Kostenlos stornieren?")).toBeInTheDocument();
    vi.setSystemTime("2027-01-11T06:01:00.000Z");
    const cancelledWithFee = cancelled(booking4, "2027-01-11T06:01:00.000Z", 390);
    api.on(LENAS_LIST, ok([booking1, cancelledWithFee, booking7]));
    const releaseCancel = api.hold("POST /api/bookings/4/cancel");
    await user.click(within(entryOf("Wallbox am Marktplatz")).getByRole("button", { name: "Ja, stornieren" }));
    expect(api.count("POST /api/bookings/4/cancel")).toBe(1);
    const yes = within(entryOf("Wallbox am Marktplatz")).getByRole("button", { name: "Ja, stornieren" });
    expect(yes).toBeDisabled();
    expect(within(entryOf("Wallbox am Marktplatz")).getByRole("button", { name: "Nicht stornieren" })).toBeDisabled();
    await user.click(yes);
    expect(api.count("POST /api/bookings/4/cancel"), "a second click sends nothing").toBe(1);
    await releaseCancel(ok(asBooking(cancelledWithFee)));
    const entry = entryOf("Wallbox am Marktplatz");
    expect(within(entry).queryByRole("button", { name: "Ja, stornieren" }), "the confirmation goes").toBeNull();
    expect(within(entry).queryByRole("button", { name: "Nicht stornieren" })).toBeNull();
    expect(within(entry).getByText("storniert")).toBeInTheDocument();
    const fee = within(entry).getByText("Stornogebühr 3,90 €");
    expect(within(entry).queryByRole("button", { name: "Stornieren" })).toBeNull();
    const status = within(entry).getByRole("status");
    expect(textOf(status), "the API's fee, not the 0 shown before").toBe("Storniert. Gebühr: 3,90 €.");
    expect(follows(fee, status)).toBe(true);
  });

  it("cancelled for free", async () => {
    const api = fakeApi();
    const cancelledForFree = cancelled(booking7, DEFAULT_NOW, 0);
    api.on("POST /api/bookings/7/cancel", ok(asBooking(cancelledForFree)));
    const user = await renderApp("/bookings");
    await waitForEntries(3);
    api.on(LENAS_LIST, ok([booking1, booking4, cancelledForFree]));
    await cancelAt(user, "Scheune Oberlindenau");
    const status = await waitForElement(
      () => within(entryOf("Scheune Oberlindenau")).queryByRole("status"),
      "the success sentence",
    );
    expect(textOf(status)).toBe("Storniert. Keine Gebühr.");
    const entry = entryOf("Scheune Oberlindenau");
    expect(within(entry).getByText("storniert")).toBeInTheDocument();
    expect(within(entry).getByText("kostenlos storniert")).toBeInTheDocument();
  });

  it("cancel refused", async () => {
    const api = fakeApi();
    const carport: DriverBooking = {
      ...booking4,
      id: 8,
      wallboxId: 2,
      start: "2027-01-13T06:00:00.000Z",
      end: "2027-01-13T08:00:00.000Z",
      pricePreviewCents: 900,
      wallboxTitle: "Carport Lindenstraße",
    };
    api.on(LENAS_LIST, ok([booking4, carport, booking7]));
    api.on("POST /api/bookings/4/cancel", apiError(409, "already_started"));
    api.on("POST /api/bookings/8/cancel", apiError(409, "not_booked"));
    api.on("POST /api/bookings/7/cancel", apiError(404, "not_found"));
    const user = await renderApp("/bookings");
    await waitForEntries(3);
    const releaseReload = api.hold(LENAS_LIST);
    await cancelAt(user, "Wallbox am Marktplatz");
    const alert = await waitForElement(
      () => within(entryOf("Wallbox am Marktplatz")).queryByRole("alert"),
      "the error sentence in the entry",
    );
    expect(textOf(alert)).toBe(ALREADY_STARTED);
    expect(textOf(entryOf("Wallbox am Marktplatz")).endsWith(ALREADY_STARTED), "the sentence ends the entry").toBe(true);
    await waitFor(() => expect(api.count(LENAS_LIST), "the list reloads after an error").toBe(2));
    expect(textOf(within(entryOf("Wallbox am Marktplatz")).getByRole("alert")), "the sentence stays while the list reloads").toBe(
      ALREADY_STARTED,
    );
    await releaseReload();
    await cancelAt(user, "Carport Lindenstraße");
    await waitFor(() =>
      expect(textOf(within(entryOf("Carport Lindenstraße")).getByRole("alert"))).toBe(
        "Die Buchung ist schon storniert oder abgeschlossen.",
      ),
    );
    await cancelAt(user, "Scheune Oberlindenau");
    await waitFor(() =>
      expect(textOf(within(entryOf("Scheune Oberlindenau")).getByRole("alert"))).toBe("Diese Buchung gibt es nicht mehr."),
    );
    await waitFor(() => expect(api.count(LENAS_LIST), "one reload per error").toBe(4));
    const entries = within(mainElement()).getAllByRole("listitem");
    expect(
      entries.map((entry) => textsOf(within(entry).queryAllByRole("alert"))),
      "each sentence in its own entry, after the reloads",
    ).toEqual([[ALREADY_STARTED], ["Die Buchung ist schon storniert oder abgeschlossen."], ["Diese Buchung gibt es nicht mehr."]]);
  });
});
