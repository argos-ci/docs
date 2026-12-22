---
description: Install Argos, upload your first screenshots, and review your first build.
expanded: true
icon: bolt
---

# Visual testing quickstart

By the end of this guide, you will have Argos connected to your CI, your first build uploaded, and a pull request check ready to review.

## Install with an AI agent

Paste this prompt into your coding agent, such as Claude Code, Codex, or Grok Build, at the root of your repository. The agent finds your test framework, follows the matching guide, and tells you what is left to do.

{% code overflow="wrap" %}
```
Set up Argos visual testing in this repository.

1. Find the framework this project uses to test its UI: Playwright, Vitest browser mode, Storybook, Cypress, WebdriverIO, or Puppeteer. If you find several, ask me which one to set up. If you find none, use the "Any test framework" guide.
2. Read https://argos-ci.com/docs/quickstart.md, open the guide that matches, and follow it step by step. Every page of the Argos docs is available as Markdown by appending .md to its URL.
3. Install the Argos SDK with the package manager this project already uses.
4. Apply the configuration from the guide, then capture Argos screenshots in one or two existing tests that cover important pages. Add a test only if there is none to extend, and leave the rest of the test suite as it is.
5. Make the CI workflow that runs these tests pass the ARGOS_TOKEN environment variable from a CI secret. Create a workflow only if the project has none. Never write an API key in a file.
6. Run the tests locally to check that the screenshots are captured, and keep them out of Git if the guide says so.
7. Finish with a summary of the changes and the steps left for me: create a project at https://app.argos-ci.com/new, add its project API key as the ARGOS_TOKEN secret in my CI, and open a pull request.
```
{% endcode %}

The agent can't create the Argos project or store the API key for you. Once it is done, [create a project](https://app.argos-ci.com/new), add its [project API key](../learn/account-and-access/project-api-keys.md) to your CI secrets as `ARGOS_TOKEN`, and open a pull request to get your first build.

To let the agent review the builds that follow, see [Argos for AI agents](../agents/).

## Install manually

Pick the guide that matches your test setup. If your framework isn't listed, [any test framework](any-test-framework.md) shows how to upload screenshots with the Argos CLI.

<table data-view="cards" data-card-cover-appearance="icon"><thead><tr><th></th><th data-hidden data-card-cover data-type="image">Cover image</th><th data-hidden data-card-target data-type="content-ref"></th></tr></thead><tbody><tr><td>Playwright</td><td data-object-fit="contain"><a href="../.gitbook/assets/playwright.png">playwright.png</a></td><td><a href="playwright-quickstart.md">playwright-quickstart.md</a></td></tr><tr><td>Vitest</td><td data-object-fit="contain"><a href="../.gitbook/assets/vitest.png">vitest.png</a></td><td><a href="vitest-quickstart.md">vitest-quickstart.md</a></td></tr><tr><td>Storybook</td><td data-object-fit="contain"><a href="../.gitbook/assets/storybook.png">storybook.png</a></td><td><a href="storybook-quickstart/">storybook-quickstart</a></td></tr><tr><td>Cypress</td><td data-object-fit="contain"><a href="../.gitbook/assets/cypress.png">cypress.png</a></td><td><a href="cypress-quickstart.md">cypress-quickstart.md</a></td></tr><tr><td>WebdriverIO</td><td data-object-fit="contain"><a href="../.gitbook/assets/webdriverio.png">webdriverio.png</a></td><td><a href="webdriverio-quickstart.md">webdriverio-quickstart.md</a></td></tr><tr><td>Puppeteer</td><td data-object-fit="contain"><a href="../.gitbook/assets/puppeteer.png">puppeteer.png</a></td><td><a href="puppeteer-quickstart.md">puppeteer-quickstart.md</a></td></tr><tr><td>Any test framework</td><td data-object-fit="contain"><a href="../.gitbook/assets/dots.png">dots.png</a></td><td><a href="any-test-framework.md">any-test-framework.md</a></td></tr></tbody></table>
