import { screen, waitFor, within } from "@testing-library/react";
import { apiError, fakeApi, nearbyRoute, ok } from "../test/fake-api";
import {
  expectDecorationHidden,
  expectHiddenText,
  follows,
  hero,
  mainElement,
  photoOf,
  photoPlaceholderOf,
  renderApp,
  textOf,
  waitForElement,
} from "../test/render-app";
import { nearbyWallboxes, newWallboxes } from "../test/sample-data";

const RADII = ["5 km", "10 km", "20 km"];

const PHOTOS_BY_ID = [
  "/photos/marktplatz.jpg",
  "/photos/carport.jpg",
  "/photos/garage-2.jpg",
  "/photos/gaertnerei-2.jpg",
  "/photos/birkenweg.jpg",
  "/photos/scheune.jpg",
];

const SEED_CARDS = [
  { price: "0,39 €/kWh", distance: "0,3 km entfernt", initials: "AB", power: "11 kW", idleFee: "Standgebühr 0,05 €/min", times: "Mo–Fr 08:00–18:00, Sa 10:00–14:00" },
  { price: "0,45 €/kWh", distance: "2,1 km entfernt", initials: "AB", power: "22 kW", idleFee: "Standgebühr 0,10 €/min", times: "Täglich 07:00–09:00 und 17:00–22:00" },
  { price: "0,35 €/kWh", distance: "3,8 km entfernt", initials: "JW", power: "11 kW", idleFee: "Standgebühr 0,05 €/min", times: "Mo–Fr 18:00–23:00, Sa und So 08:00–20:00" },
  { price: "0,42 €/kWh", distance: "6,4 km entfernt", initials: "JW", power: "22 kW", idleFee: "Standgebühr 0,08 €/min", times: "Mo–Sa 06:00–20:00" },
  { price: "0,32 €/kWh", distance: "8,9 km entfernt", initials: "PS", power: "11 kW", idleFee: "Standgebühr 0,03 €/min", times: "Di und Do 09:00–17:00" },
];

async function waitForEntries(count: number): Promise<HTMLElement[]> {
  return waitFor(() => {
    const entries = within(mainElement()).queryAllByRole("listitem");
    expect(entries, `${count} wallbox entries`).toHaveLength(count);
    return entries;
  });
}

function titleLinkOf(entry: HTMLElement): HTMLElement {
  return within(entry).getAllByRole("link")[0];
}

function titlesOf(entries: HTMLElement[]): string[] {
  return entries.map((entry) => textOf(titleLinkOf(entry)));
}

function radioGroup(): HTMLElement {
  const group = screen.queryByRole("radiogroup", { name: "Umkreis" });
  expect(group, "radiogroup „Umkreis“").not.toBeNull();
  return group as HTMLElement;
}

function radio(name: string) {
  return within(radioGroup()).getByRole("radio", { name });
}

function pageHeading() {
  return screen.queryByRole("heading", { level: 1, name: "Laden bei Nachbarn." });
}

function countHeading(name: string) {
  return screen.queryByRole("heading", { level: 2, name });
}

