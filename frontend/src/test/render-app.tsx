import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { expect, vi } from "vitest";
import { App } from "../App";

export const DEFAULT_NOW = "2027-01-10T23:30:00.000Z";

export const PERSON_KEY = "nachbarstrom.personId";

type RenderOptions = { person?: number; now?: string; waitForPeople?: boolean };

export async function renderApp(
  path: string,
  { person, now = DEFAULT_NOW, waitForPeople = true }: RenderOptions = {},
) {
  if (person !== undefined) localStorage.setItem(PERSON_KEY, String(person));
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(now);
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
  if (waitForPeople) await screen.findByRole("combobox", { name: "Ich bin" });
  return user;
}

export type User = Awaited<ReturnType<typeof renderApp>>;

export async function waitForElement(query: () => HTMLElement | null, what: string): Promise<HTMLElement> {
  return waitFor(() => {
    const element = query();
    expect(element, what).not.toBeNull();
    return element as HTMLElement;
  });
}

export function mainElement(): HTMLElement {
  const main = screen.queryByRole("main");
  expect(main, "the page stands in <main>").not.toBeNull();
  return main as HTMLElement;
}

export function textOf(element: Element): string {
  return (element.textContent ?? "").replace(/\s+/g, " ").trim();
}

export function textsOf(elements: Element[]): string[] {
  return elements.map(textOf);
}

export function follows(first: Element, second: Element): boolean {
  return Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING);
}

export function quarterHours(from: string, to: string): string[] {
  const minutesOf = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
  const times: string[] = [];
  for (let minutes = minutesOf(from); minutes <= minutesOf(to); minutes += 15) {
    const hours = String(Math.floor(minutes / 60)).padStart(2, "0");
    times.push(`${hours}:${String(minutes % 60).padStart(2, "0")}`);
  }
  return times;
}

export const PHOTO_PLACEHOLDER = ".photo-placeholder";

export function hero(): HTMLElement {
  const element = mainElement().querySelector<HTMLElement>(".hero");
  expect(element, "the page has a hero photo").not.toBeNull();
  return element as HTMLElement;
}

export function photoOf(element: Element): string | null {
  const images = element.querySelectorAll("img");
  expect(images.length, "at most one photo").toBeLessThanOrEqual(1);
  return images[0]?.getAttribute("src") ?? null;
}

export function photoPlaceholderOf(element: Element): HTMLElement | null {
  return element.querySelector<HTMLElement>(PHOTO_PLACEHOLDER);
}

function insideHiddenDecoration(element: Element): boolean {
  return element.closest('[aria-hidden="true"]') !== null;
}

export function expectDecorationHidden(element: Element) {
  for (const image of Array.from(element.querySelectorAll("img"))) {
    expect(image, `photo ${image.getAttribute("src")} is decoration`).toHaveAttribute("alt", "");
  }
  for (const icon of Array.from(element.querySelectorAll("svg"))) {
    expect(insideHiddenDecoration(icon), "every icon sits in aria-hidden").toBe(true);
  }
}

function innermostWithText(root: Element, text: string): HTMLElement[] {
  const matches = [root, ...Array.from(root.querySelectorAll("*"))].filter(
    (element): element is HTMLElement => element instanceof HTMLElement && textOf(element) === text,
  );
  return matches.filter((element) => !matches.some((other) => other !== element && element.contains(other)));
}

export function expectHiddenText(element: Element, text: string, spec = "Initialen") {
  const matches = innermostWithText(element, text);
  expect(matches.length, `an element with the text „${text}“`).toBeGreaterThan(0);
  for (const match of matches) {
    expect(insideHiddenDecoration(match), `„${text}“ sits in aria-hidden`).toBe(true);
  }
}

export function byTextContent(root: Element, text: string, spec?: string): HTMLElement {
  const matches = innermostWithText(root, text);
  const specTag = spec ? `` : "";
  expect(matches.length, `one element with the text content „${text}“${specTag}`).toBeGreaterThan(0);
  return matches[0];
}
