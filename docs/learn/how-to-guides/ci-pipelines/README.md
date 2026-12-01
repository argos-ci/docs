---
description: >-
  Run Argos in GitHub Actions, GitLab CI, CircleCI, Buildkite, Azure Pipelines,
  or any other CI, with patterns for monorepos, sharding, preview deployments,
  and subset builds.
---

# CI pipelines

Patterns for running Argos efficiently inside your continuous integration pipeline.

* [Run Argos in CI](run-argos-in-ci.md) — pipeline examples for GitHub Actions, GitLab CI, CircleCI, Buildkite, and Azure Pipelines, the CI providers Argos detects, and the environment variables for any other CI.
* [Monorepos setup](monorepos-setup.md) — run Argos for multiple projects in a single repository.
* [Parallel testing (sharding)](parallel-testing-sharding.md) — collect screenshots from sharded or parallelized test runs into a single build.
* [Cached CI pipelines (Turborepo, Nx)](cached-pipelines.md) — keep builds, baselines, and required checks reliable when a task cache decides which suites run.
* [Run on preview deployments](run-on-preview-deployments.md) — trigger Argos against a deployed preview environment.
* [Skipping a build](skipping-a-build.md) — skip an Argos build when a visual comparison isn't needed.
* [Subset builds](subset-builds.md) — upload a partial run without affecting the baseline of screenshots it didn't cover.
