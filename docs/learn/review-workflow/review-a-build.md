---
description: >-
  Review visual changes as a team — request reviewers, comment on the exact
  pixel or line that changed, discuss in threads, and approve or reject in real
  time.
---

# Review a build

When a build detects visual changes, the build page is where your team decides what to do with them. Reviewing a build is collaborative: request the people you need, leave comments pinned to exactly what changed, discuss in threads, and approve or reject — with everything updating in real time.

Every reviewer's decision counts on its own, so a build reflects your whole team's input rather than just the last person to weigh in.

![The build review page with the baseline and changes panes and the reviewers sidebar](../../.gitbook/assets/review-build-overview.png)

### Open a build

You can open a build from several places:

* The [Builds list](builds-list.md) in your project.
* The [pull request comment](pull-request-comments.md) Argos posts on your PR.
* The [Argos status check](summary-checks.md) on your commit or pull request.

The build page shows each screenshot with its **baseline** (the reference) next to the **changes** (the new screenshot), and highlights the visual diff between them. See [How Argos detects visual differences](../platform-fundamentals/how-argos-detects-visual-differences.md) for how the diff is computed, and use [Tags](tags.md) to filter the screenshot list down to what you care about.

### Choose how the snapshot list is shown

The **Display options** button, next to the filter button at the top of the build sidebar, changes how the snapshot list is laid out. Your choices are kept in your browser and apply to every build.

* **Group by**: **Status**, the default, lists snapshots in one section per status, changes first. **Test** lists them in one section per test.
* **Show**: **Screenshots** shows a thumbnail of each snapshot. **Names** shows a compact list of their names, to scan a large build at a glance.

Switching either option keeps the snapshot you are reviewing open and in view.

![The snapshot list grouped by test and shown as names](../../.gitbook/assets/review-snapshot-list-by-test.png)

#### Group snapshots by test

Grouping by test lets you review a build test by test, each change next to the other screenshots its test took.

* **One section per test**, named by the test's title and followed by its file and `describe` blocks. A test run by several Playwright projects, desktop and mobile for example, is one section. Storybook snapshots are grouped by component, as [journeys](#follow-a-journey-step-by-step) are.
* **The most pressing tests first.** Tests are ordered by their most pressing status (failures, then changes, additions and removals), then by name. A test keeps its place while you review it.
* **Snapshots in capture order.** Within a test, snapshots follow the order the test captured them in, as the steps of a journey do.
* **Tests with something to review start open.** The others start collapsed, like the **Unchanged** section when grouping by status. Select a test's header to open or close it.
* **A status on every snapshot.** Each snapshot shows its status icon, accepted or rejected included, and the icon before a test's name shows its most pressing status.
* Snapshots without test metadata are listed under **No test**.

Similar changes are not stacked when grouping by test: they usually come from different tests, so each snapshot is listed and reviewed on its own.

### Compare baseline and changes

The diff viewer offers several ways to compare a snapshot:

