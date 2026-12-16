import { cleanup, screen, within } from "@testing-library/react";
import { apiError, fakeApi } from "./test/fake-api";
import {
  PERSON_KEY,
  byTextContent,
  expectDecorationHidden,
  expectHiddenText,
  follows,
  hero,
  mainElement,
  photoOf,
  renderApp,
  textOf,
  textsOf,
  waitForElement,
} from "./test/render-app";

const navigation = [
  { name: "In der Nähe", href: "/" },
  { name: "Meine Buchungen", href: "/bookings" },
  { name: "Gastgeber-Bereich", href: "/host" },
];

function personSelect() {
  return screen.getByRole("combobox", { name: "Ich bin" });
}

function currentLinks() {
  return textsOf(screen.queryAllByRole("link").filter((link) => link.hasAttribute("aria-current")));
}

describe("App", () => {
  it("shows the app name, now: header once the people are loaded", async () => {
    fakeApi();
    await renderApp("/");
    expect(screen.queryByRole("link", { name: "nachbarstrom" }), "„nachbarstrom“ links to the start page").toHaveAttribute("href", "/");
    expect(screen.queryByRole("heading", { name: "nachbarstrom" })).toBeNull();
    for (const { name, href } of navigation) {
      expect(screen.getByRole("link", { name }), name).toHaveAttribute("href", href);
    }
    expect(screen.getByRole("link", { name: "In der Nähe" })).toHaveAttribute("aria-current", "page");
    expect(currentLinks()).toEqual(["In der Nähe"]);
    const groups = within(personSelect()).getAllByRole("group");
    expect(groups.map((group) => group.getAttribute("label"))).toEqual(["Gastgeber", "Fahrer"]);
    expect(textsOf(within(groups[0]).getAllByRole("option"))).toEqual(["Anna Becker", "Jonas Weber", "Petra Schulz"]);
    expect(textsOf(within(groups[1]).getAllByRole("option"))).toEqual(["Lena Hoffmann", "Tobias Klein", "Sophie Wagner"]);
    expect(personSelect()).toHaveDisplayValue("Lena Hoffmann");
    const banner = screen.getByRole("banner");
    expectHiddenText(banner, "LH");
    expectDecorationHidden(banner);
  });

  it("people still loading", async () => {
    const api = fakeApi();
    const releasePeople = api.hold("GET /api/people");
    await renderApp("/", { waitForPeople: false });
    const main = await waitForElement(() => screen.queryByRole("main"), "<main> while the people load");
    expect(textOf(main)).toBe("Lädt …");
    expect(screen.queryByRole("combobox", { name: "Ich bin" })).toBeNull();
    expect(within(main).queryByRole("heading")).toBeNull();
    await releasePeople();
    await waitForElement(() => screen.queryByRole("combobox", { name: "Ich bin" }), "„Ich bin“ after the people");
    await waitForElement(
      () => screen.queryByRole("heading", { level: 1, name: "Laden bei Nachbarn." }),
      "the page heading after the people",
    );
  });

  it("people failed to load", async () => {
    const api = fakeApi();
    api.on("GET /api/people", apiError(500, "internal"));
    await renderApp("/", { waitForPeople: false });
    const alert = await waitForElement(() => screen.queryByRole("alert"), "the load error");
    expect(textOf(alert)).toBe("Die Daten konnten nicht geladen werden.");
    const main = screen.getByRole("main");
    expect(main).toContainElement(alert);
    expect(textOf(main)).toBe("Die Daten konnten nicht geladen werden.");
    expect(screen.queryByRole("combobox", { name: "Ich bin" })).toBeNull();
    expect(screen.queryByRole("heading")).toBeNull();
  });

  it("the chosen person is remembered", async () => {
    fakeApi();
    const user = await renderApp("/");
    expect(personSelect(), "the first driver by default").toHaveDisplayValue("Lena Hoffmann");
    await user.selectOptions(personSelect(), "Jonas Weber");
    expect(localStorage.getItem(PERSON_KEY)).toBe("2");
    const banner = screen.getByRole("banner");
    expectHiddenText(banner, "JW");
    expect(textOf(banner), "the initials follow the chosen person").not.toContain("LH");
    cleanup();
    await renderApp("/");
    expect(personSelect()).toHaveDisplayValue("Jonas Weber");
  });

  it("a stored person that no longer exists", async () => {
    fakeApi();
    await renderApp("/", { person: 99 });
    expect(personSelect()).toHaveDisplayValue("Lena Hoffmann");
  });

  it.each(["/gibt-es-nicht", "/bookings/1", "/host/x"])(
    "unknown path %s",
    async (path) => {
      fakeApi();
      await renderApp(path);
      const heading = await waitForElement(
        () => screen.queryByRole("heading", { level: 1, name: "Diese Seite gibt es nicht." }),
        "the not-found heading",
      );
      const home = screen.getByRole("link", { name: "Zur Startseite" });
      expect(home).toHaveAttribute("href", "/");
      expect(follows(heading, home)).toBe(true);
      expect(screen.getByRole("link", { name: "nachbarstrom" })).toHaveAttribute("href", "/");
      for (const { name, href } of navigation) {
        expect(screen.getByRole("link", { name }), name).toHaveAttribute("href", href);
      }
      expect(personSelect()).toBeInTheDocument();
      expect(currentLinks(), "no header link is marked on the not-found page").toEqual([]);
      expect(photoOf(hero()), "the barn photo").toBe("/photos/scheune.jpg");
      expect(hero(), "the heading stands in the photo").toContainElement(heading);
      const main = mainElement();
      expectHiddenText(main, "404", "Nicht gefunden");
      expect(follows(byTextContent(main, "404"), heading), "„404“ above the heading").toBe(true);
      expectDecorationHidden(main);
    },
  );

  it.each([
    { path: "/bookings/", link: "Meine Buchungen" },
    { path: "/host/", link: "Gastgeber-Bereich" },
  ])("the open page's link is marked with a trailing slash too: $path", async ({ path, link }) => {
    fakeApi();
    await renderApp(path);
    await waitForElement(() => screen.queryByRole("heading", { level: 1, name: link }), `the page „${link}“`);
    expect(screen.getByRole("link", { name: link })).toHaveAttribute("aria-current", "page");
    expect(currentLinks(), `only „${link}“ is marked`).toEqual([link]);
  });
});
