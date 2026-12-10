#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { executeToolCall, getToolDefinitions } from "./tools.js";

const DEFAULT_TARGET_DIR = "C:\\Users\\hiren\\Documents\\mcpserver\\mcp01";
const TARGET_DIR = process.env.MCP_OUTPUT_DIR || DEFAULT_TARGET_DIR;

const server = new Server(
  {
    name: "mcp01-kamwo-escript",
    version: "1.13.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Register list of tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: getToolDefinitions(),
  };
});

// Register tool execution handler
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  return executeToolCall(name, args, {
    targetDir: TARGET_DIR,
  });
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("[mcp01] Kamwo Escript MCP Server running on stdio");
}

main().catch((err) => {
  console.error("[mcp01] Fatal error in main():", err);
  process.exit(1);
});
