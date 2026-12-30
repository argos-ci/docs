---
description: >-
  Compare the Hobby, Pro, and Enterprise plans, and the features each one
  includes, to find the right Argos pricing for individuals, teams, or
  companies.
---

# Argos pricing plans

Argos offers plans for individuals, teams, and enterprises — from the free Hobby plan to fully custom Enterprise options. For current details, see the [pricing page](https://argos-ci.com/pricing). Price changes are announced in the [changelog](https://argos-ci.com/changelog).

### What each plan includes

Hobby and Pro run the same visual testing product: every way to capture, upload, compare, and review screenshots works on both. Pro adds screenshots beyond the monthly allowance, a team to share the work with, and the features built for that team.

| Feature                                | Hobby                                | Pro                                |
| ---------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- | ----------------------------------------------------------- |
| Price                                | Free, no credit card                          | From $100 / month                                |
| Belongs to                                | Your personal account                         | A team                                |
| Screenshots included                                | 5,000 / month                                | 35,000 / month                                |
| Beyond the included screenshots                                | Uploads pause until the next billing period   | Billed per screenshot, except on [GitHub Marketplace](#pro-plans-on-github-marketplace) |
| Members                                | Only you                                | Unlimited, no per-member fee, with [roles](../account-and-access/team-members-and-roles.md) |
| Projects                                | No limit                                | No limit                                |
| Public and private repositories                                | Yes                                | Yes                                |
| [Projects without a Git repository](../account-and-access/account-management.md#creating-a-project)                                | Yes                                | Yes                                |
| [CI and monitoring build modes](../platform-fundamentals/build-modes.md)                                | Yes                                | Yes                                |
| [Build names](../how-to-guides/ci-pipelines/monorepos-setup.md), [parallel](../how-to-guides/ci-pipelines/parallel-testing-sharding.md) and [subset builds](../how-to-guides/ci-pipelines/subset-builds.md) | Yes | Yes |
| [Approve and reject builds](../review-workflow/review-a-build.md)                                | Yes                                | Yes                                |
| [GitHub](../integrations/github-integration.md) and [GitLab](../integrations/gitlab-integration.md) commit statuses and pull request comments | Yes                                | Yes                                |
| [Flaky test detection](../reliability-and-flakiness/flaky-test-detection.md)                                | Yes                                | Yes                                |
| [Test balancing and Test insights](../test-balancing/README.md) (beta) | Free during the beta | Free during the beta |
| [Webhooks](../integrations/webhooks.md)                                | Yes                                | Yes                                |
| [REST API](https://argos-ci.com/docs/api-reference), [CLI](../../sdks-reference/argos-command-line-interface-cli.md), [MCP server and agent skills](../../agents/README.md)                                | Yes                                | Yes                                |
| [Deployments](../deployments/README.md)                                | Yes                                | Yes                                |
| [Deployment access protection](../deployments/access-protection.md)                                | Public, Standard protection                   | Adds All deployments                                |
| [Custom domains](../deployments/urls-and-domains.md#custom-domain) for deployments                                | No                                | Yes                                |
| [Media share pages](../media/share-links-retention-and-limits.md)                                | Public only, 30-day retention, 50 MB per file | Team-only or public, 1-year retention, 500 MB per file      |
| [Slack](../integrations/slack-integration.md), [Microsoft Teams](../integrations/microsoft-teams-integration.md), [Discord](../integrations/discord-integration.md) and [automations](../automations/README.md) | No | Yes |
| [GitHub SSO](../account-and-access/github-single-sign-on.md) and [SAML SSO](../account-and-access/saml-single-sign-on.md)               | No                                | Paid add-ons                                |

[Enterprise](#enterprise-plan) includes everything in Pro.

### Hobby plan

The Hobby plan is free and belongs to your personal account. You can use it for commercial work, and connect repositories from any GitHub organization, private repositories included.

- **Price**: Free, no credit card required
- **Screenshots included**: 5,000 / month
- **Extra screenshots**: Not available. When you reach the limit, uploads pause until the next billing period.
- **Members**: Only you. A private project on a personal account is visible to you alone.
- **Media sharing**: public share pages, 30-day retention, 50 MB per file

### Pro plan

Designed for teams, with usage-based pricing. Pro includes everything in Hobby, and adds:

- **No hard screenshot limit.** Screenshots beyond the included volume are billed at the per-screenshot rate, so uploads keep going instead of pausing. You can cap the extra cost with [spend management](spend-management.md#manage-your-spend).
- **Team collaboration.** Invite as many members as you want at no extra cost, so several people review and approve builds.
- **Chat notifications and automations.** Connect [Slack](../integrations/slack-integration.md), [Microsoft Teams](../integrations/microsoft-teams-integration.md) or [Discord](../integrations/discord-integration.md), and post build events to channels with [automations](../automations/README.md).
- **Custom domains for deployments.** Serve production [deployments](../deployments/README.md) from a [domain you own](../deployments/urls-and-domains.md#custom-domain). During the Pro trial, custom domains unlock once you add a payment method.
- **Access protection for all deployments.** The [All deployments](../deployments/access-protection.md#all-deployments) mode requires sign-in on the production domain too.
- **Team-only media.** [Media share pages](../media/share-links-retention-and-limits.md) can be restricted to the team, with larger files and longer retention.

Plan details:

- **Starting price**: $100 / month
- **Screenshots included**: 35,000 / month
- **Extra screenshots**:
  - Standard: $0.003 per screenshot
  - Storybook: $0.0015 per screenshot (see [Storybook screenshots](#storybook-screenshots))
- **Optional add-ons** (Stripe subscriptions only):
  - [GitHub SSO](../account-and-access/github-single-sign-on.md): $50 / month
  - [SAML SSO](../account-and-access/saml-single-sign-on.md), with [SCIM provisioning](../account-and-access/scim-provisioning.md): $200 / month
  - Static IP, for GitHub organizations with an [IP allow list](https://docs.github.com/en/organizations/keeping-your-organization-secure/managing-security-settings-for-your-organization/managing-allowed-ip-addresses-for-your-organization): $200 / month. Argos then reaches GitHub from fixed IP addresses, listed in **Settings → Integrations**, that you add to the list.
- **Media sharing**: team-scoped or public share pages, 1-year retention, 500 MB per file

A Pro plan belongs to a team, not to a personal account. You can subscribe with a credit card through [Stripe](how-to-subscribe.md), or through GitHub Marketplace to pay via your GitHub invoice.

#### Pro plans on GitHub Marketplace

GitHub Marketplace plans come in fixed sizes, for GitHub organizations only. They have no extra screenshots: when you reach the plan's limit, uploads pause until the next billing period. The sizes, as listed on [Argos's GitHub Marketplace page](https://github.com/marketplace/argos-ci), which is the reference for these prices:

- **Pro S**: $100 / month, 35,000 screenshots / month
- **Pro M**: $300 / month, 100,000 screenshots / month
- **Pro L**: $500 / month, 150,000 screenshots / month
- **Pro XL**: $1,000 / month, 300,000 screenshots / month

See [Usage & spend management](spend-management.md) for how each billing model handles the limit.

### What counts as a screenshot

Every snapshot Argos stores for a build counts as one screenshot, whether it is an image or a non-image file such as Markdown, JSON or HTML.

[ARIA snapshots](../../sdks-reference/playwright.md#aria-snapshots) (`.aria.yml` files) are the exception: an ARIA snapshot attached to a screenshot is free. The Playwright and Vitest SDKs attach the ARIA snapshot they capture with `ariaSnapshot: true`. To attach one you upload with the CLI, see [Attach an ARIA snapshot to a screenshot](../how-to-guides/visual-coverage/adding-aria-snapshots-manually.md#attach-an-aria-snapshot-to-a-screenshot). An ARIA snapshot on its own, such as one captured with `argosAriaSnapshot()`, counts as one screenshot.

[Playwright traces](../../sdks-reference/playwright.md#automatic-artifacts) are free. The screenshot Playwright takes of a failed test counts as one, for each failed attempt.

[Test reports](../test-balancing/test-reports.md) don't count: they are free during the beta.

[Media uploads](../media/) draw on the same allowance rather than a separate quota: one uploaded image counts as 1 screenshot, and one uploaded video as 25 — a video costs more to store and to serve. Uploading the same file twice is free.

The monthly allowance belongs to the account, your personal account or your team, and covers all of its projects together. See [How usage is counted](spend-management.md#how-usage-is-counted).

#### Storybook screenshots

A screenshot is billed at the Storybook rate when it was captured by:

- `@argos-ci/storybook`, with the Storybook Test Runner or the Vitest plugin.
- `@argos-ci/vitest`, in a test that renders a Storybook story, for example through `@storybook/addon-vitest` or `composeStories()`.

Every other screenshot is billed at the standard rate. That includes screenshots taken with `@argos-ci/playwright`, even of a Storybook and even inside `@storybook/test-runner`, and images you upload with the CLI that no Argos SDK captured, such as Storycap screenshots of a [legacy Storybook](../../quickstart/storybook-quickstart/storybook-legacy-less-than-v8-quickstart.md).

Your plan's included screenshots go to standard screenshots first. Storybook screenshots use what is left, and each screenshot beyond the included volume is billed at its own rate.

### Data retention

Argos keeps your builds, screenshots and diffs with no expiry, on every plan. Once a subscription ends, they stay as long as the team exists.

The exception is an account nobody uses: Argos deletes a team or personal account that isn't on a paid plan after 2 years without a sign-in or a build, with its projects and builds. Argos emails its owners 30 days before, and signing in keeps it.

Media sharing files have their own retention, which depends on your plan: see [Share links, retention and limits](../media/share-links-retention-and-limits.md#retention). For test reports, see [Test reports](../test-balancing/test-reports.md#data-retention).

### Open-source plan

Argos sponsors selected [open-source projects](open-source.md) with free usage, evaluated case by case.

### Enterprise plan

For large organizations with custom requirements: custom screenshot volumes, [SAML single sign-on](../account-and-access/saml-single-sign-on.md) with [SCIM provisioning](../account-and-access/scim-provisioning.md), and [fine-grained access control](../account-and-access/team-members-and-roles.md).

[Contact us](https://argos-ci.com/contact) to design the right plan for your business.
