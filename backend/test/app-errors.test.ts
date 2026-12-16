import { describe, expect, it } from "vitest";
import { expectError, startApp } from "./helpers.js";

describe("App errors", () => {
  it("unknown /api route", async () => {
    expectError(await startApp().get("/api/nope"), 404, "not_found");
  });

  it("unexpected error", async () => {
    const app = startApp();
    app.db.close();
    expectError(await app.get("/api/people"), 500, "internal");
    expect(app.logLines("stderr"), "the backend logs the unexpected error").not.toEqual([]);
  });
});
