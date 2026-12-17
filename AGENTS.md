# AGENTS.md

This repository contains GitBook documentation, edited as markdown files synced with GitBook.

## Always use the documentation skills

Before creating or editing any documentation in this repo, read both skills in `.claude/skills/` (symlinks to `.agents/skills/`):

- **`write-gitbook`** — the GitBook authoring conventions you must follow:
  - GitBook content structure (pages, spaces, collections, `SUMMARY.md`, `.gitbook.yaml`)
  - Frontmatter fields and page configuration
  - GitBook-flavored markdown and custom block syntax (hints, tabs, steppers, cards, includes, etc.)
  - Reusable content, variables, and best practices
- **`documentation-writer`** — how to decide what to write: the Diátaxis quadrants (tutorial, how-to, reference, explanation), audience, and tone.

Use them whenever you write, update, or restructure markdown in this repository — under `docs/` (which contains `learn/`, `quickstart/`, `sdks-reference/`, and `agents/`), under `api-reference/`, or anywhere else.

## Generated pages

`docs/agents/mcp-tools.md` lists the tools of the Argos MCP server. `scripts/generate-mcp-tools.mjs` writes it from the Argos OpenAPI specification, where every operation exposed as a tool is marked `x-gitbook-mcp: true`. Don't edit the page by hand: change the script, then run `pnpm install` once and `pnpm mcp-tools`. Run it again when the API gains, loses or renames a tool, and `pnpm mcp-tools --check` to see whether the page is behind production. To list an API change before it ships, pass the path of a specification generated in argos-ci/argos (`pnpm --filter @argos/backend generate-openapi`).

## Screenshots

The screenshots of the Argos app in `docs/.gitbook/assets/` are taken by scripts in [argos-ci/argos](https://github.com/argos-ci/argos), from a local app filled with a made-up team. To retake or add one, use the `docs-screenshots` skill there (`.agents/skills/docs-screenshots/SKILL.md`): it writes the images straight into a checkout of this repository.

- Don't take a screenshot by hand when a script covers it, and never show a real person, customer or project.
- Keep the name of an image you replace: pages point to it, and the script finds it by that name.
- Read the text around a retaken image, its alternative text included: it may describe the old screen.

## Keep the table of contents in sync

Adding a page is not enough: register it in `docs/SUMMARY.md`, and link it from the relevant section `README.md` so it is reachable by navigation.
