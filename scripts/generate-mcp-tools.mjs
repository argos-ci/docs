#!/usr/bin/env node
/**
 * Write docs/agents/mcp-tools.md, the list of the Argos MCP server's tools,
 * from the Argos OpenAPI specification.
 *
 * The MCP server derives its tools from that specification (`apps/backend/src/mcp`
 * in argos-ci/argos): every operation a personal access token or an OAuth token
 * can call becomes a tool, and the API marks it `x-gitbook-mcp: true` with the
 * same predicate. Listing the marked operations keeps the page and the server
 * in agreement. The page is generated whole: edit this script, not the page.
 *
 * Usage:
 *   pnpm mcp-tools                        Read the production specification.
 *   pnpm mcp-tools path/to/openapi.yaml   Read another one, such as an unreleased
 *                                         change (`pnpm --filter @argos/backend
 *                                         generate-openapi` in argos-ci/argos).
 *   pnpm mcp-tools --check                Fail when the page is out of date.
 */
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";

const DEFAULT_SPEC = "https://api.argos-ci.com/v2/openapi.yaml";
const API_REFERENCE_URL = "https://argos-ci.com/docs/api-reference/reference";
const PAGE_PATH = fileURLToPath(
  new URL("../docs/agents/mcp-tools.md", import.meta.url),
);
const METHODS = ["get", "post", "put", "patch", "delete"];

const args = process.argv.slice(2);
const check = args.includes("--check");
const source = args.find((arg) => !arg.startsWith("--")) ?? DEFAULT_SPEC;

const spec = parse(await readSource(source));
const tools = listTools(spec);
const page = renderPage(groupByTag(spec, tools), tools.length);

if (check) {
  const current = await readFile(PAGE_PATH, "utf8").catch(() => "");
  if (current !== page) {
    console.error(
      "docs/agents/mcp-tools.md is out of date. Run `pnpm mcp-tools` to update it.",
    );
    process.exit(1);
  }
  console.log(`docs/agents/mcp-tools.md lists all ${tools.length} tools.`);
} else {
  await writeFile(PAGE_PATH, page);
  console.log(`Wrote ${tools.length} tools to docs/agents/mcp-tools.md.`);
}

async function readSource(location) {
  if (!/^https?:\/\//.test(location)) {
    return readFile(location, "utf8");
  }
  const response = await fetch(location);
  if (!response.ok) {
    throw new Error(`GET ${location} answered ${response.status}`);
  }
  return response.text();
}

/**
 * The operations exposed as tools, in specification order. Name, type and
 * scope follow `buildTool` in apps/backend/src/mcp/tools.ts.
 */
function listTools(spec) {
  const tools = [];
  for (const [path, pathItem] of Object.entries(spec.paths ?? {})) {
    for (const method of METHODS) {
      const operation = pathItem[method];
      if (!operation?.["x-gitbook-mcp"]) {
        continue;
      }
      const xMcp = operation["x-mcp"] ?? {};
      tools.push({
        name: xMcp.name ?? operation.operationId,
        summary: operation.summary ?? "",
        method,
        path,
        tag: operation.tags?.[0] ?? "Other",
        type:
          method === "get"
            ? "Read"
            : (xMcp.destructive ?? method === "delete")
              ? "Destructive"
              : "Write",
        scopes:
          (operation.security ?? []).find((requirement) =>
            Array.isArray(requirement.oauth2),
          )?.oauth2 ?? [],
      });
    }
  }
  return tools;
}

/**
 * Group the tools as the API reference navigation does: top-level tags in
 * the order the specification declares them, each with its child tags.
 */
function groupByTag(spec, tools) {
  const declared = spec.tags ?? [];
  const groups = [];
  const byName = new Map();
  const addGroup = (name, parent) => {
    const group = { name, parent, tools: [], children: [] };
    byName.set(name, group);
    if (parent) {
      byName.get(parent).children.push(group);
    } else {
      groups.push(group);
    }
    return group;
  };
  for (const tag of declared) {
    if (!tag.parent) {
      addGroup(tag.name, null);
    }
  }
  for (const tag of declared) {
    if (tag.parent) {
      if (!byName.has(tag.parent)) {
        addGroup(tag.parent, null);
      }
      addGroup(tag.name, tag.parent);
    }
  }
  for (const tool of tools) {
    (byName.get(tool.tag) ?? addGroup(tool.tag, null)).tools.push(tool);
  }
  const hasTools = (group) =>
    group.tools.length > 0 || group.children.some(hasTools);
  return groups.filter(hasTools).map((group) => ({
    ...group,
    children: group.children.filter(hasTools),
  }));
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** The tool's operation in the API reference, as GitBook anchors it. */
function operationUrl(tool, group) {
  const page = [group.parent, group.name].filter(Boolean).map(slugify);
  return `${API_REFERENCE_URL}/${page.join("/")}#${tool.method}-${slugify(tool.path.replace(/[{}]/g, ""))}`;
}

function renderTable(group) {
  const rows = group.tools.map((tool) => [
    `[\`${tool.name}\`](${operationUrl(tool, group)})`,
    tool.summary.replace(/\|/g, "\\|"),
    tool.type,
    tool.scopes.length > 0
      ? tool.scopes.map((scope) => `\`${scope}\``).join(", ")
      : "Personal access token only",
  ]);
  const header = ["Tool", "Description", "Type", "Scope"];
  const widths = header.map((cell, index) =>
    Math.max(cell.length, ...rows.map((row) => row[index].length)),
  );
  const line = (cells) =>
    `| ${cells.map((cell, index) => cell.padEnd(widths[index])).join(" | ")} |`;
  return [
    line(header),
    line(widths.map((width) => "-".repeat(width))),
    ...rows.map(line),
  ].join("\n");
}

function renderGroups(groups) {
  const sections = [];
  for (const group of groups) {
    sections.push(`## ${group.name}`);
    if (group.tools.length > 0) {
      sections.push(renderTable(group));
    }
    for (const child of group.children) {
      sections.push(`### ${child.name}`, renderTable(child));
    }
  }
  return sections.join("\n\n");
}

function renderPage(groups, count) {
  return `---
description: >-
  Every tool the Argos MCP server exposes to AI agents: its name, what it does,
  whether it reads or changes data, and the OAuth scope it needs.
---

# MCP server tools

The [Argos MCP server](mcp-server.md) exposes ${count} tools. Each tool is an operation of the [Argos REST API](https://argos-ci.com/docs/api-reference) that a personal access token or an OAuth token can call, named after the operation's \`operationId\`, with the same parameters and permissions. Operations only a project token can call, such as uploading a build, are not tools.

{% hint style="info" %}
This list is generated from the [OpenAPI specification](https://api.argos-ci.com/v2/openapi.yaml), which marks every operation exposed as a tool with \`x-gitbook-mcp: true\`. Select a tool to see its parameters and response in the API reference.
{% endhint %}

Each table lists:

- **Tool**: the name your agent calls.
- **Description**: what the tool does.
- **Type**: **Read** tools only read data. **Write** tools change it. **Destructive** tools delete something or do what can't be undone, such as sending invites. MCP clients receive this as the tool's \`readOnlyHint\` and \`destructiveHint\` annotations.
- **Scope**: the OAuth scope the tool needs. A scope only narrows what your role in the team allows, never widens it. A [personal access token](mcp-server.md#personal-access-token) isn't restricted by scope.

${renderGroups(groups)}
`;
}
