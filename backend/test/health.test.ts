import { describe, expect, it } from "vitest";
import { startApp } from "./helpers.js";

describe("GET /api/health", () => {
  it("answers ok", async () => {
    const res = await startApp().get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });
});
