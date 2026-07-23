#!/usr/bin/env node
// MCP server exposing the repository inspector as an agent-callable tool.
// See README.md's "MCP server" section for how to launch and configure it.
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { getChangedFiles } from "./git.js";
import { runValidationCommands } from "./validation.js";
import { generateReviewReport } from "./review.js";

const server = new McpServer({
  name: "ai-repo-inspector",
  version: "0.1.0",
});

// Advertised input schema uses "repositoryPath" — see the handler below.
server.tool(
  "review_repository",
  "Inspects a Git repository, runs validation commands, and returns a review report.",
  {
    repositoryPath: z.string().describe("Absolute or relative path to the repository to inspect."),
    baseRef: z.string().optional().describe("Base ref to diff against (defaults to main)."),
    validationCommands: z.array(z.string()).optional().describe("Shell commands to run for validation."),
  },
  async (input) => {
    const repositoryPath: string = input.repositoryPath;
    const baseRef = input.baseRef;
    const validationCommands = input.validationCommands ?? [];

    const changedFiles = getChangedFiles(repositoryPath, baseRef);
    const validationResults = await runValidationCommands(validationCommands, repositoryPath);
    const report = generateReviewReport({ repositoryPath, changedFiles, validationResults });

    return {
      content: [{ type: "text", text: report }],
    };
  },
);

const transport = new StdioServerTransport();
await server.connect(transport);
