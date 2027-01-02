---
description: >-
  Review visual changes as a team — request reviewers, comment on the exact
  pixel or line that changed, discuss in threads, and approve or reject in real
  time.
---

# Review a build

When a build detects visual changes, the build page is where your team decides what to do with them. Reviewing a build is collaborative: request the people you need, leave comments pinned to exactly what changed, discuss in threads, and approve or reject — with everything updating in real time.

Every reviewer's decision counts on its own, so a build reflects your whole team's input rather than just the last person to weigh in.

![The build review page with the snapshot list, the baseline and changes panes, and the sidebar about the snapshot](../../.gitbook/assets/review-build-overview.png)

### Open a build

You can open a build from several places:

* The [Builds list](builds-list.md) in your project.
* The [pull request comment](pull-request-comments.md) Argos posts on your PR.
* The [Argos status check](summary-checks.md) on your commit or pull request.

The build opens on its **overview**: its status, what changed, its deployment, its reviewers and its activity. Select **Review changes**, or press `↵`, to go through the snapshots. To come back to the overview, select the home button above the snapshot list.

The build page shows each screenshot with its **baseline** (the reference) next to the **changes** (the new screenshot), and highlights the visual diff between them. See [How Argos detects visual differences](../platform-fundamentals/how-argos-detects-visual-differences.md) for how the diff is computed, and use [Tags](tags.md) or the [Language filter](tags.md#filter-by-language) to narrow the screenshot list down to what you care about.

### Find the details of a build

The **Context** card of the overview says what the build ran on and what it was compared to: the framework, the browsers, the viewports and the color schemes of its snapshots, its branch, and the branch and the number of its [baseline build](../platform-fundamentals/baseline-build.md).

Select **More details** at the bottom of the card to see the rest:

* **Created**, **Completed** and **Processed**: when the build started, when its upload finished and when Argos finished comparing it, with how long each step took.
* **Name** and **Mode**: its [build name](../how-to-guides/ci-pipelines/monorepos-setup.md) and its [build mode](../platform-fundamentals/build-modes.md).
* **Pull request**, **Base commit** and **Changes commit**: the code the build compares. **Base branch** is there too when Argos can tell where it comes from, such as the pull request or the project settings.
* **Tests status**: whether your tests passed, when your SDK reports it.
* **Baseline eligibility**: whether the next builds can be [compared to this one](../platform-fundamentals/baseline-build.md#check-whether-a-build-can-be-a-baseline), and why not.
* **Total screenshots**, and the shards of a [parallel build](../how-to-guides/ci-pipelines/parallel-testing-sharding.md).

![The Context card of a build with More details open](../../.gitbook/assets/review-build-details.png)

Argos remembers whether you left **More details** open.

A build that is still running, failed or expired has no overview. Its details are in the **Info** tab, next to its **Snapshots** tab.

### Snapshot statuses

Each snapshot of a build has a status, and the snapshot list groups snapshots by status. The **Status** column gives the value the [CLI](../../sdks-reference/argos-command-line-interface-cli.md#inspecting-builds-and-tests) and the [API](https://argos-ci.com/docs/api-reference) return.

| Group in the list              | Status         | What it means                                                                                                               | Needs a review                 |
| ------------------------------ | -------------- | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| **Framework test failures**    | `failure`      | A screenshot your test framework took when a test failed on its last attempt, to help you debug it.                         | No                             |
| **Framework retried failures** | `retryFailure` | A failure screenshot of an attempt the framework then retried.                                                              | No                             |
| **Changed**                    | `changed`      | The snapshot differs from its baseline.                                                                                     | Yes                            |
| **Added**                      | `added`        | The baseline has no snapshot with this name.                                                                                | Yes                            |
| **Removed**                    | `removed`      | The baseline has a snapshot with this name, but this build didn't upload it.                                                | Yes, except in a subset build  |
| **Ignored**                    | `ignored`      | The snapshot differs from its baseline, but you [ignored that change](../reliability-and-flakiness/ignored-changes.md).     | No                             |
| **Unchanged**                  | `unchanged`    | The snapshot matches its baseline.                                                                                          | No                             |

While Argos is still comparing a snapshot, the CLI and the API report it as `pending`.

A build concludes with **Changes detected**, and waits for a review, when at least one snapshot is changed, added, or removed. The other statuses never ask for one. A [subset build](../how-to-guides/ci-pipelines/subset-builds.md) runs only part of your tests, so a missing snapshot may come from a test that didn't run: it lists removed snapshots under **Skipped**, and they don't count as changes.

#### Jump to a status

The button above the snapshot list, such as **10 snapshots**, counts the snapshots of the build. Select it to see how many have each status, and to jump to the first one of a status.

![The menu that counts the snapshots of each status, with the key that jumps to it](../../.gitbook/assets/review-status-menu.png)

The keys `1` to `7` do the same without opening the menu. See [Keyboard shortcuts](#keyboard-shortcuts).

#### Added and removed snapshots

An added snapshot has nothing to compare with: the baseline pane says **New screenshot**, and the changes pane shows the snapshot. A removed snapshot is the reverse: the baseline pane shows it, and the changes pane says **Removed screenshot**.

Both are changes, approved with the rest of the build. Once the build serves as a baseline, the added snapshot is the baseline of its name, and the removed one is no longer part of the baseline.

In an [orphan build](../platform-fundamentals/baseline-build.md#orphan-builds), Argos has no baseline at all, so every snapshot is added.

### Choose how the snapshot list is shown

The **Display options** button, next to the filter button above the snapshot list, changes how the snapshot list is laid out. Your choices are kept in your browser and apply to every build.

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

#### Approve a whole group

Every group with changes to review has an approve button in its header, next to its count. It marks all of them as accepted at once: every added snapshot, or every change of one test.

Press `⇧` `Y` to do the same for the group of the snapshot you are reviewing.

* **Only what the list shows is accepted.** Search or [filter](tags.md) the list first to accept part of a group.
* **A rejected snapshot stays rejected.** The button then accepts the ones left to review.
* **It can be undone.** Select **Undo** in the message that confirms it, or press `⌘` `Z` (`Ctrl` `Z` on Windows and Linux), to take the whole group back.

When the list is not grouped by status, an accepted group keeps its place: select its button again to remove the marks.

These are the same marks as the ones you make [one change at a time](#accept-or-reject-each-change): nothing is approved until you submit your review.

### Compare baseline and changes

#### Choose a view

The view menu, at the top right of the snapshot, is named after the current view. It offers:

* **Side by side**, the default: the baseline and the changes next to each other. Zoom and pan stay in sync between the two.
* **Baseline** or **Changes**: one side alone.
* **Onion skin**: the changes laid over the baseline, with a slider to fade from one to the other.
* **Swipe**: both sides in one frame, with a handle to drag across.

**Onion skin** and **Swipe** need a screenshot on both sides, so they are unavailable for an added or a removed snapshot and for a text file.

![The view menu, with the key of each view](../../.gitbook/assets/review-view-menu.png)

#### Adjust the display

The **Display settings** button, next to the view menu, holds what you set once and rarely change:

* **Fit to screen**: fit the screenshot to the pane, or show it at full size.
* **ARIA snapshot**: show the accessibility tree in place of the screenshot, when the snapshot has an [ARIA snapshot](../how-to-guides/visual-coverage/adding-aria-snapshots-manually.md).
* **Comments**: show or hide the comments pinned to the screenshot.
* **Changes overlay**: the color and the opacity of the overlay.

![The display settings: fit to screen, comments, and the color and opacity of the changes overlay](../../.gitbook/assets/review-display-settings.png)

#### Find what changed

The bar under the snapshot starts with the tools that point at the changes:

* **Changes overlay**: highlight the pixels that changed or, in a text, the [words that changed](../platform-fundamentals/how-argos-detects-visual-differences.md#changed-words).
* **Layout shift**: when content moved, line up the two screenshots so it sits side by side. See [Layout shifts](../platform-fundamentals/how-argos-detects-visual-differences.md#layout-shifts).
* **Previous change**, **Highlight changes** and **Next change**: go from one change to the next, or flash them all.

The rest of the bar is for your verdict: comment, ignore the change, reject it or accept it.

### Read the screenshot description

When a test gives a screenshot a description, it appears at the top of the right sidebar, in a **Description** panel. Line breaks are kept, and URLs and `#123` references to your repository are linked.

To add one, pass the `description` option to the screenshot function of [Playwright](../../sdks-reference/playwright.md#api-overview), [Puppeteer](../../sdks-reference/puppeteer.md#api-overview), [Cypress](../../sdks-reference/cypress.md#api-overview) or [Vitest](../../sdks-reference/vitest.md#api-overview), or set `description` in the [screenshot metadata](../../sdks-reference/screenshot-metadata.md#description) of a CLI upload.

### Review similar changes together

When the same change shows up in several screenshots of a build, Argos groups them in the screenshot list while it is [grouped by status](#choose-how-the-snapshot-list-is-shown). Diffs with the same [fingerprint](../reliability-and-flakiness/flaky-test-detection.md#how-argos-recognizes-the-same-change) share one row, with an **N similar** button that counts the other screenshots in the group.

* While the group is collapsed, accepting or rejecting the row applies to every screenshot in it.
* Expand the group with the **N similar** button or `G` to see each screenshot and review them one by one.

To accept everything in a section of the list, similar or not, see [Approve a whole group](#approve-a-whole-group).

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
| `1`               | Go to the first test failure                  |
| `2`               | Go to the first changed snapshot              |
| `3` / `4`         | Go to the first added / removed snapshot      |
| `5`               | Go to the first unchanged snapshot            |
| `6`               | Go to the first retried failure               |
| `7`               | Go to the first ignored snapshot              |
| `S`               | Toggle side-by-side view                      |
| `O` / `W`         | Show the onion skin / swipe view              |
| `D`               | Toggle the changes overlay                    |
| `⇧` `D`           | Toggle the layout shift view                  |
| `H`               | Highlight the changed regions                 |
| `J` / `K`         | Go to the previous / next change              |
| `G`               | Expand or collapse a group of similar changes |
| `Space`           | Toggle fit to screen                          |
| `L`               | Toggle the ARIA snapshot                      |
| `Y` / `N`         | Mark a change as accepted / rejected          |
| `⇧` `Y`           | Mark a whole group as accepted                |
| `⌘` `Z`           | Undo the last mark                            |
| `I`               | Ignore a flaky change                         |
| `C`               | Toggle the comment tool                       |
| `↵`               | Start the review from the overview            |

### Review on a phone

Argos works on phones. Open a build from the pull request comment, a notification or a link a teammate sent, and on a phone the build page switches to a review screen made for touch. Your verdict counts the same as one given from a computer.

![The review screen on a phone, the snapshot list and the Details sheet](../../.gitbook/assets/review-on-a-phone.png)

The screenshot takes the screen, with the strip that locates the changes on its left. One row of buttons below it follows the order a change is checked:

* **Comment** — arms the comment tool: the next tap on the screenshot pins a comment there.
* **Next change** — says how many changes the snapshot has, then zooms to each one in turn and shows which one is on screen, such as `2 / 9`.
* **Changes overlay** — shows or hides the red overlay of changed pixels.
* **Other side** — shows the other side while you hold it, then goes back when you let go.
* **Reject** and **Accept** — mark the change. A mark fills its button solid, and a stamp flashes over the screenshot because accepting moves straight to the next snapshot.

On the screenshot itself:

* Tap the left or right edge to go to the previous or next snapshot.
* Pinch to zoom, and double tap or press the fit button to fit the screenshot again.
* The side menu in the bottom left corner switches between **Baseline**, **Changes**, **Swipe** and **Onion skin** (the last two when the snapshot has both sides).

The rest opens as sheets. Drag a sheet by its handle to resize it or close it:

* Tap the snapshot's name in the header for the **snapshot list**: search, status chips that scroll to their group, the review progress of each group with a button that [approves the whole group](#approve-a-whole-group), and **Submit review** pinned at the bottom. The list opens large and goes full screen when you drag it up or tap its handle.
* Tap the info button for **Details**, with **Snapshot**, **Build** and **Activity** tabs: the snapshot's metadata and variants, **Ignore change**, the build, and the comments. The comment form shows **Post comment** and **Add to review** buttons, since a phone has no `Alt` key.
* **Submit your review** shows your progress by verdict, a summary field and the **Comment**, **Reject** and **Approve** buttons, as on a computer.

On the build overview, **Submit review** sits beside **Review changes** at the bottom of the screen, so you can rule on a build without opening a snapshot.

The phone layout applies under 768px wide, and to a phone held in landscape. Tablets keep the desktop layout. The other pages of the app are laid out for phones too: builds, snapshots, analytics, settings and team pages fit the screen, each breadcrumb opens its menu with one tap, and wide tables scroll inside their box.

{% hint style="info" %}
A few tools stay on a computer: side-by-side view, the overlay color and opacity, the zoom buttons, the image actions (copy link, Markdown embed, download), and journeys. A snapshot's page and a shared media show their desktop layout, scaled to the width of the phone.
{% endhint %}

### Request reviewers

Use the **Reviewers** section to request the people you want to weigh in. It is on the [overview](#open-a-build) of the build: while you go through the snapshots, select the home button above the snapshot list to come back to it.

1. In the **Reviewers** section, click the **+** button (**Add reviewer**).
2. Search for and select one or more project members.

You can request several reviewers, add or remove them at any time, and each reviewer's verdict is tracked **individually** — a new review never overwrites someone else's.

![Requesting reviewers from the Reviewers section of the build overview](../../.gitbook/assets/review-request-reviewers.png)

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

Select **Submit review** in the build header and choose one of three actions:

* **Comment** — submit feedback without approving or rejecting.
* **Reject** — reject the changes.
* **Approve** — approve the changes so the build can be merged.

Add an optional summary in the **Add review summary…** field, written in Markdown. A summary is **required** when you submit a neutral **Comment** review.

![The review popover with the review summary field and Comment, Reject, and Approve actions](../../.gitbook/assets/review-popover.png)

As you work through a build, the **Submit review** button counts the changes you've reviewed so far, such as **2/8**. Hover it to see how many you rejected.

#### Accept or reject each change

While you go through a build, mark each change as accepted (`Y`) or rejected (`N`), or [accept a whole group](#approve-a-whole-group) at once. Marked changes move to the **Accepted** and **Rejected** groups of the snapshot list, and the **Submit review** button counts them. A mark only records your decision on that change: it doesn't change the build's status.

Your marks are saved with your review when you submit it:

* The review popover selects **Reject** when you marked a change as rejected, and **Approve** otherwise.
* **Approve** records the changes you didn't mark as accepted. A change you marked as rejected stays rejected in your review.

Argos uses the changes you accepted to [carry your approvals over](#when-new-commits-are-pushed) to the next builds.

#### What approving and rejecting do

Approval is per build: a build is approved or rejected as a whole, never screenshot by screenshot. The reviews of the build [decide its status](#how-reviews-decide-the-build-status):

* **An approved build** passes its commit status, and can serve as a [baseline](../platform-fundamentals/baseline-build.md#when-the-baseline-must-be-approved). The baseline is the whole build: every snapshot it uploaded, including a change you marked as rejected.
* **A rejected build** fails its commit status, and can't be a baseline while the rejection stands.

Approving a build doesn't change the comparisons of builds that already ran. For the next builds, it depends on the [build mode](../platform-fundamentals/build-modes.md):

* **In CI mode**, a pull request is compared with a build of your baseline branch, usually an [auto-approved build](../platform-fundamentals/baseline-build.md#auto-approved-builds). It's the build of the commit your branch started from or, on GitHub Actions `pull_request` events, of the latest commit of the base branch. Approving a pull request build doesn't change the baseline of other pull requests: the baseline moves forward when the merged code runs on your baseline branch.
* **In Monitoring mode**, the latest approved build is the baseline, so approving a build makes it the baseline of the next builds with the same name.

#### Draft reviews

You don't have to publish each comment as you go. By default, the comments you add while reviewing are gathered into a **pending review** that stays private to you — each shows a **Pending** badge noting "Only you can see this. It becomes visible when you submit your review." When you submit, all of them are published at once and your reviewers are notified together — GitHub-style.

To post a single comment immediately instead of adding it to your pending review, hold **Alt** while submitting (**Post comment**).

Your in-progress comments are saved locally, so you won't lose a thought if you navigate away before submitting.

### When new commits are pushed

Each push to your branch or pull request creates a new build. Argos carries your approvals over from earlier builds of the same branch or pull request (with the same build name), so you don't review the same change twice. This also works after a rebase or a force-push. A change counts as already approved when its diff has the same [fingerprint](../reliability-and-flakiness/flaky-test-detection.md#how-argos-recognizes-the-same-change) as a change you approved, or when the screenshot file is identical. Argos reads your latest review on those earlier builds, and a dismissed review never carries over.

* **Every change was already approved.** When the new build finishes, Argos approves it on behalf of each previous approver whose approvals cover all of its changes. These reviews are marked as automatic: a badge on the reviewer's avatar explains that the changes were already approved on an earlier build. They count toward the [build status](#how-reviews-decide-the-build-status) like any approval, and don't email the build's subscribers.
* **Only some changes match.** When you open the build, a **Previous approvals detected** dialog offers to **Reapply previous approvals**. It marks the matching changes as approved and takes you to the first change left to review. Submit your review once you've gone through the rest.

Approvals never carry over to builds that run in a [merge queue](../integrations/github-integration.md#merge-queue-support).

A second build with the same name on the same commit works the same way: your approvals carry over, and its status replaces the first build's on the commit.

{% hint style="warning" %}
If the second build is a [subset build](../how-to-guides/ci-pipelines/subset-builds.md), the check can pass while a change in the first build still waits for a review: the status only covers the screenshots the second build uploaded.
{% endhint %}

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

Review notifications arrive as a single digest rather than one message per action. To control your own notifications for a build, use the subscribe toggle in the **Activity** section of its overview.

![A user card showing a teammate's role, online status, and local time](../../.gitbook/assets/review-presence-user-card.png)

### Reference a screenshot

Each screenshot pane has a **⋮** actions menu — on both the **baseline** and the **changes** — that makes it easy to reference a screenshot in a pull request or share it with a teammate:

* **Copy link** — copy the URL of the image file. Anyone with it can open the image without signing in, even on a private project. To share the build, copy the URL of the page instead: see [Project visibility](../account-and-access/account-management.md#project-visibility).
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
| "Build is auto-approved"                               | The build is an [auto-approved build](../platform-fundamentals/baseline-build.md#auto-approved-builds).        |
| "No changes to review"                                 | The build has no changes.                                                                                       |

### Review from the API

Every review and comment action is also available in the [Argos REST API](https://argos-ci.com/docs/api-reference): submit, list, and dismiss reviews; create, read, update, and delete comments and replies; add and remove reactions; and resolve or reopen threads. Because these actions are attributed to a user and checked against that user's project permissions, they require a **personal API key**, or the OAuth token `argos login` stores, rather than a project API key. See [Authentication](https://argos-ci.com/docs/api-reference/authentication) for each kind of API key and token. When a coding agent submits the review or posts the comment, Argos also records it in the `agent` field: see [Agent attribution](https://argos-ci.com/docs/api-reference/agent-attribution).

You can also submit reviews from the [Argos CLI](../../sdks-reference/argos-command-line-interface-cli.md#reviewing-and-commenting) with `argos review create`, or let an [AI agent review builds](review-builds-with-ai-agents.md) for you.