* **Split view** — baseline and changes side by side. This is the default.
* **Single view** — one image at a time, switching between **Baseline** and **Changes**.
* **Changes overlay** — changed pixels are highlighted with a red overlay. Toggle it on and off, and customize its color and opacity from the toolbar.
* **Layout shift** — when content only moved, the overlay leaves it out and outlines each moved block with how far it went. See [Layout shifts](../platform-fundamentals/how-argos-detects-visual-differences.md#layout-shifts).
* **Highlight and navigate changes** — flash the changed regions and jump from one to the next.
* **Fit or expand** — fit the screenshot to the screen or inspect it at full size; zoom and pan stay in sync between the baseline and changes panes.
* **ARIA view** — when a snapshot has an [ARIA snapshot](../how-to-guides/visual-coverage/adding-aria-snapshots-manually.md), switch between the screenshot and its accessibility tree.

### Read the screenshot description

When a test gives a screenshot a description, it appears at the top of the **Snapshot** tab in the right sidebar, in a **Description** panel above **Metadata**. Line breaks are kept, and URLs and `#123` references to your repository are linked.

To add one, pass the `description` option to the screenshot function of [Playwright](../../sdks-reference/playwright.md#api-overview), [Puppeteer](../../sdks-reference/puppeteer.md#api-overview), [Cypress](../../sdks-reference/cypress.md#api-overview) or [Vitest](../../sdks-reference/vitest.md#api-overview), or set `description` in the [screenshot metadata](../../sdks-reference/screenshot-metadata.md#description) of a CLI upload.

### Review similar changes together

When the same change shows up in several screenshots of a build, Argos groups them in the screenshot list while it is [grouped by status](#choose-how-the-snapshot-list-is-shown). Diffs with the same [fingerprint](../reliability-and-flakiness/flaky-test-detection.md#how-argos-recognizes-the-same-change) share one row, with an **N similar** button that counts the other screenshots in the group.

* While the group is collapsed, accepting or rejecting the row applies to every screenshot in it.
* Expand the group with the **N similar** button or `G` to see each screenshot and review them one by one.

### Follow a journey step by step

A test that walks a checkout, a signup or an onboarding captures a screenshot at each screen it visits. Argos groups those screenshots back into the **journey** the test walked, so a change is reviewed next to the screens that come before and after it. There is nothing to configure: the journey is the test that took the screenshot, and each screen the test captured is a step.

The **Journey** button in the toolbar unfolds that journey as a strip of steps above the comparison panes.

![The journey of the active screenshot as a strip of steps above the baseline and changes panes](../../.gitbook/assets/review-journey-drawer.png)

* **Every step, not only the ones that changed.** The strip is built from the whole build, so the screens that stayed identical are in it too. A dot marks the steps that need review, and names what is waiting there on hover.
* **Jump to a step.** Select a thumbnail to open that step. The strip stays on the variant you are reviewing, so you keep the same browser and viewport as you move along the journey.
* **`⇧` + `←` and `⇧` + `→`** walk the same steps from the keyboard, whether the strip is open or not.

The button appears only when the screenshot belongs to a journey of more than one step: a test that captures a single screen is regular visual testing, not a journey. The strip stays closed until you open it, and then remembers your choice.

#### Where a journey comes from

A journey is derived from the metadata your Argos SDK already records, so nothing changes in your tests:

* **The journey** is one run of the test that took the screenshot, identified by its title path (file, `describe` blocks and test name). A test run by several Playwright projects, such as `desktop` and `mobile`, has one journey per project. Storybook uploads group by component instead, with one step per story.
* **A step** is a screen, not a file. The viewport variants a run captures of one screen collapse into a single step, exactly as they do elsewhere in the review.
* **The order** is the order in which the test captured the screens.

{% hint style="info" %}
Capture order is recorded by `@argos-ci/playwright` 7.5.1, `@argos-ci/cypress` 7.2.1 and `@argos-ci/vitest` 0.6.1 and above, as [`capture.index` in the screenshot metadata](../../sdks-reference/screenshot-metadata.md#capture). Screenshots uploaded by an earlier version, or by an SDK that does not record it, fall back to alphabetical order within the journey.
{% endhint %}

To write a test that captures a journey, including a flow with several paths, see [Capture user journeys](../how-to-guides/visual-coverage/capture-user-journeys.md).

### Keyboard shortcuts

Press `?` on a build page to see the full list of shortcuts. The ones you'll use most while reviewing:

| Shortcut          | Action                                        |
| ----------------- | --------------------------------------------- |
| `↑` / `↓`         | Go to the previous / next snapshot            |
| `←` / `→`         | Show only the baseline / only the changes     |
| `⇧` `←` / `⇧` `→` | Go to the previous / next step of the journey |
| `S`               | Toggle side-by-side view                      |
| `D`               | Toggle the changes overlay                    |
| `⇧` `D`           | Toggle the layout shift outlines              |
| `H`               | Highlight the changed regions                 |
| `J` / `K`         | Go to the previous / next change              |
| `G`               | Expand or collapse a group of similar changes |
| `Space`           | Toggle fit to screen                          |
| `Y` / `N`         | Mark a change as accepted / rejected          |
| `I`               | Ignore a flaky change                         |
| `C`               | Toggle the comment tool                       |
| `↵`               | Open the review popover                       |

### Request reviewers

Use the **Reviewers** section in the build sidebar to request the people you want to weigh in.

1. In the **Reviewers** section, click the **+** button (**Add reviewer**).
2. Search for and select one or more project members.

You can request several reviewers, add or remove them at any time, and each reviewer's verdict is tracked **individually** — a new review never overwrites someone else's.

![Requesting reviewers from the Reviewers section in the build sidebar](../../.gitbook/assets/review-request-reviewers.png)

Each reviewer shows one of the following states:

| State         | Meaning                                                       |
| ------------- | ------------------------------------------------------------- |
| **Approved**  | The reviewer approved the changes.                            |
| **Rejected**  | The reviewer rejected the changes.                            |
| **Commented** | The reviewer left feedback without approving or rejecting.    |
| **Pending**   | The reviewer was requested but hasn't reviewed yet.           |
| **Dismissed** | The review was dismissed and no longer counts.                |

#### How reviews decide the build status

Only each reviewer's **latest** review counts, and dismissed reviews are ignored. The build status follows two rules:

* **One rejection blocks.** If any reviewer's latest review is a rejection, the build is **rejected** — even if others approved.
* **Otherwise, one approval passes.** With no active rejection, a single approval marks the build **approved**.

Comment reviews and pending requests don't affect the outcome. To unblock a rejected build, the rejecting reviewer can submit a new review, or an administrator can dismiss the rejection.

### Submit a review

Open the review popover from the build header and choose one of three actions:

* **Comment** — submit feedback without approving or rejecting.
* **Reject** — reject the changes.
* **Approve** — approve the changes so the build can be merged.

Add an optional summary in the **Add review summary…** field, written in Markdown. A summary is **required** when you submit a neutral **Comment** review.

![The review popover with the review summary field and Comment, Reject, and Approve actions](../../.gitbook/assets/review-popover.png)

As you work through a build, a review-progress chip (for example, **2 / 3 reviewed**) tracks how many changes you've reviewed so far.

#### Draft reviews

You don't have to publish each comment as you go. By default, the comments you add while reviewing are gathered into a **pending review** that stays private to you — each shows a **Pending** badge noting "Only you can see this. It becomes visible when you submit your review." When you submit, all of them are published at once and your reviewers are notified together — GitHub-style.

To post a single comment immediately instead of adding it to your pending review, hold **Alt** while submitting (**Post comment**).

Your in-progress comments are saved locally, so you won't lose a thought if you navigate away before submitting.

### When new commits are pushed

Each push to your branch or pull request creates a new build. Argos carries your approvals over from earlier builds of the same branch or pull request (with the same build name), so you don't review the same change twice. A change counts as already approved when its diff has the same [fingerprint](../reliability-and-flakiness/flaky-test-detection.md#how-argos-recognizes-the-same-change) as a change you approved, or when the screenshot file is identical. Argos reads your latest review on those earlier builds, and a dismissed review never carries over.

* **Every change was already approved.** When the new build finishes, Argos approves it on behalf of each previous approver whose approvals cover all of its changes. These reviews are marked as automatic: a badge on the reviewer's avatar explains that the changes were already approved on an earlier build. They count toward the [build status](#how-reviews-decide-the-build-status) like any approval, and don't email the build's subscribers.
* **Only some changes match.** When you open the build, a **Previous approvals detected** dialog offers to **Reapply previous approvals**. It marks the matching changes as approved and takes you to the first change left to review. Submit your review once you've gone through the rest.

Approvals never carry over to builds that run in a [merge queue](../integrations/github-integration.md#merge-queue-support).

### Comment on exactly what changed

Comments are pinned to precisely what they're about:

* On a screenshot, click a point to **pin the comment to that exact spot**, or drag over an area to **comment on a whole region**, like a component or a section.
* In a text-based snapshot, select a **line or a range of lines** to attach the comment to those lines.

The snapshot you're viewing is automatically attached to your comment, and you can detach or reattach it without losing what you've written.

Comments are written in **Markdown** and support:

* **`/` slash commands** for quick formatting.
* **@mentions** to notify a teammate.

![A comment pinned to a specific point on a screenshot](../../.gitbook/assets/review-comment-on-screenshot.png)

### Discuss in threads

Any comment can become a conversation:

* **Reply** to a comment to start a thread.
* **React** with emoji — open the **Add reaction** menu on a comment and pick one.
* **Resolve** a thread once the discussion is settled, and **reopen** it if it comes back up.

### Collaborate in real time

Everything on the build page updates live — comments, replies, reactions, resolutions, and review decisions appear as they happen, with no refresh.

**Presence dots** show who else is on the build and whether they're online, and each teammate's user card shows their role and current local time, so you know who's around before you wait on a review.

Review notifications arrive as a single digest rather than one message per action. To control your own notifications for a build, use the subscribe toggle in the **Activity** section of the sidebar.

![A user card showing a teammate's role, online status, and local time](../../.gitbook/assets/review-presence-user-card.png)

### Reference a screenshot

Each screenshot pane has a **⋮** actions menu — on both the **baseline** and the **changes** — that makes it easy to reference a screenshot in a pull request or share it with a teammate:

* **Copy link** — copy a direct link to the screenshot.
* **Copy embed as Markdown** — copy the screenshot as a Markdown image embed, ready to paste into a PR description or comment.
* **Download** — download the screenshot. For a changed screenshot you can also download the **diff mask** and the **composed changes** (the diff overlaid on the screenshot, without content that only moved).

![The screenshot actions menu with Copy link, Copy embed as Markdown, and Download options](../../.gitbook/assets/screenshot-actions-menu.png)

### Who can review

* Leaving reviews and comments requires a role that can review builds: team **Owners**, **Billing** members and **Members**, or **Contributors** assigned the **Project Reviewer** or **Project Administrator** role. On a personal account, only its owner can review. The build must also be in a reviewable state (changes detected, approved, or rejected).
* On a public project, anyone can view builds, but signed-in visitors who aren't on the team can't review them. To let an outside contributor review the build of a pull request they opened from a fork, invite them to the team with a role that can review.
* Dismissing another person's review requires an administrator-level role.

See [Team members & roles](../account-and-access/team-members-and-roles.md) for the full permission breakdown.

#### Why is Submit review disabled?

Hover the disabled **Submit review** button to see the reason:

| Tooltip                                                | What it means                                                                                                   |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| "You must be a reviewer to approve or reject changes." | Your role on the project can't review builds. See the roles above.                                              |
| "This build was triggered in a merge queue."           | The build ran in a [merge queue](../integrations/github-integration.md#merge-queue-support).                    |
| "Build is auto-approved"                               | The build ran on an [auto-approved branch](../platform-fundamentals/baseline-build.md#auto-approved-branches). |
| "No changes to review"                                 | The build has no changes.                                                                                       |

### Review from the API

Every review and comment action is also available in the [Argos REST API](https://argos-ci.com/docs/api-reference): submit, list, and dismiss reviews; create, read, update, and delete comments and replies; add and remove reactions; and resolve or reopen threads. Because these actions are attributed to a user and checked against that user's project permissions, they require a **personal access token**, or the OAuth token `argos login` stores, rather than a project token. See [Authentication](https://argos-ci.com/docs/api-reference/authentication) for each kind of token. When a coding agent submits the review or posts the comment, Argos also records it in the `agent` field: see [Agent attribution](https://argos-ci.com/docs/api-reference/agent-attribution).

You can also submit reviews from the [Argos CLI](../../sdks-reference/argos-command-line-interface-cli.md#reviewing-and-commenting) with `argos review create`, or let an [AI agent review builds](review-builds-with-ai-agents.md) for you.
