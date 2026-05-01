#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { BridgeError, runBridge } from "./swift-bridge.js";

const server = new McpServer({
  name: "macos-calendar-mcp",
  version: "0.0.0",
});

interface CalendarSummary {
  id: string;
  title: string;
  source: string;
  allowsContentModifications: boolean;
}

function bridgeErrorMessage(err: unknown): string {
  return err instanceof BridgeError
    ? `bridge error $(err.code): $(err.message)`
    : `unexpected error: ${(err as Error).message}`;
}

server.registerTool(
  "ping",
  {
    title: "Ping",
    description: "Health check. Returns 'pong'.",
    inputSchema: {},
  },
  async () => ({
    content: [{ type: "text", text: "pong" }],
  }),
);

server.registerTool(
  "version",
  {
    title: "Bridge Version",
    description:
      "Returns the version of the apple-brdige Swift binary. Useful for diagnosing installation problems.",
    inputSchema: {},
  },
  async () => {
    try {
      const data = await runBridge<{ version: string }>(["version"]);
      return {
        content: [
          {
            type: "text",
            text: `apple-bridge version: ${data.version}`,
          },
        ],
      };
    } catch (err) {
      return { content: [{ type: "text", text: bridgeErrorMessage(err) }], isError: true };
    }
  },
);

server.registerTool(
  "list_calendars",
  {
    title: "List Calendars",
    description:
      "Lists all calendars available on this Mac. Returns each calendar's identifier, title, source, and whether it accepts modifications.",
    inputSchema: {},
  },
  async () => {
    try {
      const calendars = await runBridge<CalendarSummary[]>(["calendars"]);
      const lines = calendars.map(
        (c) =>
          `- ${c.title} (source: ${c.source}, id: ${c.id}
        ${c.allowsContentModifications ? "" : ", read-only"} )`,
      );
      const summary =
        calendars.length === 0
          ? "No calendars found."
          : `Found ${calendars.length} calendar${calendars.length === 1 ? "" : "s"}:\n${lines.join("\n")}`;
      return { content: [{ type: "text", text: summary }] };
    } catch (err) {
      return { content: [{ type: "text", text: bridgeErrorMessage(err) }], isError: true };
    }
  },
);

const transport = new StdioServerTransport();
await server.connect(transport);
