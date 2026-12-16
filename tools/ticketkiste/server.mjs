import { existsSync, readFileSync, readdirSync, realpathSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const REQUIRED_KEYS = ["id", "titel", "status"];

const naturalOrder = new Intl.Collator("de", { numeric: true }).compare;

function headOf(text) {
  const lines = text.split(/\r?\n/);
  if (lines[0] !== "---") return {};
  const head = {};
  for (const line of lines.slice(1)) {
    if (line === "---") return head;
    const colon = line.indexOf(":");
    if (colon > 0) head[line.slice(0, colon).trim()] = line.slice(colon + 1).trim();
  }
  return {};
}

function readTickets(ticketsDir) {
  if (!existsSync(ticketsDir)) return { tickets: [], skipped: [] };
  const files = readdirSync(ticketsDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .map((entry) => entry.name)
    .sort(naturalOrder);
  const tickets = [];
  const skipped = [];
  for (const file of files) {
    const text = readFileSync(join(ticketsDir, file), "utf8");
    const head = headOf(text);
    if (REQUIRED_KEYS.every((key) => head[key])) tickets.push({ ...head, text });
    else skipped.push(file);
  }
  return { tickets, skipped };
}

function listing({ tickets, skipped }, status) {
  const wanted = status?.trim();
  const shown = tickets
    .filter((ticket) => wanted === undefined || ticket.status === wanted)
    .sort((a, b) => naturalOrder(a.id, b.id));
  const lines = shown.length > 0 ? shown.map((ticket) => `${ticket.id} · ${ticket.status} · ${ticket.titel}`) : ["Keine Tickets gefunden."];
  if (skipped.length > 0) lines.push(`Übersprungen, Kopf unvollständig: ${skipped.join(", ")}`);
  return lines.join("\n");
}

function text(content) {
  return { content: [{ type: "text", text: content }] };
}

export function createServer(ticketsDir = fileURLToPath(new URL("../../tickets/", import.meta.url))) {
  const server = new McpServer({ name: "ticketkiste", version: "1.0.0" });

  server.registerTool(
    "tickets_auflisten",
    {
      description:
        "Listet die Tickets aus tickets/ auf, eine Zeile je Ticket: id · status · titel. Mit status nur die Tickets mit genau diesem Status.",
      inputSchema: { status: z.string().optional().describe("Nur Tickets mit diesem Status, zum Beispiel offen oder erledigt") },
      annotations: { readOnlyHint: true },
    },
    async ({ status }) => text(listing(readTickets(ticketsDir), status)),
  );

  server.registerTool(
    "ticket_lesen",
    {
      description: "Liest ein Ticket aus tickets/ mit Kopf und Text, genau so, wie es in der Datei steht.",
      inputSchema: { id: z.string().describe("Die id des Tickets, zum Beispiel NS-1") },
      annotations: { readOnlyHint: true },
    },
    async ({ id }) => {
      const wanted = id.trim();
      const ticket = readTickets(ticketsDir).tickets.find((candidate) => candidate.id === wanted);
      return ticket ? text(ticket.text) : { ...text(`Kein Ticket mit der id ${wanted}.`), isError: true };
    },
  );

  return server;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await createServer().connect(new StdioServerTransport());
}
