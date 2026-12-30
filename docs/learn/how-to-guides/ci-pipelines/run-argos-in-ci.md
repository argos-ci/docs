---
description: >-
  Run Argos visual tests in GitHub Actions, GitLab CI, CircleCI, Buildkite,
  Azure Pipelines, or any other CI: working pipeline examples, the CI providers
  Argos detects automatically, and the environment variables to set everywhere
  else.
---

# Run Argos in CI (GitHub Actions, GitLab CI, CircleCI, Buildkite, Azure Pipelines)

To run Argos in CI, run your tests as usual with the `ARGOS_TOKEN` environment variable set. The Argos SDK or CLI reads the commit, the branch, and the pull request from your CI provider, uploads the screenshots, and Argos compares them with the [baseline build](../../platform-fundamentals/baseline-build.md). On a CI provider that Argos doesn't detect, set `ARGOS_BRANCH` (and `ARGOS_COMMIT` if needed) yourself.

`ARGOS_TOKEN` is a [project API key](../../account-and-access/project-api-keys.md); store it as a secret in your CI. The examples below run Playwright tests: replace `npx playwright test` with your own test command, and follow the [quickstart](../../../quickstart/README.md) for your framework to set up the SDK.

Argos has no configuration file: you configure a run with [environment variables](#any-other-ci) and the options of the SDK or the CLI. Everything else is in the project settings.

{% hint style="info" %}
Commit statuses and pull request comments come from the Argos [GitHub](../../integrations/github-integration.md) or [GitLab](../../integrations/gitlab-integration.md) integration, whichever CI runs your tests. Without one of them, review builds in the Argos dashboard. See [Other Git providers](../../integrations/other-git-providers.md).
{% endhint %}

### Project API key

A project administrator creates the API key in the project's **Settings → Authentication**: on the **Project API keys** card, select **Create API key**. The default, **Standard**, covers uploads; under **Advanced**, you can limit the API key to **Upload builds** and **Upload deployments**. Argos shows the API key only once, so copy it into your CI secret right away. An API key linked to several projects is created in **Team Settings → API keys**, and CI then also needs `ARGOS_PROJECT` set to `owner/project`.

A project can have several API keys, so you can give each CI its own, and replace one without downtime: create the replacement, update the CI secret, then revoke the old API key once its **Last used** date stops moving. See [Project API keys](../../account-and-access/project-api-keys.md) for permissions, expiration, and rotation.

Uploads with a revoked or unknown API key fail with "Project not found in Argos. If the issue persists, verify your API key." Uploads with an expired API key fail with "This project API key has expired. Create a new one."

### CI providers detected automatically

Argos recognizes these CI providers from their environment variables, with no configuration:

| CI provider    | Detected with        | Commit                           | Branch                   | Pull request             |
| -------------- | -------------------- | -------------------------------- | ------------------------ | ------------------------ |
| GitHub Actions | `GITHUB_ACTIONS`     | From the workflow event          | From the workflow event  | From the workflow event  |
| GitLab CI      | `GITLAB_CI`          | `CI_COMMIT_SHA`                  | `CI_COMMIT_REF_NAME`     | `CI_MERGE_REQUEST_IID`, in merge request pipelines |
| CircleCI       | `CIRCLECI`           | `CIRCLE_SHA1`                    | `CIRCLE_BRANCH`          | `CIRCLE_PULL_REQUEST`    |
| Buildkite      | `BUILDKITE`          | `BUILDKITE_COMMIT`, or the checkout | `BUILDKITE_BRANCH`    | `BUILDKITE_PULL_REQUEST` |
| Travis CI      | `TRAVIS`             | `TRAVIS_COMMIT`                  | `TRAVIS_BRANCH`          | `TRAVIS_PULL_REQUEST`    |
| Bitrise        | `BITRISE_IO`         | `BITRISE_GIT_COMMIT`             | `BITRISE_GIT_BRANCH`     | `BITRISE_PULL_REQUEST`   |
| Heroku CI      | `HEROKU_TEST_RUN_ID` | `HEROKU_TEST_RUN_COMMIT_VERSION` | `HEROKU_TEST_RUN_BRANCH` | —                        |

On any other CI, Argos falls back to the Git checkout: see [Any other CI](#any-other-ci).

### GitHub Actions

{% code title=".github/workflows/argos.yml" %}
```yaml
name: Argos

on:
  pull_request:
  push:
    branches:
      - main

jobs:
  argos:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with:
          node-version: 22
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npx playwright test
        env:
          ARGOS_TOKEN: ${{ secrets.ARGOS_TOKEN }}
```
{% endcode %}

On GitHub Actions, you can also authenticate without a long-lived secret, with [OIDC or tokenless authentication](../../integrations/github-actions-authentication.md).

### GitLab CI

{% code title=".gitlab-ci.yml" %}
```yaml
argos:
  image: node:22
  script:
    - npm ci
    - npx playwright install --with-deps chromium
    - npx playwright test
```
{% endcode %}

Add `ARGOS_TOKEN` as a masked variable in **Settings → CI/CD → Variables**. The job runs on every push, so your default branch builds the baseline and each merge request branch is compared against it. To get commit statuses on your merge requests, [connect your GitLab repository](../../integrations/gitlab-integration.md) to Argos.

### CircleCI

{% code title=".circleci/config.yml" %}
```yaml
version: 2.1

jobs:
  argos:
    docker:
      - image: cimg/node:22.23
    steps:
      - checkout
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npx playwright test

workflows:
  visual-tests:
    jobs:
      - argos
```
{% endcode %}

Add `ARGOS_TOKEN` as an environment variable in your CircleCI project settings, or in a context. Argos reads the pull request number from `CIRCLE_PULL_REQUEST` when CircleCI sets it.

### Buildkite

{% code title=".buildkite/pipeline.yml" %}
```yaml
steps:
  - label: "Visual tests"
    command:
      - npm ci
      - npx playwright install --with-deps chromium
      - npx playwright test
    secrets:
      - ARGOS_TOKEN
```
{% endcode %}

Buildkite runs the step on your own agents, so the agent needs Node.js 22 or later. The `secrets` key exposes a [Buildkite secret](https://buildkite.com/docs/pipelines/security/secrets/buildkite-secrets) named `ARGOS_TOKEN` as an environment variable; it requires Buildkite agent 3.106.0 or later. If your step runs inside a container, pass the `BUILDKITE_*` environment variables through so Argos can read them.

### Azure Pipelines

Argos doesn't detect Azure Pipelines, so it falls back to the Git checkout: it finds the commit, but no branch and no pull request. Pass them from the pipeline's predefined variables:

{% code title="azure-pipelines.yml" %}
```yaml
trigger:
  - main

pool:
  vmImage: ubuntu-latest

steps:
  - checkout: self
    persistCredentials: true
  - task: UseNode@1
    inputs:
      version: "22.x"
  - script: npm ci
  - script: npx playwright install --with-deps chromium
  - bash: |
      if [ "$BUILD_REASON" = "PullRequest" ]; then
        export ARGOS_BRANCH="${SYSTEM_PULLREQUEST_SOURCEBRANCH#refs/heads/}"
        export ARGOS_PR_NUMBER="$SYSTEM_PULLREQUEST_PULLREQUESTID"
        export ARGOS_PR_BASE_BRANCH="${SYSTEM_PULLREQUEST_TARGETBRANCH#refs/heads/}"
      else
        export ARGOS_BRANCH="${BUILD_SOURCEBRANCH#refs/heads/}"
      fi
      npx playwright test
    displayName: Run visual tests
    env:
      ARGOS_TOKEN: $(ARGOS_TOKEN)
      CI: "true"
```
{% endcode %}

* **`ARGOS_TOKEN`**: add it to the pipeline's **Variables** with **Keep this value secret**. Azure doesn't expose secret variables to scripts, so the `env` key maps it.
* **`CI`**: Azure doesn't set it, and the [quickstarts](../../../quickstart/README.md) upload to Argos only when it is set.
* **`ARGOS_BRANCH`**: Azure checks out a detached `HEAD`, which has no branch name. The script passes the pull request's source branch, or the pushed branch.
* **`ARGOS_PR_BASE_BRANCH`**: the pull request's target branch. Argos looks for the [baseline](../../platform-fundamentals/baseline-build.md) from the point where your branch forked from it, instead of from the project's default baseline branch.
* **`ARGOS_PR_NUMBER`**: the ID of the pull request. Argos records it on the build.
* **`persistCredentials: true`**: keeps the checkout's credentials in the Git config, so Argos can fetch both branches from `origin` to find the baseline. Without it, Argos can't fetch from a private repository: the upload warns "Argos failed to fetch … from origin", and the build may have no baseline.

On Azure Repos, pull request builds come from a build validation [branch policy](https://learn.microsoft.com/en-us/azure/devops/repos/git/branch-policies) on the target branch, not from a `pr` trigger. They check out a merge commit of the pull request into its target branch, and Argos records that commit as the build commit, the merged result you tested. Azure Repos has no Argos integration, so Argos posts no commit status or pull request comment there: review builds in the Argos dashboard. See [Other Git providers](../../integrations/other-git-providers.md#azure-devops).

If your repository is on GitHub, read the number from `SYSTEM_PULLREQUEST_PULLREQUESTNUMBER` instead: the ID of a GitHub pull request isn't its number. The [GitHub integration](../../integrations/github-integration.md) posts its status on the build commit, here the merge commit, unless you set `ARGOS_PR_HEAD_COMMIT` to the pull request's head commit.

To split the tests across [parallel jobs](parallel-testing-sharding.md), also set `ARGOS_PARALLEL_NONCE` to `$(Build.BuildId)`: on Azure Pipelines, Argos can't derive the nonce from the run.

### Any other CI

On a CI provider that isn't in the table above, such as Jenkins or Bitbucket Pipelines, Argos reads the commit and the branch from the Git checkout. Many CI systems check out a detached `HEAD`, which has no branch name, so set `ARGOS_BRANCH` from your CI's branch variable, as the [Azure Pipelines](#azure-pipelines) example does. Outside a Git checkout, set both `ARGOS_BRANCH` and `ARGOS_COMMIT`; without them, the upload fails with "Argos requires a branch and a commit to be set".

The [quickstarts](../../../quickstart/README.md) upload to Argos only when the `CI` environment variable is set. If your runner doesn't set it, set `CI=true`: otherwise nothing is uploaded, and no error tells you so.

| Environment variable                                                  | Description                                                                                                                 |
| --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `ARGOS_TOKEN`                                                         | Project API key. Required, except with GitHub Actions OIDC or tokenless authentication.                                    |
| `ARGOS_PROJECT`                                                       | Project to upload to, as `owner/project`. Required with an [API key linked to several projects](../../account-and-access/project-api-keys.md#use-an-api-key-linked-to-several-projects). |
| `ARGOS_BRANCH`                                                        | Branch of the build.                                                                                                        |
| `ARGOS_COMMIT`                                                        | Commit of the build, as a full SHA: 40 characters, or 64 in a SHA-256 repository.                                           |
| `ARGOS_PR_NUMBER`                                                     | Number of the pull request associated with the build.                                                                       |
| `ARGOS_PR_HEAD_COMMIT`                                                | Head commit of the pull request, when the build commit is a merge commit. Argos posts its status there.                    |
| `ARGOS_PR_BASE_BRANCH`                                                | Base branch of the pull request.                                                                                            |
| `ARGOS_BUILD_NAME`                                                    | Name of the build, to run [several builds per commit](monorepos-setup.md).                                                  |
| `ARGOS_PARALLEL`, `ARGOS_PARALLEL_TOTAL`, `ARGOS_PARALLEL_INDEX`, `ARGOS_PARALLEL_NONCE` | Collect the uploads of [parallel jobs](parallel-testing-sharding.md) into one build.                     |
| `ARGOS_REFERENCE_BRANCH`, `ARGOS_REFERENCE_COMMIT`                    | Pick the [baseline](../../platform-fundamentals/baseline-build.md#choose-a-custom-baseline-via-sdk) yourself.              |

Options passed to the SDK or the CLI take precedence over these variables, and both take precedence over the values detected from your CI provider. These variables also override detection on the providers listed above.

### Git history and shallow checkouts

To find the baseline, Argos reads the commit history from GitLab, or from GitHub with [full access](../../integrations/github-integration.md#choose-your-access-level). Otherwise the SDK fetches it from the `origin` remote. Either way, the default shallow checkout works: Argos doesn't need `fetch-depth: 0`, although Vitest's [`--changed`](../../../sdks-reference/storybook.md#capture-only-changed-stories) does. For a checkout that can't fetch from `origin`, see the [CLI reference](../../../sdks-reference/argos-command-line-interface-cli.md#override-git-detection).

### Visual changes don't fail the job

Your CI job ends once the screenshots are uploaded, before Argos compares them. It passes even if Argos then finds changes, and only fails if a test or the upload fails. The result of the comparison is a commit status on [GitHub](../../integrations/github-integration.md#commit-status-states) or [GitLab](../../integrations/gitlab-integration.md#commit-statuses): make it a required check to block merging. To read it from a script, see [JSON output and exit codes](../../../sdks-reference/argos-command-line-interface-cli.md#json-output-and-exit-codes).

### Troubleshooting

To see the commit, branch, and pull request Argos detected, run your upload with debug logs:

```bash
DEBUG=@argos-ci/core npx playwright test
```

If a pull request build shows up as [orphan](../../platform-fundamentals/baseline-build.md#orphan-builds), Argos found no baseline yet: run the pipeline once on your default branch.

If the upload fails with `TypeError: fetch failed`, the network between the runner and Argos failed. The SDKs and the CLI already retry each file and API request that fails this way, so the error means it failed on every attempt: rerun the job. See [Retries and failed uploads](../../../sdks-reference/argos-command-line-interface-cli.md#retries-and-failed-uploads) for what is retried, how to keep the pipeline green when Argos can't be reached, and how to upload a large suite.
