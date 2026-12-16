import { describe, expect, it } from "vitest";
import { startApp } from "./helpers.js";

describe("GET /api/people", () => {
  it("the six sample people", async () => {
    const res = await startApp().get("/api/people");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([
      { id: 1, name: "Anna Becker", role: "host" },
      { id: 2, name: "Jonas Weber", role: "host" },
      { id: 3, name: "Petra Schulz", role: "host" },
      { id: 4, name: "Lena Hoffmann", role: "driver" },
      { id: 5, name: "Tobias Klein", role: "driver" },
      { id: 6, name: "Sophie Wagner", role: "driver" },
    ]);
  });
});
