import { describe, expect, it } from "vitest";
import { expectError, startApp } from "./helpers.js";

describe("DELETE /api/blocks/:id", () => {
  it("deletes, also a block that has begun", async () => {
    const app = startApp();
    const res = await app.del("/api/blocks/1");
    expect(res.status).toBe(204);
    expect(res.text, "no body").toBe("");
    const anna = await app.get("/api/hosts/1/wallboxes");
    expect(anna.body[0]).toEqual(expect.objectContaining({ id: 1, blocks: [] }));
    const monday = await app.get("/api/wallboxes/1?date=2027-01-11");
    expect(
      monday.body.day.busy.filter((busy: { kind: string }) => busy.kind === "block"),
      "no block among the busy times",
    ).toEqual([]);
    app.setNow("2027-01-13T06:00:00.000Z"); // Mi 07:00, block 2 has begun
    expect((await app.del("/api/blocks/2")).status).toBe(204);
  });

  it("unknown blocks", async () => {
    const app = startApp();
    expectError(await app.del("/api/blocks/99"), 404, "not_found");
    expectError(await app.del("/api/blocks/abc"), 404, "not_found");
    expect((await app.del("/api/blocks/1")).status).toBe(204);
    expectError(await app.del("/api/blocks/1"), 404, "not_found");
  });
});
