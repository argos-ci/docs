---
description: >-
  Attach metadata to screenshots with a companion JSON file to add context on
  the Argos build page.
---

# Screenshot metadata

Enrich your screenshots in Argos with metadata by adding a companion JSON file. This metadata appears on the build page and helps contextualize how and why a screenshot was generated.

### How it works

For each screenshot file, create a metadata file with the same name and the `.argos.json` suffix:

```
myscreenshot.png
myscreenshot.png.argos.json
```

The `.argos.json` file must be valid JSON following the Argos metadata schema.

{% hint style="info" %}
If you use an official Argos SDK like `@argos-ci/playwright`, `@argos-ci/cypress`, `@argos-ci/puppeteer`, or `@argos-ci/storybook`, the SDK generates and uploads this metadata for you. If you don't use an SDK, generate the metadata yourself and upload it with [`@argos-ci/cli`](argos-command-line-interface-cli.md) or [`@argos-ci/core`](node.js-sdk.md).
{% endhint %}

### Schema autocomplete

To enable autocompletion, type checking, and schema validation in editors like VS Code, add a `$schema` field at the top of your `.argos.json` file:

```json
{
  "$schema": "https://api.argos-ci.com/v2/screenshot-metadata.json"
}
```

### Top-level fields

| Field               | Type                                                            | Description                                                                             |
| ------------------- | --------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `$schema`           | `string?`                                                       | Ignored. Can be set to get completions, validations, and documentation in some editors. |
| `url`               | `string?`                                                       | The URL of the page that was screenshotted.                                             |
| `previewUrl`        | `string?`                                                       | A URL to an accessible preview of the screenshot. Takes precedence over the URL of a [deployment hosted elsewhere](../learn/deployments/report-external-deployments.md). |
| `description`       | `string?`                                                       | Text shown to reviewers in the build sidebar. See [Description](#description).          |
| `viewport`          | [Viewport](screenshot-metadata.md#viewport)?                    | The viewport dimensions when the screenshot was taken.                                  |
| `colorScheme`       | `"light" \| "dark"`                                             | The color scheme when the screenshot was taken.                                         |
| `mediaType`         | `"screen" \| "print"`                                           | The media type when the screenshot was taken.                                           |
| `locale`            | `string?`                                                       | The language of the page, as a BCP 47 language tag (`en`, `fr-CH`).                     |
| `test`              | [Test](screenshot-metadata.md#test)?                            | Information about the test that generated the screenshot.                               |
| `browser`           | [Browser](screenshot-metadata.md#browser)?                      | The browser that generated the screenshot.                                              |
| `automationLibrary` | [Automation library](screenshot-metadata.md#automation-library) | The automation library that generated the screenshot. _(Required)_                      |
| `sdk`               | [SDK](screenshot-metadata.md#sdk)                               | The Argos SDK that generated the screenshot. _(Required)_                               |
| `story`             | [Story](screenshot-metadata.md#story)?                          | Storybook story metadata.                                                               |
| `capture`           | [Capture](screenshot-metadata.md#capture)?                      | Where the screenshot falls within its test.                                             |
| `tags`              | `string[]?`                                                     | Custom tags to categorize the screenshot.                                               |
| `transient`         | [Transient](screenshot-metadata.md#transient)?                  | Upload-time instructions, removed from the stored metadata.                             |

### Description

Text that tells reviewers what the screenshot shows or what to check. Argos shows it in the **Description** panel of the [build sidebar](../learn/review-workflow/review-a-build.md#read-the-screenshot-description).

```json
{
  "description": "The payment form after the card is declined.\nRelated to #482."
}
```

Line breaks are kept. Blank lines around the text and the indentation of each line are dropped. URLs and `#123` issue references become links.

The SDKs set it from the `description` option of their screenshot function.

### Viewport

```json
{
  "width": 1280,
  "height": 720
}
```

* `width` (number): Width of the viewport.
* `height` (number): Height of the viewport.

### Test

```json
{
  "id": "test-id",
  "title": "should render homepage correctly",
  "titlePath": ["E2E", "Homepage"],
  "retries": 1,
  "retry": 0,
  "repeat": 0,
  "location": { "file": "tests/homepage.spec.ts", "line": 42, "column": 3 },
  "tags": ["@slow", "@regression"],
  "annotations": [
    {
      "type": "slow",
      "description": "Known performance issue",
      "location": { "file": "tests/homepage.spec.ts", "line": 40, "column": 1 }
    }
  ]
}
```

* `id` (string?): The unique identifier of the test.
* `title` (string): The title of the test.
* `titlePath` (string\[]): The hierarchy of titles leading to the test.
* `retries` (number?): Number of retries for the test.
* `retry` (number?): The current retry count.
* `repeat` (number?): The repeat count for the test.
* `location` ([Location](screenshot-metadata.md#location)?): Where the test is located in the source code.
* `tags` (string\[]?): Tags associated with the test (e.g. Playwright's [test tags](https://playwright.dev/docs/test-annotations#tag-tests)).
* `annotations` ([Test annotation](screenshot-metadata.md#test-annotation)\[]?): Extra information about the test.

### Location

```json
{
  "file": "src/components/Button.tsx",
  "line": 10,
  "column": 5
}
```

* `file` (string): The source file.
* `line` (number): The line number.
* `column` (number): The column number.

### Test annotation

```json
{
  "type": "skip",
  "description": "Flaky test",
  "location": { "file": "tests/button.spec.ts", "line": 12, "column": 1 }
}
```

* `type` (string): Type of annotation.
* `description` (string?): Optional explanation.
* `location` ([Location](screenshot-metadata.md#location)?): Where the annotation is located in the source code.

### Browser

```json
{
  "name": "chromium",
  "version": "112.0.0"
}
```

* `name` (string): Browser name.
* `version` (string): Browser version.

### Automation library

```json
{
  "name": "playwright",
  "version": "1.45.0"
}
```

* `name` (string): The name of the automation library (e.g. `playwright`, `cypress`).
* `version` (string): The version of the automation library.

### SDK

```json
{
  "name": "@argos-ci/playwright",
  "version": "2.0.0"
}
```

* `name` (string): The name of the Argos SDK.
* `version` (string): The version of the Argos SDK.

### Story

Storybook story metadata, set by the [Argos Storybook SDK](storybook.md).

```json
{
  "id": "button--primary",
  "tags": ["autodocs"],
  "mode": "dark",
  "play": true
}
```

* `id` (string): Unique ID of the story.
* `tags` (string\[]?): Tags attached to the story.
* `mode` (string?): The [story mode](../learn/how-to-guides/visual-coverage/storybook-story-modes.md) used for the capture.
* `play` (boolean?): True if the story has a play function.

### Capture

Where the screenshot falls within its test, following capture order. Argos uses it to review the screenshots of a test in the order the test took them, see [Follow a journey step by step](../learn/review-workflow/review-a-build.md#follow-a-journey-step-by-step).

```json
{
  "index": 2
}
```

* `index` (number): The 0-based position of the screenshot within its test, following capture order. Variants of one screen taken by a single call, several viewports for example, share an index, and a retry starts over at `0`.

Recorded by `@argos-ci/playwright` 7.5.1, `@argos-ci/cypress` 7.2.1 and `@argos-ci/vitest` 0.6.1 and above.

### Transient

Upload-time instructions consumed by the Argos CLI and SDKs. Unlike the other fields, `transient` is not stored with the screenshot — the uploader reads it, applies it, and removes it from the metadata.

```json
{
  "transient": {
    "diff": "tolerant",
    "baseName": ["home-variant-b.png", "home.png"],
    "parentName": "folder/my-screenshot.png"
  }
}
```

* `diff` (string | object?): [Diff settings](../learn/platform-fundamentals/how-argos-detects-visual-differences.md#diff-settings) for this screenshot's comparison: a preset name such as `"tolerant"`, or custom detectors. Replaces `threshold`, which the CLI no longer reads.
* `baseName` (string | string\[]?): Name(s) used to find the comparison baseline, instead of the screenshot's own name. An array is tried in order and the first name found in the baseline wins, which lets a new screenshot fall back to an existing one. More on [fallback baselines](../learn/how-to-guides/visual-coverage/fallback-baselines.md).
* `parentName` (string?): Name of the parent snapshot — used to attach a file to another snapshot, for example an [ARIA snapshot](../learn/how-to-guides/visual-coverage/adding-aria-snapshots-manually.md) to its screenshot.

### Complete example

Here's a full example of `myscreenshot.png.argos.json`:

```json
{
  "url": "https://example.com/home",
  "description": "The homepage with the spring campaign banner.",
  "viewport": { "width": 1280, "height": 720 },
  "colorScheme": "light",
  "mediaType": "screen",
  "tags": ["homepage", "desktop"],
  "test": {
    "title": "renders homepage correctly",
    "titlePath": ["E2E", "Homepage"],
    "tags": ["@regression"],
    "location": { "file": "tests/homepage.spec.ts", "line": 42, "column": 3 }
  },
  "capture": { "index": 0 },
  "browser": { "name": "chromium", "version": "112.0.0" },
  "automationLibrary": { "name": "playwright", "version": "1.45.0" },
  "sdk": { "name": "@argos-ci/playwright", "version": "2.0.0" }
}
```

### Notes

* Fields marked as **required** must be included.
* Unknown fields are ignored.
* Each screenshot can have its own metadata file.
