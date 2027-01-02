---
description: >-
  Every tool the Argos MCP server exposes to AI agents: its name, what it does,
  whether it reads or changes data, and the OAuth scope it needs.
---

# MCP server tools

The [Argos MCP server](mcp-server.md) exposes 123 tools. Each tool is an operation of the [Argos REST API](https://argos-ci.com/docs/api-reference) that a personal API key or an OAuth token can call, named after the operation's `operationId`, with the same parameters and permissions. Operations only a project API key can call, such as uploading a build, are not tools.

{% hint style="info" %}
This list is generated from the [OpenAPI specification](https://api.argos-ci.com/v2/openapi.yaml), which marks every operation exposed as a tool with `x-gitbook-mcp: true`. Select a tool to see its parameters and response in the API reference.
{% endhint %}

Each table lists:

- **Tool**: the name your agent calls.
- **Description**: what the tool does.
- **Type**: **Read** tools only read data. **Write** tools change it. **Destructive** tools delete something or do what can't be undone, such as sending invites. MCP clients receive this as the tool's `readOnlyHint` and `destructiveHint` annotations.
- **Scope**: the OAuth scope the tool needs. A scope only narrows what your role in the team allows, never widens it. A [personal API key](mcp-server.md#personal-api-key) isn't restricted by scope.

## Visual testing

### Builds

| Tool                                                                                                                                                        | Description                      | Type        | Scope            |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | ----------- | ---------------- |
| [`listBuilds`](https://argos-ci.com/docs/api-reference/reference/visual-testing/builds#get-projects-owner-project-builds)                                   | List a project's builds          | Read        | `projects:read`  |
| [`getBuild`](https://argos-ci.com/docs/api-reference/reference/visual-testing/builds#get-projects-owner-project-builds-buildnumber)                         | Get a build                      | Read        | `projects:read`  |
| [`getBuildSummary`](https://argos-ci.com/docs/api-reference/reference/visual-testing/builds#get-projects-owner-project-builds-buildnumber-summary)          | Get a compact summary of a build | Read        | `projects:read`  |
| [`listBuildDiffs`](https://argos-ci.com/docs/api-reference/reference/visual-testing/builds#get-projects-owner-project-builds-buildnumber-diffs)             | List a build's screenshot diffs  | Read        | `projects:read`  |
| [`subscribeBuild`](https://argos-ci.com/docs/api-reference/reference/visual-testing/builds#post-projects-owner-project-builds-buildnumber-subscription)     | Subscribe to a build             | Write       | `comments:write` |
| [`unsubscribeBuild`](https://argos-ci.com/docs/api-reference/reference/visual-testing/builds#delete-projects-owner-project-builds-buildnumber-subscription) | Unsubscribe from a build         | Destructive | `comments:write` |

### Reviews

| Tool                                                                                                                                                                             | Description                                | Type        | Scope            |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | ----------- | ---------------- |
| [`listReviews`](https://argos-ci.com/docs/api-reference/reference/visual-testing/reviews#get-projects-owner-project-builds-buildnumber-reviews)                                  | List the reviews submitted on a build      | Read        | `projects:read`  |
| [`createReview`](https://argos-ci.com/docs/api-reference/reference/visual-testing/reviews#post-projects-owner-project-builds-buildnumber-reviews)                                | Create a review on a build                 | Write       | `reviews:write`  |
| [`listBuildReviewers`](https://argos-ci.com/docs/api-reference/reference/visual-testing/reviews#get-projects-owner-project-builds-buildnumber-reviewers)                         | List a build's requested reviewers         | Read        | `projects:read`  |
| [`addBuildReviewers`](https://argos-ci.com/docs/api-reference/reference/visual-testing/reviews#post-projects-owner-project-builds-buildnumber-reviewers)                         | Request reviewers on a build               | Write       | `reviews:write`  |
| [`removeBuildReviewers`](https://argos-ci.com/docs/api-reference/reference/visual-testing/reviews#delete-projects-owner-project-builds-buildnumber-reviewers)                    | Cancel review requests on a build          | Destructive | `reviews:write`  |
| [`dismissReview`](https://argos-ci.com/docs/api-reference/reference/visual-testing/reviews#post-projects-owner-project-builds-buildnumber-reviews-reviewid-dismiss)              | Dismiss a submitted review on a build      | Destructive | `reviews:write`  |
| [`listBuildExplanations`](https://argos-ci.com/docs/api-reference/reference/visual-testing/reviews#get-projects-owner-project-builds-buildnumber-explanations)                   | List the explanations of a build's changes | Read        | `projects:read`  |
| [`createBuildExplanation`](https://argos-ci.com/docs/api-reference/reference/visual-testing/reviews#post-projects-owner-project-builds-buildnumber-explanations)                 | Explain changes of a build                 | Write       | `comments:write` |
| [`updateBuildExplanation`](https://argos-ci.com/docs/api-reference/reference/visual-testing/reviews#patch-projects-owner-project-builds-buildnumber-explanations-explanationid)  | Update an explanation of a build's changes | Write       | `comments:write` |
| [`deleteBuildExplanation`](https://argos-ci.com/docs/api-reference/reference/visual-testing/reviews#delete-projects-owner-project-builds-buildnumber-explanations-explanationid) | Delete an explanation of a build's changes | Destructive | `comments:write` |

### Snapshot tests

| Tool                                                                                                                                                         | Description                                   | Type        | Scope            |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------- | ----------- | ---------------- |
| [`ignoreChange`](https://argos-ci.com/docs/api-reference/reference/visual-testing/snapshot-tests#post-projects-owner-project-changes-changeid-ignore)        | Ignore a change of a snapshot test            | Write       | `reviews:write`  |
| [`unignoreChange`](https://argos-ci.com/docs/api-reference/reference/visual-testing/snapshot-tests#post-projects-owner-project-changes-changeid-unignore)    | Unignore a change of a snapshot test          | Write       | `reviews:write`  |
| [`subscribeTest`](https://argos-ci.com/docs/api-reference/reference/visual-testing/snapshot-tests#post-projects-owner-project-tests-testid-subscription)     | Subscribe to a snapshot test                  | Write       | `comments:write` |
| [`unsubscribeTest`](https://argos-ci.com/docs/api-reference/reference/visual-testing/snapshot-tests#delete-projects-owner-project-tests-testid-subscription) | Unsubscribe from a snapshot test              | Destructive | `comments:write` |
| [`listTests`](https://argos-ci.com/docs/api-reference/reference/visual-testing/snapshot-tests#get-projects-owner-project-tests)                              | List a project's snapshot tests               | Read        | `projects:read`  |
| [`listIgnoredChanges`](https://argos-ci.com/docs/api-reference/reference/visual-testing/snapshot-tests#get-projects-owner-project-ignored-changes)           | List a project's ignored changes              | Read        | `projects:read`  |
| [`getTest`](https://argos-ci.com/docs/api-reference/reference/visual-testing/snapshot-tests#get-projects-owner-project-tests-testid)                         | Get a snapshot test and its flakiness metrics | Read        | `projects:read`  |
| [`listTestChanges`](https://argos-ci.com/docs/api-reference/reference/visual-testing/snapshot-tests#get-projects-owner-project-tests-testid-changes)         | List a snapshot test's changes                | Read        | `projects:read`  |
| [`resolveTest`](https://argos-ci.com/docs/api-reference/reference/visual-testing/snapshot-tests#post-projects-owner-project-tests-testid-resolve)            | Resolve a snapshot test                       | Destructive | `reviews:write`  |
| [`unresolveTest`](https://argos-ci.com/docs/api-reference/reference/visual-testing/snapshot-tests#post-projects-owner-project-tests-testid-unresolve)        | Unresolve a snapshot test                     | Write       | `reviews:write`  |

### Comments

| Tool                                                                                                                                                                                          | Description                                                     | Type        | Scope            |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | ----------- | ---------------- |
| [`listMediaComments`](https://argos-ci.com/docs/api-reference/reference/visual-testing/comments#get-media-mediaid-comments)                                                                   | List the comments on a media                                    | Read        | `comments:read`  |
| [`createMediaComment`](https://argos-ci.com/docs/api-reference/reference/visual-testing/comments#post-media-mediaid-comments)                                                                 | Post a comment (or reply) on a media                            | Write       | `comments:write` |
| [`getMediaComment`](https://argos-ci.com/docs/api-reference/reference/visual-testing/comments#get-media-mediaid-comments-commentid)                                                           | Get a single comment on a media                                 | Read        | `comments:read`  |
| [`updateMediaComment`](https://argos-ci.com/docs/api-reference/reference/visual-testing/comments#patch-media-mediaid-comments-commentid)                                                      | Update a comment on a media                                     | Write       | `comments:write` |
| [`deleteMediaComment`](https://argos-ci.com/docs/api-reference/reference/visual-testing/comments#delete-media-mediaid-comments-commentid)                                                     | Delete a comment on a media                                     | Destructive | `comments:write` |
| [`addMediaCommentReaction`](https://argos-ci.com/docs/api-reference/reference/visual-testing/comments#post-media-mediaid-comments-commentid-reactions)                                        | Add an emoji reaction to a comment on a media                   | Write       | `comments:write` |
| [`removeMediaCommentReaction`](https://argos-ci.com/docs/api-reference/reference/visual-testing/comments#delete-media-mediaid-comments-commentid-reactions)                                   | Remove an emoji reaction from a comment on a media              | Destructive | `comments:write` |
| [`resolveMediaCommentThread`](https://argos-ci.com/docs/api-reference/reference/visual-testing/comments#post-media-mediaid-comments-commentid-resolve)                                        | Mark a media comment thread as resolved                         | Write       | `comments:write` |
| [`unresolveMediaCommentThread`](https://argos-ci.com/docs/api-reference/reference/visual-testing/comments#post-media-mediaid-comments-commentid-unresolve)                                    | Reopen a resolved media comment thread                          | Write       | `comments:write` |
| [`subscribeMediaCommentThread`](https://argos-ci.com/docs/api-reference/reference/visual-testing/comments#post-media-mediaid-comments-commentid-subscription)                                 | Subscribe to a media comment thread's notifications             | Write       | `comments:write` |
| [`unsubscribeMediaCommentThread`](https://argos-ci.com/docs/api-reference/reference/visual-testing/comments#delete-media-mediaid-comments-commentid-subscription)                             | Unsubscribe from a media comment thread's notifications         | Destructive | `comments:write` |
| [`listBuildComments`](https://argos-ci.com/docs/api-reference/reference/visual-testing/comments#get-projects-owner-project-builds-buildnumber-comments)                                       | List the comments on a build                                    | Read        | `comments:read`  |
| [`createBuildComment`](https://argos-ci.com/docs/api-reference/reference/visual-testing/comments#post-projects-owner-project-builds-buildnumber-comments)                                     | Post a comment (or reply) on a build                            | Write       | `comments:write` |
| [`getBuildComment`](https://argos-ci.com/docs/api-reference/reference/visual-testing/comments#get-projects-owner-project-builds-buildnumber-comments-commentid)                               | Get a single comment on a build                                 | Read        | `comments:read`  |
| [`updateBuildComment`](https://argos-ci.com/docs/api-reference/reference/visual-testing/comments#patch-projects-owner-project-builds-buildnumber-comments-commentid)                          | Update a comment on a build                                     | Write       | `comments:write` |
| [`deleteBuildComment`](https://argos-ci.com/docs/api-reference/reference/visual-testing/comments#delete-projects-owner-project-builds-buildnumber-comments-commentid)                         | Delete a comment on a build                                     | Destructive | `comments:write` |
| [`addBuildCommentReaction`](https://argos-ci.com/docs/api-reference/reference/visual-testing/comments#post-projects-owner-project-builds-buildnumber-comments-commentid-reactions)            | Add an emoji reaction to a comment on a build                   | Write       | `comments:write` |
| [`removeBuildCommentReaction`](https://argos-ci.com/docs/api-reference/reference/visual-testing/comments#delete-projects-owner-project-builds-buildnumber-comments-commentid-reactions)       | Remove an emoji reaction from a comment on a build              | Destructive | `comments:write` |
| [`resolveBuildCommentThread`](https://argos-ci.com/docs/api-reference/reference/visual-testing/comments#post-projects-owner-project-builds-buildnumber-comments-commentid-resolve)            | Mark a build comment thread as resolved                         | Write       | `comments:write` |
| [`unresolveBuildCommentThread`](https://argos-ci.com/docs/api-reference/reference/visual-testing/comments#post-projects-owner-project-builds-buildnumber-comments-commentid-unresolve)        | Reopen a resolved build comment thread                          | Write       | `comments:write` |
| [`subscribeBuildCommentThread`](https://argos-ci.com/docs/api-reference/reference/visual-testing/comments#post-projects-owner-project-builds-buildnumber-comments-commentid-subscription)     | Subscribe to a build comment thread's notifications             | Write       | `comments:write` |
| [`unsubscribeBuildCommentThread`](https://argos-ci.com/docs/api-reference/reference/visual-testing/comments#delete-projects-owner-project-builds-buildnumber-comments-commentid-subscription) | Unsubscribe from a build comment thread's notifications         | Destructive | `comments:write` |
| [`listTestComments`](https://argos-ci.com/docs/api-reference/reference/visual-testing/comments#get-projects-owner-project-tests-testid-comments)                                              | List the comments on a snapshot test                            | Read        | `comments:read`  |
| [`createTestComment`](https://argos-ci.com/docs/api-reference/reference/visual-testing/comments#post-projects-owner-project-tests-testid-comments)                                            | Post a comment (or reply) on a snapshot test                    | Write       | `comments:write` |
| [`getTestComment`](https://argos-ci.com/docs/api-reference/reference/visual-testing/comments#get-projects-owner-project-tests-testid-comments-commentid)                                      | Get a single comment on a snapshot test                         | Read        | `comments:read`  |
| [`updateTestComment`](https://argos-ci.com/docs/api-reference/reference/visual-testing/comments#patch-projects-owner-project-tests-testid-comments-commentid)                                 | Update a comment on a snapshot test                             | Write       | `comments:write` |
| [`deleteTestComment`](https://argos-ci.com/docs/api-reference/reference/visual-testing/comments#delete-projects-owner-project-tests-testid-comments-commentid)                                | Delete a comment on a snapshot test                             | Destructive | `comments:write` |
| [`addTestCommentReaction`](https://argos-ci.com/docs/api-reference/reference/visual-testing/comments#post-projects-owner-project-tests-testid-comments-commentid-reactions)                   | Add an emoji reaction to a comment on a snapshot test           | Write       | `comments:write` |
| [`removeTestCommentReaction`](https://argos-ci.com/docs/api-reference/reference/visual-testing/comments#delete-projects-owner-project-tests-testid-comments-commentid-reactions)              | Remove an emoji reaction from a comment on a snapshot test      | Destructive | `comments:write` |
| [`resolveTestCommentThread`](https://argos-ci.com/docs/api-reference/reference/visual-testing/comments#post-projects-owner-project-tests-testid-comments-commentid-resolve)                   | Mark a snapshot test comment thread as resolved                 | Write       | `comments:write` |
| [`unresolveTestCommentThread`](https://argos-ci.com/docs/api-reference/reference/visual-testing/comments#post-projects-owner-project-tests-testid-comments-commentid-unresolve)               | Reopen a resolved snapshot test comment thread                  | Write       | `comments:write` |
| [`subscribeTestCommentThread`](https://argos-ci.com/docs/api-reference/reference/visual-testing/comments#post-projects-owner-project-tests-testid-comments-commentid-subscription)            | Subscribe to a snapshot test comment thread's notifications     | Write       | `comments:write` |
| [`unsubscribeTestCommentThread`](https://argos-ci.com/docs/api-reference/reference/visual-testing/comments#delete-projects-owner-project-tests-testid-comments-commentid-subscription)        | Unsubscribe from a snapshot test comment thread's notifications | Destructive | `comments:write` |

## Projects & teams

### Projects

| Tool                                                                                                                                                          | Description                             | Type        | Scope            |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | ----------- | ---------------- |
| [`listProjects`](https://argos-ci.com/docs/api-reference/reference/projects-and-teams/projects#get-accounts-accountslug-projects)                             | List an account's projects              | Read        | `projects:read`  |
| [`createProject`](https://argos-ci.com/docs/api-reference/reference/projects-and-teams/projects#post-projects)                                                | Create a project                        | Write       | `projects:write` |
| [`getProject`](https://argos-ci.com/docs/api-reference/reference/projects-and-teams/projects#get-projects-owner-project)                                      | Get a project                           | Read        | `projects:read`  |
| [`updateProject`](https://argos-ci.com/docs/api-reference/reference/projects-and-teams/projects#patch-projects-owner-project)                                 | Update a project                        | Write       | `projects:write` |
| [`listProjectContributors`](https://argos-ci.com/docs/api-reference/reference/projects-and-teams/projects#get-projects-owner-project-contributors)            | List a project's contributors           | Read        | `projects:read`  |
| [`setProjectContributor`](https://argos-ci.com/docs/api-reference/reference/projects-and-teams/projects#put-projects-owner-project-contributors-userid)       | Grant a contributor access to a project | Write       | `projects:write` |
| [`removeProjectContributor`](https://argos-ci.com/docs/api-reference/reference/projects-and-teams/projects#delete-projects-owner-project-contributors-userid) | Revoke a contributor's access           | Destructive | `projects:write` |
| [`transferProject`](https://argos-ci.com/docs/api-reference/reference/projects-and-teams/projects#post-projects-owner-project-transfer)                       | Transfer a project                      | Destructive | `projects:write` |

### API keys

| Tool                                                                                                                                                            | Description                                   | Type        | Scope            |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- | ----------- | ---------------- |
| [`listAccountProjectTokens`](https://argos-ci.com/docs/api-reference/reference/projects-and-teams/api-keys#get-accounts-accountslug-project-tokens)             | List an account's project API keys            | Read        | `account:admin`  |
| [`createAccountProjectToken`](https://argos-ci.com/docs/api-reference/reference/projects-and-teams/api-keys#post-accounts-accountslug-project-tokens)           | Create a project API key for several projects | Write       | `account:admin`  |
| [`deleteAccountProjectToken`](https://argos-ci.com/docs/api-reference/reference/projects-and-teams/api-keys#delete-accounts-accountslug-project-tokens-tokenid) | Revoke a project API key of an account        | Destructive | `account:admin`  |
| [`listProjectTokens`](https://argos-ci.com/docs/api-reference/reference/projects-and-teams/api-keys#get-projects-owner-project-tokens)                          | List a project's API keys                     | Read        | `projects:read`  |
| [`createProjectToken`](https://argos-ci.com/docs/api-reference/reference/projects-and-teams/api-keys#post-projects-owner-project-tokens)                        | Create a project API key                      | Write       | `projects:write` |
| [`deleteProjectToken`](https://argos-ci.com/docs/api-reference/reference/projects-and-teams/api-keys#delete-projects-owner-project-tokens-tokenid)              | Revoke a project API key                      | Destructive | `projects:write` |

### Accounts

| Tool                                                                                                                        | Description              | Type  | Scope           |
| --------------------------------------------------------------------------------------------------------------------------- | ------------------------ | ----- | --------------- |
| [`getAccount`](https://argos-ci.com/docs/api-reference/reference/projects-and-teams/accounts#get-accounts-accountslug)      | Get an account           | Read  | `profile`       |
| [`updateAccount`](https://argos-ci.com/docs/api-reference/reference/projects-and-teams/accounts#patch-accounts-accountslug) | Update a team's defaults | Write | `account:admin` |
| [`getMe`](https://argos-ci.com/docs/api-reference/reference/projects-and-teams/accounts#get-me)                             | Get the current user     | Read  | `profile`       |

### Members

| Tool                                                                                                                                                 | Description                     | Type        | Scope           |
| ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- | ----------- | --------------- |
| [`listAccountMembers`](https://argos-ci.com/docs/api-reference/reference/projects-and-teams/members#get-accounts-accountslug-members)                | List a team's members           | Read        | `account:admin` |
| [`setAccountMemberLevel`](https://argos-ci.com/docs/api-reference/reference/projects-and-teams/members#patch-accounts-accountslug-members-userid)    | Change a member's role          | Write       | `account:admin` |
| [`removeAccountMember`](https://argos-ci.com/docs/api-reference/reference/projects-and-teams/members#delete-accounts-accountslug-members-userid)     | Remove a member                 | Destructive | `account:admin` |
| [`listAccountInvites`](https://argos-ci.com/docs/api-reference/reference/projects-and-teams/members#get-accounts-accountslug-invites)                | List pending invites            | Read        | `account:admin` |
| [`createAccountInvites`](https://argos-ci.com/docs/api-reference/reference/projects-and-teams/members#post-accounts-accountslug-invites)             | Invite members                  | Destructive | `account:admin` |
| [`cancelAccountInvite`](https://argos-ci.com/docs/api-reference/reference/projects-and-teams/members#delete-accounts-accountslug-invites-inviteid)   | Cancel an invite                | Destructive | `account:admin` |
| [`listTeamDomains`](https://argos-ci.com/docs/api-reference/reference/projects-and-teams/members#get-accounts-accountslug-domains)                   | List a team's email domains     | Read        | `account:admin` |
| [`addTeamDomain`](https://argos-ci.com/docs/api-reference/reference/projects-and-teams/members#post-accounts-accountslug-domains)                    | Open a team to an email domain  | Write       | `account:admin` |
| [`removeTeamDomain`](https://argos-ci.com/docs/api-reference/reference/projects-and-teams/members#delete-accounts-accountslug-domains-domain)        | Close a team to an email domain | Destructive | `account:admin` |
| [`resetAccountInviteLink`](https://argos-ci.com/docs/api-reference/reference/projects-and-teams/members#post-accounts-accountslug-invite-link-reset) | Reset the invite link           | Destructive | `account:admin` |

### Audit log

| Tool                                                                                                                                       | Description             | Type | Scope           |
| ------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------- | ---- | --------------- |
| [`listAccountAuditLog`](https://argos-ci.com/docs/api-reference/reference/projects-and-teams/audit-log#get-accounts-accountslug-audit-log) | List a team's audit log | Read | `account:admin` |

### Analytics

| Tool                                                                                                                                       | Description           | Type | Scope           |
| ------------------------------------------------------------------------------------------------------------------------------------------ | --------------------- | ---- | --------------- |
| [`getAccountAnalytics`](https://argos-ci.com/docs/api-reference/reference/projects-and-teams/analytics#get-accounts-accountslug-analytics) | Get account analytics | Read | `projects:read` |

## Integrations

### Events

| Tool                                                                                                                           | Description             | Type | Scope           |
| ------------------------------------------------------------------------------------------------------------------------------ | ----------------------- | ---- | --------------- |
| [`listProjectEvents`](https://argos-ci.com/docs/api-reference/reference/integrations/events#get-projects-owner-project-events) | List a project's events | Read | `projects:read` |

### Webhooks

| Tool                                                                                                                                                                         | Description                 | Type        | Scope           |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- | ----------- | --------------- |
| [`listAccountWebhooks`](https://argos-ci.com/docs/api-reference/reference/integrations/webhooks#get-accounts-accountslug-webhooks)                                           | List an account's webhooks  | Read        | `account:admin` |
| [`createAccountWebhook`](https://argos-ci.com/docs/api-reference/reference/integrations/webhooks#post-accounts-accountslug-webhooks)                                         | Create a webhook            | Write       | `account:admin` |
| [`getAccountWebhook`](https://argos-ci.com/docs/api-reference/reference/integrations/webhooks#get-accounts-accountslug-webhooks-webhookid)                                   | Get a webhook               | Read        | `account:admin` |
| [`deleteAccountWebhook`](https://argos-ci.com/docs/api-reference/reference/integrations/webhooks#delete-accounts-accountslug-webhooks-webhookid)                             | Delete a webhook            | Destructive | `account:admin` |
| [`listWebhookDeliveries`](https://argos-ci.com/docs/api-reference/reference/integrations/webhooks#get-accounts-accountslug-webhooks-webhookid-deliveries)                    | List a webhook's deliveries | Read        | `account:admin` |
| [`getWebhookDelivery`](https://argos-ci.com/docs/api-reference/reference/integrations/webhooks#get-accounts-accountslug-webhooks-webhookid-deliveries-deliveryid)            | Get a webhook delivery      | Read        | `account:admin` |
| [`resendWebhookDelivery`](https://argos-ci.com/docs/api-reference/reference/integrations/webhooks#post-accounts-accountslug-webhooks-webhookid-deliveries-deliveryid-resend) | Resend a webhook delivery   | Destructive | `account:admin` |

### Automations

| Tool                                                                                                                                                                                 | Description                            | Type        | Scope            |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------- | ----------- | ---------------- |
| [`listAutomationRules`](https://argos-ci.com/docs/api-reference/reference/integrations/automations#get-projects-owner-project-automation-rules)                                      | List a project's automation rules      | Read        | `projects:read`  |
| [`createAutomationRule`](https://argos-ci.com/docs/api-reference/reference/integrations/automations#post-projects-owner-project-automation-rules)                                    | Create an automation rule              | Write       | `projects:write` |
| [`getAutomationRule`](https://argos-ci.com/docs/api-reference/reference/integrations/automations#get-projects-owner-project-automation-rules-ruleid)                                 | Get an automation rule                 | Read        | `projects:read`  |
| [`updateAutomationRule`](https://argos-ci.com/docs/api-reference/reference/integrations/automations#put-projects-owner-project-automation-rules-ruleid)                              | Update an automation rule              | Write       | `projects:write` |
| [`deleteAutomationRule`](https://argos-ci.com/docs/api-reference/reference/integrations/automations#delete-projects-owner-project-automation-rules-ruleid)                           | Delete an automation rule              | Destructive | `projects:write` |
| [`deactivateAutomationRule`](https://argos-ci.com/docs/api-reference/reference/integrations/automations#post-projects-owner-project-automation-rules-ruleid-deactivate)              | Pause an automation rule               | Destructive | `projects:write` |
| [`activateAutomationRule`](https://argos-ci.com/docs/api-reference/reference/integrations/automations#post-projects-owner-project-automation-rules-ruleid-activate)                  | Resume an automation rule              | Write       | `projects:write` |
| [`listAutomationRuleRuns`](https://argos-ci.com/docs/api-reference/reference/integrations/automations#get-projects-owner-project-automation-rules-ruleid-runs)                       | List an automation rule's runs         | Read        | `projects:read`  |
| [`getAutomationActionTargets`](https://argos-ci.com/docs/api-reference/reference/integrations/automations#get-projects-owner-project-automation-actions-targets)                     | List what automation actions can reach | Read        | `projects:read`  |
| [`testAutomationActions`](https://argos-ci.com/docs/api-reference/reference/integrations/automations#post-projects-owner-project-automation-actions-test)                            | Send automation actions as a test      | Destructive | `projects:write` |
| [`resendAutomationEmailConfirmation`](https://argos-ci.com/docs/api-reference/reference/integrations/automations#post-projects-owner-project-automation-actions-email-confirmations) | Resend an email confirmation           | Write       | `projects:write` |

## Deployments

| Tool                                                                                                                             | Description                       | Type  | Scope            |
| -------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ----- | ---------------- |
| [`listProjectDeployments`](https://argos-ci.com/docs/api-reference/reference/deployments#get-projects-owner-project-deployments) | List a project's deployments      | Read  | `projects:read`  |
| [`getProjectDomain`](https://argos-ci.com/docs/api-reference/reference/deployments#get-projects-owner-project-domain)            | Get a project's deployment domain | Read  | `projects:read`  |
| [`updateProjectDomain`](https://argos-ci.com/docs/api-reference/reference/deployments#put-projects-owner-project-domain)         | Set a project's deployment domain | Write | `projects:write` |

## Test insights

| Tool                                                                                                                                        | Description                                      | Type | Scope           |
| ------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ | ---- | --------------- |
| [`getTestInsights`](https://argos-ci.com/docs/api-reference/reference/test-insights#get-projects-owner-project-test-insights)               | Get a project's test insights                    | Read | `projects:read` |
| [`listTestRuns`](https://argos-ci.com/docs/api-reference/reference/test-insights#get-projects-owner-project-test-runs)                      | List a project's test runs                       | Read | `projects:read` |
| [`listTestCases`](https://argos-ci.com/docs/api-reference/reference/test-insights#get-projects-owner-project-test-cases)                    | List a project's slowest, flaky or failing tests | Read | `projects:read` |
| [`listTestCaseVariants`](https://argos-ci.com/docs/api-reference/reference/test-insights#get-projects-owner-project-test-case-variants)     | List the variants of a project's tests           | Read | `projects:read` |
| [`getTestCase`](https://argos-ci.com/docs/api-reference/reference/test-insights#get-projects-owner-project-test-cases-testcaseid)           | Get a test and its history                       | Read | `projects:read` |
| [`listTestCaseRuns`](https://argos-ci.com/docs/api-reference/reference/test-insights#get-projects-owner-project-test-cases-testcaseid-runs) | List a test's runs                               | Read | `projects:read` |

## Media

| Tool                                                                                                      | Description             | Type        | Scope         |
| --------------------------------------------------------------------------------------------------------- | ----------------------- | ----------- | ------------- |
| [`createMedia`](https://argos-ci.com/docs/api-reference/reference/media#post-media)                       | Create a media upload   | Write       | `media:write` |
| [`getMedia`](https://argos-ci.com/docs/api-reference/reference/media#get-media-mediaid)                   | Get a media             | Read        | `media:read`  |
| [`updateMedia`](https://argos-ci.com/docs/api-reference/reference/media#patch-media-mediaid)              | Update a staged media   | Write       | `media:write` |
| [`deleteMedia`](https://argos-ci.com/docs/api-reference/reference/media#delete-media-mediaid)             | Delete a media          | Destructive | `media:write` |
| [`listMediaVersions`](https://argos-ci.com/docs/api-reference/reference/media#get-media-mediaid-versions) | List a media's versions | Read        | `media:read`  |
| [`finalizeMedia`](https://argos-ci.com/docs/api-reference/reference/media#post-media-mediaid-finalize)    | Finalize a media upload | Write       | `media:write` |
| [`listMedia`](https://argos-ci.com/docs/api-reference/reference/media#get-projects-owner-project-media)   | List a project's media  | Read        | `media:read`  |
