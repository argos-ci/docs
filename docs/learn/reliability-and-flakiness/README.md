---
description: >-
  Detect unstable tests and use Argos tools and strategies to track and fix
  flakiness in your visual suite.
---

# Reliability & flakiness

Flaky tests fail or change without a meaningful code change and erode trust in your suite. Argos detects unstable screenshots automatically, ranks them so you know where to act, and gives you a playbook to fix the root causes.

* [Flaky test detection](flaky-test-detection.md) – How Argos flags unstable tests and ignores noisy changes
* [Snapshots dashboard](tests-dashboard.md) – A project-wide view that ranks snapshots by flakiness
* [Snapshot page](test-page.md) – Everything Argos knows about one snapshot: its metrics, its changes, and its discussion
* [Ignored changes](ignored-changes.md) – Review what a project ignores and unignore the changes that went quiet
* [Resolve flaky tests](resolve-flaky-tests.md) – Mark a fixed snapshot as resolved and get told if it flakes again
* [Fix flaky tests with AI agents](fix-flaky-tests-with-ai-agents.md) – Hand a flaky snapshot to an agent and let it find the non-determinism
* [Stabilize screenshots](flaky-tests/README.md) – Strategies for writing stable, deterministic visual tests
