import "@testing-library/jest-dom/vitest";

const browserDialogs = ["alert", "confirm", "prompt"] as const;

beforeEach(() => {
  for (const dialog of browserDialogs) {
    vi.spyOn(window, dialog).mockImplementation(() => {
      throw new Error(`window.${dialog} was called, but the app shows no browser dialogs`);
    });
  }
});

afterEach(() => {
  for (const dialog of browserDialogs) {
    expect(window[dialog], `window.${dialog} must never be called`).not.toHaveBeenCalled();
  }
  vi.useRealTimers();
  localStorage.clear();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
