import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { afterEach, describe, expect, it } from "vitest";
import { createServer } from "./server.mjs";

const SERVER_PATH = fileURLToPath(new URL("./server.mjs", import.meta.url));
const REPO_TICKETS = fileURLToPath(new URL("../../tickets/", import.meta.url));

const folders = [];
const clients = [];

afterEach(async () => {
  for (const client of clients.splice(0)) await client.close();
  for (const folder of folders.splice(0)) rmSync(folder, { recursive: true, force: true });
});

function folderWith(files = {}) {
  const folder = mkdtempSync(join(tmpdir(), "ticketkiste-"));
  folders.push(folder);
  for (const [name, content] of Object.entries(files)) {
    mkdirSync(dirname(join(folder, name)), { recursive: true });
    writeFileSync(join(folder, name), content);
  }
  return folder;
}

function ticket(id, status, titel, extraHead = "") {
  return `---\nid: ${id}\ntitel: ${titel}\nstatus: ${status}\n${extraHead}---\n\n## Worum es geht\n\nText von ${id}.\n`;
}

function filesIn(folder) {
  return readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name))
    .sort()
    .map((path) => [relative(folder, path), readFileSync(path, "utf8")]);
}

function storedSampleTicket(name) {
  const path = join(REPO_TICKETS, name);
  return existsSync(path) ? readFileSync(path, "utf8") : `<tickets/${name} is missing>`;
}

async function connectInProcess(ticketsDir) {
  const client = new Client({ name: "ticketkiste-test", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await createServer(ticketsDir).connect(serverTransport);
  await client.connect(clientTransport);
  clients.push(client);
  return client;
}

function linesOf(result) {
  expect(result.content, "one text block").toEqual([{ type: "text", text: expect.any(String) }]);
  return result.content[0].text.trimEnd().split("\n");
}

function list(client, status) {
  return client.callTool({ name: "tickets_auflisten", arguments: status === undefined ? {} : { status } });
}

function read(client, id) {
  return client.callTool({ name: "ticket_lesen", arguments: { id } });
}

describe("ticketkiste", () => {
  it("started with node over stdio, it serves the sample tickets", async () => {
    const client = new Client({ name: "ticketkiste-test", version: "1.0.0" });
    const transportErrors = [];
    client.onerror = (error) => transportErrors.push(error);
    await client.connect(
      new StdioClientTransport({ command: process.execPath, args: [SERVER_PATH], cwd: folderWith(), stderr: "pipe" }),
    );
    clients.push(client);
    expect(client.getServerVersion()).toMatchObject({ name: "ticketkiste", version: "1.0.0" });
    const { tools } = await client.listTools();
    expect(tools.map((tool) => tool.name).sort()).toEqual(["ticket_lesen", "tickets_auflisten"]);
    for (const tool of tools) {
      expect(tool.description, `${tool.name} has a description`).toMatch(/\S/);
      expect(tool.annotations?.readOnlyHint, `${tool.name} is read-only`).toBe(true);
    }
    const lines = linesOf(await list(client));
    const ns1 = lines.indexOf("NS-1 · offen · Adresse in der Liste „Wallboxen in der Nähe“ zeigen");
    const ns2 = lines.indexOf("NS-2 · erledigt · Stecker auf der Wallbox-Seite nennen");
    expect(ns1, "the line of NS-1").toBeGreaterThanOrEqual(0);
    expect(ns2, "the line of NS-2 after NS-1").toBeGreaterThan(ns1);
    expect((await read(client, "NS-2")).content).toEqual([{ type: "text", text: storedSampleTicket("NS-2.md") }]);
    expect(transportErrors, "stdout carries only MCP messages").toEqual([]);
  });

  it("tickets_auflisten", async () => {
    const folder = folderWith({
      "NS-10.md": ticket("NS-10", "offen", "Zehntes Ticket"),
      "NS-2.md": ticket("NS-2", "erledigt", "Zweites Ticket"),
      "NS-1.md": ticket("NS-1", "offen", "Fix: Uhrzeit", "prio: hoch\n"),
      "kaputt.md": "---\nid: NS-5\ntitel: Kopf ohne Status\n---\n\nText.\n",
      "notiz.txt": ticket("NS-6", "offen", "Keine Markdown-Datei"),
      "unter/NS-3.md": ticket("NS-3", "offen", "Im Unterordner"),
    });
    const client = await connectInProcess(folder);
    expect(linesOf(await list(client))).toEqual([
      "NS-1 · offen · Fix: Uhrzeit",
      "NS-2 · erledigt · Zweites Ticket",
      "NS-10 · offen · Zehntes Ticket",
      "Übersprungen, Kopf unvollständig: kaputt.md",
    ]);
    writeFileSync(join(folder, "NS-4.md"), ticket("NS-4", "offen", "Neu dazu"));
    expect(linesOf(await list(client)), "a new ticket shows up without a restart").toEqual([
      "NS-1 · offen · Fix: Uhrzeit",
      "NS-2 · erledigt · Zweites Ticket",
      "NS-4 · offen · Neu dazu",
      "NS-10 · offen · Zehntes Ticket",
      "Übersprungen, Kopf unvollständig: kaputt.md",
    ]);
  });

  it("tickets_auflisten by status", async () => {
    const client = await connectInProcess(
      folderWith({
        "NS-1.md": ticket("NS-1", "offen", "Offenes Ticket"),
        "NS-2.md": ticket("NS-2", "erledigt", "Erledigtes Ticket"),
        "NS-3.md": ticket("NS-3", "erledigt", "Noch ein erledigtes Ticket"),
      }),
    );
    const done = ["NS-2 · erledigt · Erledigtes Ticket", "NS-3 · erledigt · Noch ein erledigtes Ticket"];
    expect(linesOf(await list(client, "erledigt"))).toEqual(done);
    expect(linesOf(await list(client, " erledigt ")), "the filter is trimmed").toEqual(done);
    expect(linesOf(await list(client, "Erledigt")), "the filter matches exactly").toEqual(["Keine Tickets gefunden."]);
  });

  it("ticket_lesen", async () => {
    const files = {
      "NS-10.md": ticket("NS-10", "offen", "Zehntes Ticket"),
      "a.md": ticket("NS-7", "offen", "Steht in a.md"),
      "b.md": ticket("NS-7", "erledigt", "Steht in b.md"),
    };
    const folder = folderWith(files);
    const before = filesIn(folder);
    const client = await connectInProcess(folder);
    expect((await read(client, "NS-10")).content).toEqual([{ type: "text", text: files["NS-10.md"] }]);
    expect((await read(client, " NS-10 ")).content, "the id is trimmed").toEqual([{ type: "text", text: files["NS-10.md"] }]);
    expect(await read(client, "NS-99")).toMatchObject({
      isError: true,
      content: [{ type: "text", text: "Kein Ticket mit der id NS-99." }],
    });
    expect((await read(client, "NS-7")).content, "the first file in name order").toEqual([{ type: "text", text: files["a.md"] }]);
    expect(filesIn(folder), "the tools only read").toEqual(before);
  });

  it("no tickets folder", async () => {
    const client = await connectInProcess(join(folderWith(), "gibt-es-nicht"));
    expect(linesOf(await list(client))).toEqual(["Keine Tickets gefunden."]);
    expect(await read(client, "NS-1")).toMatchObject({
      isError: true,
      content: [{ type: "text", text: "Kein Ticket mit der id NS-1." }],
    });
  });
});