describe("Wallboxen in der Nähe", () => {
  it("list for the default radius", async () => {
    const api = fakeApi();
    await renderApp("/", { person: 1 });
    const heading = await waitForElement(pageHeading, "heading „Laden bei Nachbarn.“");
    expect(screen.getByText("Standort"), "[spec: In der Nähe standort_leiste]").toBeInTheDocument();
    expect(screen.getByText("Lindenau, Marktplatz"), "[spec: In der Nähe standort_leiste]").toBeInTheDocument();
    const radios = within(radioGroup()).getAllByRole("radio");
    expect(radios, "three radios").toHaveLength(RADII.length);
    RADII.forEach((name, index) => expect(radios[index], `radio ${index + 1} is „${name}“`).toBe(radio(name)));
    expect(radio("10 km"), "10 km by default").toBeChecked();
    const entries = await waitForEntries(5);
    expect(api.count(nearbyRoute(10)), "requests the list for 10 km").toBeGreaterThan(0);
    expect(titlesOf(entries)).toEqual(nearbyWallboxes.slice(0, 5).map((wallbox) => wallbox.title));
    const first = entries[0];
    expect(within(first).getByRole("link", { name: "Wallbox am Marktplatz" })).toHaveAttribute("href", "/wallboxes/1");
    for (const fact of ["0,3 km entfernt", "11 kW", "0,39 €/kWh", "Standgebühr 0,05 €/min"]) {
      expect(within(first).getByText(fact), fact).toBeInTheDocument();
    }
    for (const { address } of nearbyWallboxes) {
      expect(textOf(mainElement()), "no address in the list (sample ticket NS-1)").not.toContain(address);
    }
    expect(screen.getByRole("link", { name: "In der Nähe" })).toHaveAttribute("aria-current", "page");
    expect(hero(), "the heading stands in the hero photo").toContainElement(heading);
    expect(photoOf(hero()), "[spec: Fotos kopffoto_nach_seite]").toBe("/photos/hero.jpg");
    expect(countHeading("5 Wallboxen in der Nähe"), "[spec: In der Nähe h2_anzahl]").toBeInTheDocument();
    SEED_CARDS.forEach((card, index) => {
      const entry = entries[index];
      const wallbox = nearbyWallboxes[index];
      const what = `entry ${wallbox.id}`;
      expect(photoOf(entry), `${what}`).toBe(PHOTOS_BY_ID[index]);
      expect(within(entry).getByText(card.price), `${what}: price badge`).toBeInTheDocument();
      expect(within(entry).getByText(card.distance), `${what}: distance`).toBeInTheDocument();
      expectHiddenText(entry, card.initials);
      expect(within(entry).getByText(`Angeboten von ${wallbox.hostName}`), `${what}`).toBeInTheDocument();
      const quote = within(entry).getByText(wallbox.description);
      expect(textOf(quote), `${what}: the quote marks come from CSS`).toBe(wallbox.description);
      expect(textOf(entry), `${what}: no quote marks in the text`).not.toMatch(/[„“”]/);
      const power = within(entry).getByText(card.power);
      const plug = within(entry).getByText("Typ 2");
      const idleFee = within(entry).getByText(card.idleFee);
      expect(power.parentElement, `${what}: one facts line`).toContainElement(plug);
      expect(power.parentElement, `${what}: one facts line`).toContainElement(idleFee);
      expect(follows(power, plug), `${what}: plug after power`).toBe(true);
      expect(follows(plug, idleFee), `${what}: idle fee after plug`).toBe(true);
      expect(within(entry).getByText(card.times), `${what}`).toBeInTheDocument();
    });
    const chooseLinks = within(mainElement()).queryAllByRole("link", { name: "Ladefenster wählen" });
    expect(chooseLinks, "only the big card").toHaveLength(1);
    expect(first, "[spec: In der Nähe liste große Karte]").toContainElement(chooseLinks[0]);
    expect(chooseLinks[0], "[spec: In der Nähe liste große Karte]").toHaveAttribute("href", "/wallboxes/1");
    expect(follows(titleLinkOf(first), chooseLinks[0]), "after the title").toBe(true);
    expectDecorationHidden(mainElement());
  });

  it("list after changing the radius", async () => {
    const api = fakeApi();
    const user = await renderApp("/");
    await waitForEntries(5);
    const heading = pageHeading();
    expect(heading, "heading „Laden bei Nachbarn.“").not.toBeNull();
    const group = radioGroup();
    const releaseFiveKm = api.hold(nearbyRoute(5));
    await user.click(radio("5 km"));
    await waitForElement(() => within(mainElement()).queryByText("Lädt …"), "„Lädt …“ in place of the list");
    expect(within(mainElement()).queryAllByRole("listitem")).toHaveLength(0);
    expect(heading).toBeInTheDocument();
    expect(group).toBeInTheDocument();
    expect(radio("5 km")).toBeChecked();
    expect(radio("5 km")).toHaveFocus();
    expect(countHeading("Wallboxen in der Nähe"), "no count while loading").toBeInTheDocument();
    expect(hero(), "[spec: In der Nähe zustände lädt]").toBeInTheDocument();
    expect(screen.getByText("Lindenau, Marktplatz"), "[spec: In der Nähe zustände lädt]").toBeInTheDocument();
    await user.click(radio("20 km"));
    expect(radio("20 km"), "focus stays on the chosen radio while loading").toHaveFocus();
    const entries = await waitForEntries(6);
    expect(radio("20 km"), "focus stays on the chosen radio after loading").toHaveFocus();
    expect(api.count(nearbyRoute(20)), "requests the list for 20 km").toBeGreaterThan(0);
    expect(titlesOf(entries)).toEqual(nearbyWallboxes.map((wallbox) => wallbox.title));
    expect(countHeading("6 Wallboxen in der Nähe"), "[spec: In der Nähe h2_anzahl]").toBeInTheDocument();
    expect(photoOf(entries[5]), "[spec: Fotos wallbox_nach_id]").toBe("/photos/scheune.jpg");
    expect(within(entries[5]).getByText("Sa und So 09:00–18:00"), "[spec: Zeiten-Zeile]").toBeInTheDocument();
    await releaseFiveKm();
    expect(
      titlesOf(within(mainElement()).getAllByRole("listitem")),
      "the late 5 km answer is dropped",
    ).toEqual(nearbyWallboxes.map((wallbox) => wallbox.title));
    const tenKmRequests = api.count(nearbyRoute(10));
    await user.keyboard("{ArrowLeft}");
    expect(radio("10 km"), "arrow keys move like native radios").toBeChecked();
    expect(radio("10 km"), "[spec: In der Nähe umkreis]").toHaveFocus();
    await waitFor(() =>
      expect(api.count(nearbyRoute(10)), "the arrow key loads the list for 10 km").toBe(tenKmRequests + 1),
    );
    await waitForEntries(5);
  });

  it("nothing in the radius", async () => {
    const api = fakeApi();
    api.on(nearbyRoute(5), ok([]));
    const user = await renderApp("/");
    await waitForEntries(5);
    await user.click(radio("5 km"));
    await waitForElement(
      () => screen.queryByText("Im Umkreis von 5 km gibt es keine Wallbox."),
      "the empty sentence with the radius",
    );
    expect(within(mainElement()).queryAllByRole("listitem"), "the sample card is aria-hidden").toHaveLength(0);
    expect(countHeading("Wallboxen in der Nähe"), "[spec: In der Nähe h2_anzahl]").toBeInTheDocument();
    expect(hero(), "[spec: In der Nähe zustände leer]").toBeInTheDocument();
    expect(radioGroup(), "[spec: In der Nähe zustände leer]").toBeInTheDocument();
  });

  it("list failed to load", async () => {
    const api = fakeApi();
    api.on(nearbyRoute(10), apiError(500, "internal"));
    await renderApp("/");
    const alert = await waitForElement(() => within(mainElement()).queryByRole("alert"), "the load error");
    expect(textOf(alert)).toBe("Die Daten konnten nicht geladen werden.");
    expect(within(mainElement()).queryAllByRole("listitem")).toHaveLength(0);
    expect(pageHeading()).toBeInTheDocument();
    expect(radioGroup()).toBeInTheDocument();
    expect(countHeading("Wallboxen in der Nähe"), "[spec: In der Nähe h2_anzahl]").toBeInTheDocument();
    expect(screen.getByText("Lindenau, Marktplatz"), "[spec: In der Nähe zustände fehler]").toBeInTheDocument();
    expect(within(mainElement()).queryAllByRole("button"), "no reload button").toHaveLength(0);
  });

  describe("new wallboxes without a photo", () => {
    it("cards without a photo, with special times", async () => {
      const api = fakeApi();
      api.on(nearbyRoute(10), ok(newWallboxes));
      const user = await renderApp("/");
      const entries = await waitForEntries(4);
      expect(countHeading("4 Wallboxen in der Nähe"), "[spec: In der Nähe h2_anzahl]").toBeInTheDocument();
      entries.forEach((entry, index) => {
        const what = `entry ${newWallboxes[index].id}`;
        expect(photoOf(entry), `${what}: no photo`).toBeNull();
        const placeholder = photoPlaceholderOf(entry);
        expect(placeholder, `${what}: the green surface in place of the photo`).not.toBeNull();
        expect(placeholder, `${what}`).toHaveAttribute("aria-hidden", "true");
      });
      const [seven, eight, nine, ten] = entries;
      const sevenData = newWallboxes[0];
      expect(follows(photoPlaceholderOf(seven) as HTMLElement, titleLinkOf(seven)), "the surface before the title").toBe(true);
      expectHiddenText(seven, "C");
      expect(within(seven).getByText("Angeboten von Cher"), "[spec: Initialen]").toBeInTheDocument();
      expect(textOf(titleLinkOf(seven)), "the long title is not cut").toBe(sevenData.title);
      const quote = within(seven).getByText(sevenData.description);
      expect(textOf(quote), "the full description stays in the DOM").toBe(sevenData.description);
      expect(textOf(seven), "no „…“ and no quote marks in the text").not.toMatch(/[…„“”]/);
      expect(textOf(seven), "no times line without windows").not.toMatch(/Täglich|\d\d:\d\d/);
      const chooseLinks = within(mainElement()).queryAllByRole("link", { name: "Ladefenster wählen" });
      expect(chooseLinks, "only the big card").toHaveLength(1);
      expect(seven, "[spec: In der Nähe liste große Karte]").toContainElement(chooseLinks[0]);
      expect(chooseLinks[0], "[spec: In der Nähe liste große Karte]").toHaveAttribute("href", "/wallboxes/7");
      expect(within(eight).getByText("Mo, Mi und Fr 09:00–12:00"), "runs").toBeInTheDocument();
      expect(within(nine).getByText("Mo–Mi und Fr 09:00–12:00"), "runs").toBeInTheDocument();
      expect(
        within(ten).getByText("Mo und So 09:00–12:00, Di 07:00–08:00, 12:00–13:00 und 18:00–19:00"),
        "three windows, groups by their first weekday",
      ).toBeInTheDocument();
      api.on(nearbyRoute(5), ok([sevenData]));
      await user.click(radio("5 km"));
      await waitForEntries(1);
      expect(countHeading("1 Wallbox in der Nähe"), "[spec: In der Nähe h2_anzahl geladen_eine]").toBeInTheDocument();
    });
  });
});
