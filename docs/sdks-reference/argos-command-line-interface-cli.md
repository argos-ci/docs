---
description: >-
  Use the Argos CLI to upload screenshots, deploy static builds, inspect
  builds and flaky tests, and submit reviews from scripts, local workflows, or
  AI agents.
---

# Argos CLI reference (@argos-ci/cli)

The Argos command-line interface (CLI) uploads screenshots, deploys static builds, and lets you inspect and review builds from a terminal, a CI pipeline, or an AI agent. It is distributed as the [`@argos-ci/cli`](https://www.npmjs.com/package/@argos-ci/cli) npm package; the source code is available on [GitHub](https://github.com/argos-ci/argos-javascript/tree/main/packages/cli).

The examples on this page call the `argos` binary directly. Depending on your package manager, run it with `npm exec -- argos`, `yarn run argos`, `pnpm exec -- argos`, or `bun x argos`.

### Installation

The CLI requires **Node.js 22 or later**. Install it as a dev dependency:

{% tabs %}
{% tab title="npm" %}
```
npm i --save-dev @argos-ci/cli
```
{% endtab %}

{% tab title="yarn" %}
```
yarn add --dev @argos-ci/cli
```
{% endtab %}

{% tab title="pnpm" %}
```
pnpm add --save-dev @argos-ci/cli
```
{% endtab %}

{% tab title="bun" %}
```
bun add --dev @argos-ci/cli
```
{% endtab %}
{% endtabs %}

### Authentication

Authentication depends on where the CLI runs:

* **In CI**, set the `ARGOS_TOKEN` environment variable to a [project API key](../learn/account-and-access/project-api-keys.md), usually as a CI secret. Create it in your project's **Settings → Authentication**, and copy it right away: Argos only shows it once. An API key linked to several projects also needs `ARGOS_PROJECT` set to `owner/project`. On GitHub Actions, you can also use [OIDC or tokenless authentication](../learn/integrations/github-actions-authentication.md) to avoid managing a secret.
* **Locally**, sign in once with the browser-based login flow:

```bash
argos login
```

`argos login` authorizes the CLI and stores an OAuth token on your machine. This token is used by commands that act as a user, such as submitting a review.

Commands resolve authentication in this order:

1. The `--token <token>` argument.
2. The `ARGOS_TOKEN` environment variable.
3. The token stored by `argos login`.

{% hint style="warning" %}
Do not use `argos login` in CI. CI uploads should use `ARGOS_TOKEN` or [GitHub OIDC authentication](../learn/integrations/github-actions-authentication.md).
{% endhint %}

#### Project API keys and personal API keys

Uploads and read-only commands (`build list`, `build get`, `build summary`, `build snapshots`, `build download`, `explanation list`, `test list`, `test get`, `test changes`, `change list`, `project get`, `project deployments`, `project domain get`, `media list`, `media get`, `media versions`, `test-insights`, `test-run list`, `test-case list`, `test-case variants`, `test-case get`, `test-case runs`) work with a **project API key** that has the matching [permissions](../learn/account-and-access/project-api-keys.md#permissions): **Upload builds** for uploads (and **Upload deployments** for `deploy`), **Read projects** for read-only commands, and the media permissions for `media` commands. The default, **Standard**, includes them all. Anything attributed to a user requires a **personal API key**, because the action is checked against that user's permissions: submitting or dismissing a review, requesting reviewers, posting comments (on builds, tests, and media alike), explaining changes, ignoring a change, resolving a test, configuring a project, and administering a team.

Two read-only commands are the exception: `project contributor list` and `review reviewer list` return users, so they need a personal API key to resolve them against. A project API key carries no identity.

`baseline download` is the opposite exception: it only accepts a project API key, and reads that API key's project. It looks the baseline up the way an upload does, so the API key needs both **Read projects** and **Upload builds**: use **Standard**, or pick both under **Advanced**.

[`diff`](#comparing-screenshots-locally) and [`docs search`](#searching-the-documentation) need no API key.

Tell the two apart by their prefix: a project API key starts with `argos_`, a personal API key with `arp_`. Both are 40 characters long. See [Authentication](https://argos-ci.com/docs/api-reference/authentication) in the API reference for every kind of API key and token, and the endpoints each one reaches.

To create a personal API key manually, go to your personal account settings, open **API keys**, then select **Create API key**.

![Personal API keys settings page](<../.gitbook/assets/personal settings tokens d3d1a5de5368576c1caf5660d0041e07.png>)

_The personal API keys settings page_

## Commands

Run `argos <command> --help` for a command's exact arguments, flags, and defaults — the CLI is the source of truth for those. This page covers what each command is for, and the things `--help` can't tell you.

| Command                                    | What it does                                                        |
| ------------------------------------------ | ------------------------------------------------------------------- |
| `upload <directory>`                       | Upload snapshots from a directory and create a build.               |
| `finalize`                                 | Close a parallel build once every shard has uploaded.               |
| `skip`                                     | Create a skipped build so a required check still reports success.   |
| `deploy [directory]`                       | Deploy a static build, or link a deployment hosted elsewhere.       |
| `build list`                               | List a project's builds, most recent first.                         |
| `build get <buildReference>`               | Fetch a build's status, branch, commit, stats, and URL.             |
| `build summary <buildReference>`           | Summarize what changed in a build, similar changes together.        |
| `build snapshots <buildReference>`         | Fetch a build's snapshot diffs, with flakiness data on each.        |
| `build download <buildReference>`          | Download the screenshots a build captured.                          |
| `build subscribe \| unsubscribe`           | Follow or stop following a build's notifications.                   |
| `baseline download`                        | Download the screenshots of a project's latest baseline.            |
| `diff <baseline> <screenshots>`            | Compare screenshots on your machine, without uploading them.        |
| `test list`                                | List a project's snapshot tests, flakiest first.                      |
| `test get <testId>`                        | Fetch a snapshot test with its flakiness metrics.                     |
| `test changes <testId>`                    | List a snapshot test's distinct changes, most frequent first.         |
| `test resolve \| unresolve <testId>`       | Mark a fixed flaky snapshot test as resolved, or stop watching it.    |
| `test subscribe \| unsubscribe <testId>`   | Follow or stop following a snapshot test's notifications.             |
| `change list`                              | List the changes currently ignored in a project.                    |
| `change ignore \| unignore <changeId>`     | Silence a flaky change, or bring it back under review.              |
| `test-insights`                            | Fetch how long each Playwright and Vitest suite takes in CI, and the time balancing saves. |
| `test-run list`                            | List a project's CI test runs, newest first.                        |
| `test-case list \| variants`               | Rank the slowest, flaky and failing tests, and list their variants. |
| `test-case get \| runs <testCaseId>`       | Fetch a test's last 90 days, and its runs.                          |
| `review create \| list \| dismiss`         | Submit, list, and dismiss reviews on a build.                       |
| `review reviewer list \| add \| remove`    | List, request, and cancel review requests on a build.               |
| `comment <subcommand>`                     | List, post, and act on the comments on a build.                     |
| `explanation list`                         | List why the snapshots of a build changed.                          |
| `explanation create \| update \| delete`   | Explain why snapshots changed, next to their diffs.                 |
| `test comment <subcommand>`                | The same, on the comments on a snapshot test.                         |
| `project get \| update`                    | Read a project's settings, and change them one flag at a time.      |
| `project transfer`                         | Move a project to another account.                                  |
| `project contributor list \| set \| remove` | Manage who can reach a project outside the team's own roles.        |
| `project deployments`                      | List a project's deployments, most recent first.                    |
| `project domain get \| set`                | Read or set the domain production deployments are served on.        |
| `project token list \| create \| revoke`    | Manage the API keys CI authenticates with on a project.             |
| `automation <subcommand>`                  | Create, test, pause and follow a project's automation rules.        |
| `account get \| update`                    | Read plan and usage, and set the role users get when they join.     |
| `account member <subcommand>`              | List a team's members, change their role, remove them.              |
| `account invite <subcommand>`              | Invite people, cancel invites, rotate the invite link.              |
| `account domain <subcommand>`              | Manage the email domains a team is open to.                         |
| `account project-token <subcommand>`       | Manage every project API key of an account, multi-project ones too. |
| `account audit-log`                        | List who did what in a team, most recent first.                     |
| `webhook list \| get \| create \| delete`  | Manage the webhooks an account's events are sent to.                |
| `webhook delivery list \| get \| resend`   | Inspect a webhook's deliveries and resend one.                      |
| `media upload <files...>`                  | Upload standalone images or videos and print their share URLs.       |
| `media list`                               | List a project's uploaded media, most recent first.                 |
| `media get \| update \| delete <mediaId>`   | Fetch, edit, or delete one uploaded media.                          |
| `media versions <mediaId>`                 | List a media's uploaded versions, newest first.                     |
| `media comment <subcommand>`               | List, post, edit, resolve and react to comments on a media.         |
| `login`, `logout`, `whoami`                | Manage the CLI's user session.                                      |
| `create-project <name>`                    | Create a project in an account you administer.                      |
| `analytics`                                | Fetch build and screenshot metrics for an account.                  |
| `docs search <query>`                      | Search this documentation from the terminal.                        |
| `help [command]`                           | Display the available commands and options.                         |

### Uploading from CI

`upload` is the command that creates a build. Point it at the directory holding your snapshots:

```bash
argos upload ./screenshots
```

By default it uploads `**/*.{png,jpg,jpeg}`; narrow or widen that with `--files` and `--ignore` (see [Choose the files to upload](#choose-the-files-to-upload)). Several flags map onto concepts documented elsewhere:

- `--mode` switches between [build modes](../learn/platform-fundamentals/build-modes.md) (`ci` by default, or `monitoring`).
- `--parallel`, `--parallel-total`, `--parallel-index` and `--parallel-nonce` drive [parallel testing](../learn/how-to-guides/ci-pipelines/parallel-testing-sharding.md).
- `--subset` marks a [subset build](../learn/how-to-guides/ci-pipelines/subset-builds.md).
- `--build-name` runs [multiple builds on a single commit](../learn/how-to-guides/ci-pipelines/monorepos-setup.md).
- `--reference-branch` and `--reference-commit` pin the [baseline](../learn/platform-fundamentals/baseline-build.md) instead of letting Argos resolve it, in CI mode only.
- `--diff` (or `ARGOS_DIFF`) sets the [diff settings](../learn/platform-fundamentals/how-argos-detects-visual-differences.md#diff-settings) of every screenshot that doesn't set its own, as a preset name such as `--diff sensitive` or custom detectors as JSON, such as `ARGOS_DIFF='{"detectors":[{"colorThreshold":0.1,"minDiffArea":"10px"}]}'`. An invalid value fails before the upload starts. It wins over the project's **Diff sensitivity** setting, and replaces `--threshold` and `ARGOS_THRESHOLD`.

Most of these also read an `ARGOS_*` environment variable, which is usually how you set them in CI.

For example, this GitHub Actions step uploads the PNG screenshots your tests already saved in `./screenshots` as the `e2e` build. It takes the baseline from `main`, compares with the `sensitive` diff preset, and leaves out diff images and temporary files:

{% code title=".github/workflows/argos.yml" %}
```yaml
- name: Upload screenshots to Argos
  run: >-
    npm exec -- argos upload ./screenshots
    --build-name e2e
    --reference-branch main
    --diff sensitive
    --ignore "**/*-diff.png" "**/tmp/**"
  env:
    ARGOS_TOKEN: ${{ secrets.ARGOS_TOKEN }}
```
{% endcode %}

See [Visual testing with any test framework](../quickstart/any-test-framework.md) for the complete workflow.

**`finalize`** closes a [parallel build](../learn/how-to-guides/ci-pipelines/parallel-testing-sharding.md) running in finalize mode (`ARGOS_PARALLEL_TOTAL=-1`). Run it once every upload has completed — Argos then aggregates the shards and starts the comparison:

```bash
argos finalize
```

A build that isn't parallel doesn't need it: `upload` closes the build itself.

The shards are matched by their nonce, read from `--parallel-nonce` or `ARGOS_PARALLEL_NONCE`. In most CI environments the nonce is detected automatically, so no flag is needed as long as `finalize` runs in the same pipeline as the uploads.

`finalize` closes every finalize-mode build in the project that shares the nonce, whatever its build name. When several build names upload in the same pipeline, one `finalize` step closes them all.

When every upload step is conditional — skipped by a task cache such as Turborepo or Nx, or by change detection — a run may produce no shard at all. Use `--skip-if-empty` to create a [skipped build](../learn/how-to-guides/ci-pipelines/skipping-a-build.md) in that case, so a required Argos status check still reports success:

```bash
argos finalize --skip-if-empty --build-name unit
```

Here `--build-name` only names the skipped build. It doesn't limit which builds `finalize` closes.

**`skip`** creates that same [skipped build](../learn/how-to-guides/ci-pipelines/skipping-a-build.md) directly: no screenshots, no comparison, an immediately successful status. It keeps a required Argos check green on commits where you intentionally don't run visual tests. Use `--build-name` to match the check you want to satisfy.

#### Choose the files to upload

`-f, --files` and `-i, --ignore` each take one or more [fast-glob](https://github.com/mrmlnc/fast-glob#pattern-syntax) patterns. `--files` selects the files to upload, `**/*.{png,jpg,jpeg}` by default, and `--ignore` leaves some of them out. Quote each pattern so that your shell passes it to the CLI instead of expanding it.

Both flags read every argument that follows them, up to the next flag, so put the directory first:

```bash
argos upload ./screenshots --ignore "**/*-diff.png" "**/tmp/**"
```

Written as `argos upload --ignore "**/*-diff.png" ./screenshots`, the command reads `./screenshots` as a second pattern, and fails with "missing required argument 'directory'".

Patterns match paths relative to the upload directory. To leave out `./screenshots/drafts/home.png`, ignore `drafts/**` or `**/drafts/**`, not `./screenshots/drafts/**`.

You don't need to match the files Argos attaches to a screenshot. When an uploaded image has a [metadata file](screenshot-metadata.md) (`<image>.argos.json`) or a Playwright trace (`<image>.pw-trace.zip`) next to it, the CLI attaches them whatever `--files` and `--ignore` say.

#### Compare non-image files

Use `-f` or `--files` to upload text-based artifacts such as JSON, YAML, XML, HTML, Markdown, CSS, or JavaScript files. See [Compare non-image files](../learn/how-to-guides/visual-coverage/compare-non-image-files.md) for examples and the full list of supported content types.

#### Snapshot size limit

Each snapshot uploaded to Argos is limited to **50 MB**. This applies to every artifact type — a screenshot, a [non-image snapshot](#compare-non-image-files), or a [Playwright trace](playwright.md). Files larger than 50 MB are skipped and won't appear in your build.

There is no limit on the width or the height of a screenshot. Above about 130 million pixels, such as 1280 pixels wide by 100,000 tall, Argos reports the screenshot as changed without showing what changed.

A build is also limited to **5,000 screenshots**. Beyond that, the upload is rejected with an error — use [parallel mode](../learn/how-to-guides/ci-pipelines/parallel-testing-sharding.md) to split a larger test suite across several uploads.

#### Retries and failed uploads

The CLI retries both its requests to the Argos API and the files it uploads, when the network or the server fails:

- **API requests** time out after 30 seconds. A request that times out, fails on the network, or gets a `5xx` response is retried up to 3 times, with a growing delay. A `429 Too Many Requests` response is retried separately, up to 5 times, after the `Retry-After` delay it carries, capped at one minute. See [Rate limits](https://argos-ci.com/docs/api-reference/rate-limits).
- **Files**, such as screenshots, Playwright traces, and the files of a [deployment](#deploying-a-static-build), go straight to storage, 10 at a time. Each attempt has 30 seconds. A file is retried on its own, up to 3 times, after about 1 to 2 seconds, then 2 to 4, then 4 to 8, when its attempt times out, fails on the network (`TypeError: fetch failed`), or gets a `5xx` response from storage, such as `503 SlowDown`, or the `400 RequestTimeout` that storage sends when a file stops arriving. The delays are random within those ranges, so files that fail together don't all retry at the same moment.

{% hint style="info" %}
The CLI and the SDKs upload with `@argos-ci/core`, which retries files since version 7.0.1. With an earlier version, a single failed file fails the upload.
{% endhint %}

A file isn't retried when another attempt can't succeed: storage rejects it with another `4xx` response, such as `403 AccessDenied: Request has expired`, or the CLI can't read it from disk. Once a file fails for good, after its last retry or at once, the CLI stops the uploads still in progress and fails with that file's error.

`TypeError: fetch failed` is a network error: the connection between the runner and Argos, or its storage, broke. When it ends the upload, the network failed on every attempt. Rerun the job. Argos doesn't ask again for files that an earlier build already stored, so a rerun usually uploads only the screenshots that changed. If the error comes back on every run, it isn't transient: check the runner's proxy, firewall, and DNS settings.

Run the upload with `DEBUG=@argos-ci/core` to see each retry: the log names the file, the error and its cause, such as `ECONNRESET`, and the delay before the next attempt. `DEBUG=@argos-ci/*` also logs the retried API requests.

A large build uploads its files 10 at a time whatever its size, and the retries cover a network error that hits one of them. They don't help a single file that needs more than 30 seconds to upload from the runner, such as a large Playwright trace on a slow connection: it times out on every attempt. A large suite is also more robust in [parallel mode](../learn/how-to-guides/ci-pipelines/parallel-testing-sharding.md): each job uploads its own shard, so a failed upload fails a single job. Its FAQ explains what happens when you rerun one.

To keep the pipeline green when Argos can't be reached, add `--ignore-upload-failures`, or set `ARGOS_IGNORE_UPLOAD_FAILURES=true`: `upload` logs the error and exits with `0`. The commit then has no complete build, so a required Argos check doesn't pass until an upload succeeds.

#### Specify the project

Use `--project <slug>`, or `ARGOS_PROJECT`, to set the Argos project slug (`account/project-name`). It picks the project when you authenticate with a [project API key linked to several projects](../learn/account-and-access/project-api-keys.md#use-an-api-key-linked-to-several-projects), and disambiguates [tokenless authentication](../learn/integrations/github-actions-authentication.md#tokenless-authentication) when multiple Argos projects are linked to the same repository. `finalize`, `skip`, `deploy` and `baseline download` take it too:

```bash
argos upload ./screenshots --project my-account/my-project
```

#### Override Git detection

`argos upload` detects the commit, branch, and pull request from your CI environment — or from the local Git repository when running outside CI. See [CI providers detected automatically](../learn/how-to-guides/ci-pipelines/run-argos-in-ci.md#ci-providers-detected-automatically) for the providers it recognizes and the variables it reads on each. To override detection, set these environment variables (there are no flag equivalents):

| Environment variable   | Description                                                                                          |
| ---------------------- | ---------------------------------------------------------------------------------------------------- |
| `ARGOS_COMMIT`         | Full commit SHA of the build: 40 characters, or 64 in a SHA-256 repository. Short SHAs are rejected. |
| `ARGOS_BRANCH`         | Branch of the build.                                                                                 |
| `ARGOS_PR_NUMBER`      | Number of the pull request associated with the build.                                                |
| `ARGOS_PR_HEAD_COMMIT` | Head commit of the pull request.                                                                     |
| `ARGOS_PR_BASE_BRANCH` | Base branch of the pull request.                                                                     |

In a non-Git environment, `ARGOS_COMMIT` and `ARGOS_BRANCH` are required — without them the upload fails with "Argos requires a branch and a commit to be set".

{% hint style="warning" %}
A local upload, from the CLI or an SDK, is attributed to the commit at `HEAD` and the current branch, whatever you haven't committed yet. It posts commit statuses like a CI build, and on an [auto-approved branch](../learn/platform-fundamentals/baseline-build.md#auto-approved-branches) it can become the baseline. To try uploads without touching your checks or baselines, upload to a separate Argos project that isn't linked to a repository.
{% endhint %}

To find the [baseline](../learn/platform-fundamentals/baseline-build.md), Argos resolves ancestor commits. When your project is connected to GitLab, or to GitHub with [full access](../learn/integrations/github-integration.md#choose-your-access-level), this happens server-side. Otherwise the CLI fetches history from the `origin` remote. In a repository without `origin` (for example a local mirror), it falls back to the local history, so make sure enough history is available locally, or pin the baseline explicitly with `--reference-commit` and `--reference-branch`. Parent commits are always computed automatically and cannot be set manually.

To see what the CLI detected, run it with debug output:

```bash
DEBUG=@argos-ci/core argos upload ./screenshots
```

### Deploying a static build

`deploy` publishes a static site — a Storybook, a docs build, anything — to Argos. See [Deployments](../learn/deployments/README.md) for the overview:

```bash
argos deploy ./storybook-static
```

By default this creates a **preview** deployment. Add `--prod` to force a **production** one regardless of the branch. If the branch matches the project's production branch pattern, it is created as production even without the flag — see [Environments](../learn/deployments/environments.md) for the full rules.

To [link a deployment hosted elsewhere](../learn/deployments/report-external-deployments.md), such as a Vercel or Netlify preview, pass its URL instead of a directory:

```bash
argos deploy --url https://my-app-git-feature.vercel.app
```

`deploy` uses the same [authentication](#authentication) as `upload`. To deploy from a Node.js script, use [`deploy()`](node.js-sdk.md#deploying-a-static-build) from `@argos-ci/core`.

### Inspecting builds and tests

These commands read data, so a project API key is enough.

`build list` lists a project's builds, most recent first. It is where to start when you don't have a build number yet:

```bash
argos build list --branch main --limit 10
```

`--branch` and `--commit` keep the builds of one branch or one commit. `--commit` takes a full SHA (40 characters, or 64 in a SHA-256 repository); to match a shorter one, use `--search`, which matches the build name, part of the branch, or the start of the commit. A project API key linked to a single project reads that project; with a [personal API key](#project-api-keys-and-personal-api-keys), pass `--project owner/project` or set `ARGOS_PROJECT`.

A `<buildReference>` is a build number or a full Argos build URL; with a number, add `--project team/project`, since a URL already carries it.

```bash
argos build summary https://app.argos-ci.com/team/project/builds/72652
```

`build summary` is the place to start: in one request, it says what changed in the build and where to look. It lists the changes that look alike together, with the images of one of them, and for each diff where it changed, its text diff and its flakiness. It also names an earlier build of the branch with exactly the same changes, with its reviews, and what differs in how the screenshots were captured, such as a new browser version. It returns 20 groups of changes: pass `--limit` for more.

`build get` and `build snapshots` go into the details:

```bash
argos build get https://app.argos-ci.com/team/project/builds/72652
argos build snapshots https://app.argos-ci.com/team/project/builds/72652 --needs-review --json
```

`build get` returns the build's status, branch, commit, stats, and URL. `build snapshots` returns its diffs — each with a status, score, diff mask URL, baseline file, current file, and the metadata your SDK provided. Add `--needs-review` to get only the diffs awaiting a decision. See [JSON output and exit codes](#json-output-and-exit-codes) for the schemas of their `--json` output.

A **snapshot test** is a snapshot that Argos follows across builds by its name, listed in the app under [**Snapshots**](../learn/reliability-and-flakiness/tests-dashboard.md). When a diff belongs to one, it also carries its [flakiness metrics](../learn/reliability-and-flakiness/flaky-test-detection.md) under `test.metrics`, and — when the diff is a change — its ignore state and occurrence count under `change`. `--metrics-period` sets the window those are computed over (`24h`, `3d`, `7d`, `30d`, `90d`; defaults to `7d`).

To start from the project rather than from a build, `test list` returns the snapshot tests currently running in it, flakiest first — the first page is your flakiness backlog:

```bash
argos test list --project team/project --limit 20 --json
argos test list --project team/project --build-name unit --search carousel
```

A snapshot test is listed when it appeared in the latest [auto-approved build](../learn/platform-fundamentals/baseline-build.md#auto-approved-builds) of its build name, so snapshot tests that were deleted, renamed, or skipped drop out on their own. Each one carries its `resolutionStatus`, and `--resolution unresolved|resolved|regressed` keeps the tests in one state: `--resolution regressed` lists the fixes that didn't hold.

A high occurrence count or flakiness score is a strong flakiness signal. Take the diff's `test.id` and look at the whole snapshot test — the CLI equivalent of the [snapshot page](../learn/reliability-and-flakiness/test-page.md):

```bash
argos test get <testId> --json
argos test changes <testId> --json
```

`test get` returns the snapshot test's name, build name, and `ongoing` or `removed` status; its `metrics` for the period; a `series` of the same counts bucketed over time, which distinguishes a snapshot test that has always been flaky from one that started recently; `firstSeenChange` / `lastSeenChange`; and its `resolution` (see [Resolving a flaky test](#resolving-a-flaky-test)).

`test changes` lists its distinct changes, the ones that came back most often first. Each carries its `id`, whether it is `ignored`, its `occurrences`, when it was `firstSeen` and `lastSeen`, and the `diff` of its latest occurrence with the mask, baseline, and captured screenshot URLs. `--ignored true|false` narrows the list to ignored or still-reviewable changes.

A `<testId>` carries the project name but not the account, so pass `--project owner/project` (or `ARGOS_PROJECT`). You don't need it with a project API key linked to a single project, which already identifies the project.

### Silencing a flaky change

`change ignore` stops a flaky change from requiring review, auto-approving it on future builds. `change unignore` reverses that. Both are the CLI equivalent of the **Ignore** button in a build review (see [Ignore changes](../learn/reliability-and-flakiness/flaky-test-detection.md#ignore-changes)), and both need a [personal API key](#project-api-keys-and-personal-api-keys) with review permission.

The `<changeId>` comes from a diff's `change.id` in `argos build snapshots --json`, or from `argos test changes --json`. Like a test id it doesn't carry the account, so pass the project:

```bash
argos change ignore <changeId> --project team/project
argos change unignore <changeId> --project team/project
```

The ignore feature must be enabled for the project (**Project Settings → Flaky detection**, on by default). Argos can also [ignore recurring flaky changes automatically](../learn/reliability-and-flakiness/flaky-test-detection.md#automatically-ignore-recurring-flaky-changes).

`change list` audits what has been silenced so far, most recently ignored first, with the snapshot test each change belongs to. Pass any of those ids back to `change unignore` to bring it under review again:

```bash
argos change list --project team/project --json
```

To let an agent do the investigation instead, see [Fix flaky tests with AI agents](../learn/reliability-and-flakiness/fix-flaky-tests-with-ai-agents.md).

### Resolving a flaky test

Once a flaky snapshot test is fixed, `test resolve` marks it as resolved: Argos marks it as regressed, and notifies the users following it, when a later auto-approved build containing the fix shows it flaking again. `test unresolve` stops watching it. Both are the CLI equivalent of the **Resolve** button on the [snapshot page](../learn/reliability-and-flakiness/test-page.md), and both need a [personal API key](#project-api-keys-and-personal-api-keys) with review permission. See [Resolve flaky tests](../learn/reliability-and-flakiness/resolve-flaky-tests.md) for how Argos detects a regression.

```bash
argos test resolve <testId> --commit <sha> --project team/project
argos test unresolve <testId> --project team/project
```

`--commit` takes the full SHA of the commit carrying the fix, usually the merge commit of the pull request that fixed the snapshot test: only builds containing it can regress it, so builds still running without the fix don't raise a false alarm. Without it, any auto-approved build from now on can. Resolving again replaces the previous resolution and clears a regression. Resolving a snapshot test follows it.

Both commands print the snapshot test's resolution: its `status` (`unresolved`, `resolved` or `regressed`), `resolvedAt` and `resolvedBy`, the `commit`, the `pullRequest` that resolved it, and `regressedAt` and `regressedBuild` once it regressed.

A merged pull request whose description says `Fixes <testId>` resolves the snapshot test without the CLI. See [Resolve a snapshot from a pull request](../learn/reliability-and-flakiness/resolve-flaky-tests.md#resolve-a-snapshot-from-a-pull-request).

### Reading Test insights

These commands read what the [Test insights](../learn/test-balancing/test-insights.md) page shows: how long your Playwright and Vitest suites take in CI, the time [balancing](../learn/test-balancing/balance-shards.md) saves, and the slowest, flaky and failing tests. They need `@argos-ci/cli` 7.4.0 or later.

They read data, so a project API key with **Read projects** is enough. With a personal API key or an `argos login` session, pass `--project owner/project` or set `ARGOS_PROJECT`. `argos test` reads snapshot tests, so the tests your CI runs are **test cases** here.

Start with `test-insights`. For each suite, it gives the runs of the last 30 days, the median run duration, the time balancing saves per run and this month, and what it would save a suite that doesn't balance:

```bash
argos test-insights --project team/project
argos test-insights --suite playwright --time-zone Europe/Paris --json
```

`--suite` takes the name the [test reports](../learn/test-balancing/test-reports.md#name-your-suites) give a suite, such as `playwright` or `vitest`. The CLI starts the month in UTC and the page in your time zone: pass `--time-zone` to get the page's time saved this month.

`test-run list` lists the runs, newest first, with their duration, shards, balancing and the time it saved. Argos keeps runs for 90 days:

```bash
argos test-run list --suite playwright --branch main --limit 20
```

`test-case list` returns one ranking of the last 30 days, the first 50 tests: `slowest-files`, `slowest-tests`, `flaky` or `failing`. `--variant` keeps one Playwright or Vitest project, such as a browser, as `test-case variants` lists them:

```bash
argos test-case list --ranking flaky --suite playwright
argos test-case variants --suite playwright
argos test-case list --ranking slowest-tests --variant chromium
```

Each test case carries an `id`. `test-case get` returns the test's runs, mean duration, flaky rate and failure rate over the last 90 days, then day by day. `test-case runs` lists its runs with their branch, commit and CI run, and `--result` keeps the `passed`, `failed`, `flaky` or `skipped` ones:

```bash
argos test-case runs <testCaseId> --result flaky --json
argos test-case get <testCaseId> --json
```

That is how an agent fixes a flaky test: find it in the `flaky` ranking, read the runs that flaked, fix it, then check with `test-case get` that the flaky runs stopped. Text output writes durations as the app does (`1m 32s`), and `--json` keeps them in milliseconds.

### Downloading screenshots and baselines

`build download` saves the screenshots a build captured to a directory, and `baseline download` saves the screenshots of a project's latest baseline:

```bash
argos build download 1234 -o ./screenshots
ARGOS_TOKEN=<project-api-key> argos baseline download -o ./baseline
```

**`build download`** takes a `<buildReference>` and the same authentication as [the inspection commands](#inspecting-builds-and-tests). It writes to `./argos-build-<number>` unless you pass `-o, --output`, and fails while the build is still processing. Removed snapshots have no screenshot in the build, so they are not downloaded.

**`baseline download`** picks the newest build on the project's [default baseline branch](../learn/platform-fundamentals/baseline-build.md#the-baseline-branch) that is [eligible as a baseline](../learn/platform-fundamentals/baseline-build.md#check-whether-a-build-can-be-a-baseline): complete, with passing tests, not a subset, approved, and not rejected. It writes its screenshots to `./argos-baseline` unless you pass `-o, --output`. Three flags choose the baseline:

- `--branch` looks on another branch.
- `--build-name` has the same meaning as in `argos upload` and defaults to `default`. A project that uploads several builds, such as `storybook` and `e2e`, exports one build name at a time.
- `--mode` is the [build mode](../learn/platform-fundamentals/build-modes.md), `ci` (the default) or `monitoring`.

Failure screenshots are left out, because Argos never compares them. Only the latest 1,000 builds with that name on the branch are searched; when none of them is eligible, the command fails with "No baseline found".

`baseline download` only accepts a project API key, from `--token` or `ARGOS_TOKEN`, and downloads that API key's project. With an API key linked to several projects, name the project with `--project owner/project` or `ARGOS_PROJECT`. It rejects personal API keys, and the token `argos login` stores.

Both commands write to a directory that is empty or doesn't exist yet. If it holds anything, they fail without writing a file. Files are laid out by snapshot name, so `chromium/home.png` keeps its folder, and screenshots uploaded from a directory with `argos upload` come back under the same paths, ready to upload again under the same names:

- A name that ends with an image extension keeps it. `argos upload` stores a JPEG as PNG under its `.jpg` name, so that file comes back as `.jpg` with PNG content.
- A name without one, such as a Storybook story name, gets the extension of its content type.
- Names that would land on the same file get a suffix such as ` (2)`.

With `--json`, both commands print `{ "build", "directory", "files" }`. `build` is the build the screenshots come from, as `build get --json` returns it, and each entry of `files` has the snapshot `name`, its `url` and `contentType`, its diff `status`, and the absolute `path` it was saved to:

```bash
ARGOS_TOKEN=<project-api-key> argos baseline download --build-name storybook --json
```

### Comparing screenshots locally

`diff` compares screenshots with a baseline on your machine, with the engine and the [diff settings](../learn/platform-fundamentals/how-argos-detects-visual-differences.md#diff-settings) Argos uses. It uploads nothing and needs no API key. Use it to see what changed before you upload, or to [try other diff settings](../learn/platform-fundamentals/how-argos-detects-visual-differences.md#try-diff-settings-before-you-set-them). It needs `@argos-ci/cli` 7.5.0 or later.

Pass the baseline first, then the screenshots, as two directories or two images:

```bash
argos diff ./argos-baseline ./screenshots
argos diff before.png after.png
```

It lists the screenshots that changed, with the share of the image that changed and the [detectors](../learn/platform-fundamentals/how-argos-detects-visual-differences.md#detectors) that fired, then the added and removed ones:

```
Compared 3 screenshots with "standard"
Changed (1):
  nested/small.png (0.04% changed; detector 1)
Added (1):
  new.png
Removed (1):
  old.png
Unchanged: 2
```

**Pairing** follows the rules of a build. Files are paired by their path inside each directory, so pass the directory you give `argos upload`. When an SDK took the screenshots, its [fallback baselines](../learn/how-to-guides/visual-coverage/fallback-baselines.md) apply. Failure screenshots are not compared. `--files` and `--ignore` select the images in both directories, [as in `upload`](#choose-the-files-to-upload).

**`--diff`**, or `ARGOS_DIFF`, sets the diff settings: a preset name or custom detectors as JSON, `standard` by default. The command doesn't read your project's **Diff sensitivity** setting, so pass it here if you changed it. A screenshot whose SDK set `diff` keeps its own settings.

**`-o, --output`** writes a mask of the changed pixels for each changed screenshot, to a directory that is empty or doesn't exist yet.

**`--json`** prints `{ "baseline", "screenshots", "diff", "output", "results" }`. Each entry of `results` has:

- `name`, and the paths of its `baseline` and `screenshot`. One of them is `null` for an added or a removed screenshot.
- `status`: `changed`, `unchanged`, `added`, `removed` or `failure`.
- `diff`: the settings it was compared with.
- `score`: the share of the image that changed, from 0 to 1.
- `detectors`: for each detector, in the order of the settings, whether it `reported` a change and its `score`.
- `mask`: the path of its mask, with `--output`.

`diff`, `score` and `detectors` are `null` for a screenshot that wasn't compared.

The command exits with `0` whether or not screenshots changed. To fail a script on a change, read the statuses:

```bash
argos diff ./argos-baseline ./screenshots --json | jq -e 'all(.results[]; .status != "changed")'
```

The diff engine is a native module that runs on macOS, Windows (x64) and Linux with glibc. On other systems, such as Alpine Linux, `diff` fails with a message that says so, and every other command works.

### Reviewing and commenting

The commands in this group act as a user, so they require a [personal API key](#project-api-keys-and-personal-api-keys), except `explanation list`.

```bash
argos review create <buildReference> --event approve
argos review create <buildReference> --event reject --body "The header spacing regressed."
argos review list <buildReference> --json
argos review dismiss <buildReference> <reviewId>
```

`--event` is one of `approve`, `reject`, or `comment`, and `--body` / `--body-file` attach a Markdown summary. Dismissing a review stops it counting toward the [build status](../learn/review-workflow/review-a-build.md#how-reviews-decide-the-build-status).

Comments live in two groups: `comment` for a [build's review discussion](../learn/review-workflow/review-a-build.md#comment-on-exactly-what-changed), and `test comment` for a [snapshot test's own thread](../learn/reliability-and-flakiness/test-page.md#discuss-the-snapshot-with-your-team). Both take the same subcommands — `list`, `create`, `get`, `edit`, `delete`, `resolve`, `unresolve`, `react`, `unreact`, `subscribe`, `unsubscribe`:

```bash
argos comment list <buildReference> --json
argos test comment create <testId> --project team/project --body "Flaky since the carousel landed."
```

Run `argos comment --help` or `argos test comment --help` for each subcommand's arguments.

When a coding agent runs these commands, the CLI says so in its `User-Agent`, and Argos records the agent on the comments and reviews it creates, in their `agent` field, with an agent badge in the app. The CLI detects the agent from its environment: `AI_AGENT` if it is set, otherwise the variables agents such as Claude Code set themselves. Set `AI_AGENT` to name an agent the CLI doesn't detect. See [Agent attribution](https://argos-ci.com/docs/api-reference/agent-attribution) for how the field is filled.

`review reviewer` handles the review requests standing on a build. Requesting someone notifies them; requesting someone already requested is a no-op, and users without access to the project are ignored:

```bash
argos review reviewer list <buildReference> --json
argos review reviewer add <buildReference> <userId> <userId>
argos review reviewer remove <buildReference> <userId>
```

User ids come from `argos account member list --json` or `argos whoami --json`. You cannot request yourself.

#### Explaining changes

`explanation` tells reviewers [why the snapshots of a build changed](../learn/review-workflow/explain-changes-with-ai-agents.md). Write one explanation per cause, covering every diff it accounts for:

```bash
argos explanation create <buildReference> --verdict expected \
  --reason "The card padding goes from 12px to 16px." \
  --diff <screenshotDiffId> <screenshotDiffId>
argos explanation list <buildReference> --json
```

`--verdict` is one of `expected`, `unexpected`, or `unsure`. `--reason` is plain text, 1,000 characters at most. `--diff` takes the `id` of up to 1,000 added, changed or removed snapshots, from `build summary` or `build snapshots`.

`explanation list` also returns the changes no explanation covers, in `unexplainedScreenshotDiffIds`. That list is empty too when the build has no explanation at all. A project API key is enough to read it.

`update` and `delete` are for the author, on the build the explanation was written on, its `buildNumber`:

```bash
argos explanation update <buildReference> <explanationId> --verdict unsure
argos explanation delete <buildReference> <explanationId>
```

#### Following a build or a snapshot test

To follow a build or a snapshot test without commenting on it, subscribe to its notifications. Unsubscribing is recorded as intentional, so Argos won't subscribe you again automatically:

```bash
argos build subscribe <buildReference>
argos test unsubscribe <testId> --project team/project
```

### Configuring a project

`project get` prints a project's settings; `project update` changes them. Only the settings you pass are touched, and every one takes an explicit value — so a script never has to guess whether an omitted flag means "false" or "leave alone":

```bash
argos project get --project team/project --json
argos project update --project team/project --summary-check auto --auto-ignore-after 3
argos project update --project team/project --default-user-level reviewer --deployments true
```

Run `argos project update --help` for the full list. A few conventions are worth knowing:

- Nullable settings reset to their inherited default when passed an empty value: `--default-base-branch ""` falls back to the repository's default branch.
- `--private inherit` returns the project's visibility to whatever the linked repository says.
- `--ignore-changes` and `--auto-ignore-after` drive [flaky change detection](../learn/reliability-and-flakiness/flaky-test-detection.md); `--auto-ignore-after off` turns automatic ignoring off while leaving manual ignoring on.

`project contributor` grants access to users who aren't covered by their team role. Team owners, billing members and members already reach every project, so this is for contributors:

```bash
argos project contributor list --project team/project --json
argos project contributor set <userId> --level reviewer --project team/project
argos project contributor remove <userId> --project team/project
```

Levels are `admin`, `reviewer`, and `viewer`. Revoking your own access never requires administrator rights — a contributor can always walk away from a project.

`project transfer` moves a project to another account, optionally renaming it on the way. You must be an owner of both accounts, the one it leaves and the one receiving it:

```bash
argos project transfer --project team/project --to other-team --name web
```

`project deployments` and `project domain` cover [deployments](../learn/deployments/README.md): the deployments a project has published, and the [custom domain](../learn/deployments/urls-and-domains.md) its production ones are served on. Only domains under `argos-ci.live` are accepted.

```bash
argos project deployments --project team/project --environment production --json
argos project domain set acme-web.argos-ci.live --project team/project
```

`project token` creates, lists and revokes the [project API keys](../learn/account-and-access/project-api-keys.md) CI authenticates with. To rotate one without downtime, create its replacement, update the CI secret, then revoke the old API key once its last used date stops moving:

```bash
argos project token create --project team/project --name "GitHub Actions" --expires-in 90
argos project token list --project team/project --json
argos project token revoke <tokenId> --project team/project
```

`create` prints the API key once; with `--json`, it is in the `token` field. Without `--permissions`, a new API key gets every permission, like the dashboard's **Standard** option. To limit it, pass a comma-separated list among `builds:write`, `deployments:write`, `projects:read`, `media:read` and `media:write`. Unlike the dashboard, the CLI creates an API key that never expires unless you pass `--expires-in <days>` or `--expire-at <date>`. Listing takes the reviewer role on the project; creating and revoking take the administrator role.

### Automation rules

`automation` manages a project's [automations](../learn/automations/README.md): list and read rules, create and change them, pause, resume or delete them, test their actions, and read their runs. Every `automation` command needs a [personal API key](#project-api-keys-and-personal-api-keys) or an `argos login` session, with the administrator role on the project.

```bash
argos automation list --project team/project --active true --json
argos automation get <ruleId> --project team/project --json
```

`create` and `update` take the rule definition as JSON, inline with `--definition` or from a file with `--definition-file`. A definition is a `name` and a `graph`: the trigger, then the steps. See [Rule definition](../learn/automations/build-automations-with-ai-agents.md#rule-definition). `update` replaces the whole definition: start from the `graph` that `get` prints with `--json`.

```bash
argos automation create --project team/project --definition-file rule.json
```

A rule without **Paths**, waits or schedule can also be written as `events`, `conditions` and `actions`, as `argos automation create --help` shows. Action targets must belong to the project's account: a channel of its Slack workspace, the id of a Microsoft Teams or Discord channel or of a webhook registered on it, and members of the project.

The other commands follow a rule once it exists:

| Command | What it does |
| --- | --- |
| `pause <ruleId>` | Stop a rule, and cancel its runs waiting at a **Delay** or a **Wait for review**. |
| `resume <ruleId>` | Run a paused rule again, from the next event or scheduled time. |
| `delete <ruleId>` | Delete a rule. To stop it for a while, pause it instead. |
| `runs <ruleId>` | List a rule's runs: the steps they went through, and why an action failed. |
| `targets` | List what actions can reach, with the ids their payloads take: channels, webhooks, members and outside addresses. |
| `test --event <event> --actions-file <path>` | Send actions once, as a test, about the project's latest event of the kind. `--actions` takes them inline. |
| `resend-confirmation <email>` | Send the confirmation email again to an outside address that hasn't confirmed. |

Run `argos automation <command> --help` for each command's arguments and flags.

### Managing a team

`account get` reports an account's plan and its usage for the current billing period — screenshots consumed against the plan, the consumption ratio, and the cost accrued beyond it. It's the CLI equivalent of watching your usage before it runs over:

```bash
argos account get --account my-team --json
```

`account member` lists a team's members and changes what they can reach:

```bash
argos account member list --account my-team --levels owner,member --json
argos account member set-level <userId> --level member --account my-team
argos account member remove <userId> --account my-team
```

Roles are `owner`, `billing`, `member`, and `contributor`. Owners administer the team, billing members get a member's access plus the plan, spend limit and invoices, members see every project, and contributors only see the projects they are added to. A team can never be left without an administrator: the last member cannot be removed, and removing the second-to-last one promotes the survivor to owner.

`account invite` covers everything that brings someone in. Re-inviting an address that already has a pending invite refreshes it, so a lost invite can always be resent:

```bash
argos account invite create dev@acme.com --account my-team --level contributor
argos account invite list --account my-team --json
argos account invite cancel <inviteId> --account my-team
argos account invite reset-link --account my-team
```

`reset-link` rotates the team's shared invite link and invalidates the previous one.

`account domain` opens a team to an email domain, so anyone signing up with a verified address on it joins automatically, at the team's default role. Public email providers are refused, and you must hold a verified address on the domain yourself:

```bash
argos account domain add acme.com --account my-team
argos account domain list --account my-team --json
argos account domain remove acme.com --account my-team
```

Removing a domain only stops new sign-ups from joining — members who already joined through it stay. `account update --default-user-level <member|contributor>` sets the role given to everyone who joins through the invite link or a verified domain.

`account project-token` manages every project API key of the account, including the ones linked to several projects. `--projects` takes project names without the account, and CI using an API key linked to several projects must set `ARGOS_PROJECT`:

```bash
argos account project-token create --account my-team --projects web,docs --name "Monorepo CI" --expires-in 90
argos account project-token list --account my-team --json
argos account project-token revoke <tokenId> --account my-team
```

`account audit-log` lists what was done in the team, most recent first: who acted, how they signed in, and the CLI, MCP client or coding agent they went through. Filter by action, by user (the `user.id` from `account member list`) and by date. A date or a time without an offset is read in UTC, and a `--to` date includes the whole day:

```bash
argos account audit-log --account my-team --actions member.removed,member.level_changed
argos account audit-log --account my-team --user <userId> --from 2026-11-01 --to 2026-11-30 --json
```

See [Audit log](../learn/account-and-access/audit-log.md) for what is recorded.

Every command in this section needs a [personal API key](#project-api-keys-and-personal-api-keys) with administrator rights on the team, and takes the account from `--account <slug>` or `ARGOS_ACCOUNT`.

### Managing webhooks

`webhook` manages the [webhooks](../learn/integrations/webhooks.md) Argos sends an account's build and deployment events to. `create` prints the webhook secret once: store it right away. `--events` and `--projects` take several values after one flag, or a repeated flag. Without `--projects`, the webhook covers every project of the account, including the ones created later:

```bash
argos webhook create --account my-team --url https://example.com/webhooks/argos --events build.completed build.reviewed --projects web docs
argos webhook list --account my-team --json
argos webhook delete <webhookId> --account my-team
```

The events are `build.completed`, `build.reviewed`, `deployment.created`, `deployment.ready` and `test.regressed`. To change a webhook, create a new one and delete the old one.

`webhook delivery` looks into what Argos sent to a webhook. To find the deliveries that failed, check what your endpoint answered, and send the event again once it's fixed:

```bash
argos webhook delivery list <webhookId> --status failed --account my-team
argos webhook delivery get <webhookId> <deliveryId> --account my-team
argos webhook delivery resend <webhookId> <deliveryId> --account my-team
```

`delivery get` shows the request body Argos sent and the start of the response. `delivery resend` sends the event again as a new delivery, with the same `webhook-id`. `--status` takes `pending`, `success` or `failed`, and `--event-id` lists the deliveries of one event, such as a delivery and its resends. Argos keeps deliveries 7 days.

Every `webhook` command needs a [personal API key](#project-api-keys-and-personal-api-keys) or an `argos login` session with administrator access to the account (`account:admin`), and takes the account from `--account <slug>` or `ARGOS_ACCOUNT`.

### Paginated lists

`build list`, `test list`, `change list`, `test-run list`, `test-case runs`, `account member list`, `account invite list`, `account audit-log`, `project contributor list`, `project deployments`, `automation list`, and `webhook delivery list` follow pagination for you, up to `--limit` (100 by default). Raise it to walk a longer list:

```bash
argos project deployments --project team/project --limit 500 --json
```

### JSON output and exit codes

With `--json`, a command prints the objects the API returned, as is, as indented JSON on standard output. The [API reference](https://argos-ci.com/docs/api-reference) documents every field:

| Command           | Prints                     | Schema                                                                                                                                                 |
| ----------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `build get`       | A build                    | [Get a build](https://argos-ci.com/docs/api-reference/reference/visual-testing/builds#get-projects-owner-project-builds-buildnumber)                   |
| `build list`      | An array of builds         | [List a project's builds](https://argos-ci.com/docs/api-reference/reference/visual-testing/builds#get-projects-owner-project-builds)                   |
| `build summary`   | What changed in a build    | [Get a compact summary of a build](https://argos-ci.com/docs/api-reference/reference/visual-testing/builds#get-projects-owner-project-builds-buildnumber-summary) |
| `build snapshots` | An array of snapshot diffs | [List a build's screenshot diffs](https://argos-ci.com/docs/api-reference/reference/visual-testing/builds#get-projects-owner-project-builds-buildnumber-diffs) |

`build list` and the other list commands print the results of every page they fetch, up to `--limit` (see [Paginated lists](#paginated-lists)), as a single array without the API's `pageInfo`. `build snapshots` prints every diff of the build. `build download`, `baseline download`, `diff`, and `docs search` print their own shape, described in their sections. `upload` and `deploy` take no `--json`: they print the URL of the build or deployment.

Pipe the output to a tool such as `jq` to read a field:

```bash
argos build get 72652 --project team/project --json | jq -r '.status'
```

Every command exits with `0` when it succeeds and `1` when anything fails: an invalid flag or argument, missing or rejected credentials, an API error, or a network error. Error messages go to standard error, so standard output only holds the result. Three cases are worth knowing in a script:

- While Argos is still processing a build, `build snapshots --json` exits with `1` and "Build #\<number> is still processing". Without `--json`, it prints the same message and exits with `0`. Wait until `build get` no longer reports a `pending` or `progress` `status`, then try again.
- `upload` exits with `0` once the screenshots are uploaded, even if Argos then finds changes: the comparison runs afterwards. To block a merge on visual changes, require the [Argos status check](../learn/integrations/github-integration.md#commit-status-states). In a script, poll `build get --json` until its `status` is no longer `pending` or `progress`.
- `upload --ignore-upload-failures` exits with `0` even when the upload fails. See [Retries and failed uploads](#retries-and-failed-uploads).

### Managing your session

`login`, `logout` and `whoami` manage the CLI's user session — see [Authentication](#authentication):

```bash
argos login   # Log in to Argos by opening your browser
argos whoami  # Display the authenticated user
argos logout  # Log out from Argos
```

### Sharing images and videos

`media upload` uploads a standalone image or video — no build, no test run — and prints a share URL with ready-to-paste Markdown:

```bash
argos media upload before.png after.png
```

Add `--pr 1234` to publish to an existing pull request, or `--branch <branch>` while you are still working: the media is **staged**, and Argos publishes it — and posts a single managed comment listing every media — by itself once a pull request opens for that branch. Neither flag is inferred from the environment, CI included.

Re-uploading the same file name adds a **version** rather than a second media: the share URL keeps pointing at the newest upload, so Markdown already posted to a pull request never goes stale. A file named `checkout-before.png` uploads as `checkout.png` labelled `before` and pairs with its `after` for side-by-side comparison; `--state` sets the label for files not named that way.

Images are converted to WebP before upload — `--no-compress` opts out — while the media keeps your file's name and extension. Copy the Markdown the command prints rather than writing your own. For a video it is a poster frame wrapped in a link, which is the only form GitHub renders — an inline player only works for media GitHub hosts itself.

The rest of the group: `media list` filters by `--branch`, `--pr`, `--stage staged|published`, `--search` and `--type image|video`; `media update` edits a **staged** media's name, description or branch, which are fixed once it is published; `media versions` lists the uploads behind a media, newest first.

Media belongs to a project and inherits its access, its share page included: without `--visibility`, a public project's media is `public` and a private project's is `team`. `media upload` and `media list` accept either kind of API key; with a [personal API key](#project-api-keys-and-personal-api-keys) pass `--project <owner/project>` or set `ARGOS_PROJECT`. `media delete` needs project administrator rights, since deleting a media breaks any share link already pasted somewhere.

A human can pin a comment to a point or an area of an uploaded screenshot, which is how an agent gets told what to change about an image it cannot see:

```bash
argos media list --branch feat/checkout   # find what was uploaded for the branch
argos media comment list <mediaId>        # open threads, each with its pinned point or area
argos media comment resolve <mediaId> <commentId>
```

A comment records the media **version** it was written against: `media versions` resolves it to the right file once the media has been re-uploaded. Every `media comment` command, reading included, needs a personal API key: a comment has an author.

See [Media sharing](../learn/media/) for retention, visibility and billing.

### Account commands

`create-project` creates a project in an account you administer:

```bash
argos create-project my-new-project --account my-team
```

`analytics` fetches build and screenshot metrics for an account. It reports totals and a per-period series for both screenshots and builds — including how many detected changes and how many were accepted or rejected — broken down by project:

```bash
argos analytics --account my-team --from 2026-01-01 --group-by month --json
```

`--from` defaults to 30 days ago and `--to` to now, with a range capped at 365 days; `--group-by` buckets by `day`, `week`, or `month`; and `--project` filters by project name, repeated for several. Both `create-project` and `analytics` take the account from `--account <slug>` or `ARGOS_ACCOUNT`, and need a [personal API key](#project-api-keys-and-personal-api-keys) scoped to it.

See [Analytics](../learn/account-and-access/analytics.md) for the dashboard view of these metrics.

### Searching the documentation

`docs search` searches this documentation and prints the best matching pages, each with its URL and the passage that matched. It needs no API key, so it works before you have set up a project:

```bash
argos docs search "parallel builds"
```

It returns 5 results by default, and up to 10 with `--limit`. With `--json`, it prints an array of `{ "title", "url", "excerpt" }`, best match first; `excerpt` is `null` when a page has no matching passage. Append `.md` to a result's URL to read the whole page as Markdown, which is how an agent gets from a search to an answer:

```bash
url=$(argos docs search "parallel builds" --json | jq -r '.[0].url')
curl "$url.md"
```

The search runs against the published documentation, so it needs network access. See [AI-ready docs](../agents/ai-ready-docs.md) for the other ways an agent can read these pages.

## AI agent skills

The [`argos-javascript`](https://github.com/argos-ci/argos-javascript) repository includes skills that help AI agents use Argos CLI commands and review pull requests with Argos build data:

* [`argos-cli`](https://github.com/argos-ci/argos-javascript/tree/main/skills/argos-cli): use Argos CLI commands, flags, authentication, and output formats.
* [`argos-pr-review`](https://github.com/argos-ci/argos-javascript/tree/main/skills/argos-pr-review): review a pull request with an Argos build as visual evidence.
* [`argos-explain-changes`](https://github.com/argos-ci/argos-javascript/tree/main/skills/argos-explain-changes): explain why the snapshots of a build changed, next to the diffs.
* [`argos-upload`](https://github.com/argos-ci/argos-javascript/tree/main/skills/argos-upload): share a screenshot or a screen recording by link, and embed it in a pull request.
* [`argos-automation`](https://github.com/argos-ci/argos-javascript/tree/main/skills/argos-automation): build an automation end to end. See [Build automations with AI agents](../learn/automations/build-automations-with-ai-agents.md).

See [Review builds with AI agents](../learn/review-workflow/review-builds-with-ai-agents.md) to install and use the skills in a pull request review workflow.
