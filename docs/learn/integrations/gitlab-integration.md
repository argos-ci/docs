---
description: Connect Argos to GitLab for visual testing, baseline selection, and direct feedback on your merge requests.
---

# GitLab integration

Connect Argos to GitLab to get commit statuses on your merge requests and accurate baseline selection from your commit history.

Argos reads commit history to select the correct [baseline build](../platform-fundamentals/baseline-build.md) and reports statuses back to GitLab. The integration also lets you sign in with GitLab and import your GitLab repositories.

### Connect a GitLab repository

Argos communicates with GitLab through a Personal Access Token, acting as a dedicated bot user on your merge requests.

{% stepper %}
{% step %}
#### Generate a Personal Access Token in GitLab

1. Go to [GitLab tokens settings](https://gitlab.com/-/profile/personal_access_tokens?name=argos2\&scopes=api,read_user).
2. Select **Add new token**.
3. Set an expiration date 12 months ahead (the maximum allowed).
4. Select **Create personal access token** and copy the generated token.

![Generate a Personal Access Token in GitLab](<../../.gitbook/assets/gitlab create token 01eecee687ee76bd683c82d45c88df99.png>)

{% hint style="info" %}
You can also use a [Project Access Token](https://docs.gitlab.com/ee/user/project/settings/project_access_tokens.html) if you want to restrict access to a single project. If you choose this option, give the token a role that meets the [token permissions](#token-permissions).
{% endhint %}
{% endstep %}

{% step %}
#### Configure the token in Argos

1. From the dashboard, select your team or your personal account from the scope selector.
2. Select the **Settings** tab and go to the **Integrations** section.
3. Scroll to the **GitLab** section.
4. Enter the generated token and select **Save**. On a team, only owners can set the token.

![Configure GitLab in Argos](<../../.gitbook/assets/gitlab configuration argos 6715b7d493508d93af13bd1d4cb58563.png>)
{% endstep %}

{% step %}
#### Link a GitLab project to Argos

1. From the dashboard, select your team or your personal account from the scope selector.
2. Select the **Projects** tab.
3. Select **Create a new Project** at the top right.
4. Select **Continue with GitLab**.
5. Pick your GitLab organization and the desired repository. The new project appears in your projects list.

![The Create a new Project page with the Continue with GitLab button](<../../.gitbook/assets/argos create new project ab30905e08e499062fcc221cdb79f779.png>)
{% endstep %}
{% endstepper %}

### Token permissions

Argos reports commit statuses as the GitLab user behind the token. That user needs:

* the `api` scope on the token
* at least the **Developer** role on each project linked to Argos
* permission to push or merge to each protected branch Argos reports on

{% hint style="warning" %}
By default, GitLab fully protects a project's default branch: only Maintainers can push or merge to it, so a Developer token can't report statuses there. Use a token with the **Maintainer** role, or allow Developers to merge in your GitLab project's **Settings → Repository → Protected branches**.
{% endhint %}

When GitLab refuses a status, the Argos build is unaffected, but its status is missing from the GitLab pipeline, and Argos emails the owners of your Argos account (at most once a week while it lasts). To fix it, grant the missing permissions in GitLab, or replace the token in Argos with one from a user who has them.

### Run Argos in GitLab CI

The integration reports statuses; your pipeline uploads the screenshots. For a `.gitlab-ci.yml` example, see [Run Argos in CI](../how-to-guides/ci-pipelines/run-argos-in-ci.md#gitlab-ci).

### Commit statuses

Argos names its commit statuses as on GitHub (`argos`, or `argos/<build-name>`; see [commit status names](github-integration.md#commit-status-names)). When a commit has several builds, it adds an `argos/summary` status: see [Summary checks](../review-workflow/summary-checks.md). The status moves through these GitLab states as the build progresses:

| Build                                                        | GitLab state |
| ------------------------------------------------------------ | ------------ |
| Queued                                                       | `pending`    |
| In progress                                                  | `running`    |
| No changes detected                                          | `success`    |
| Changes detected                                             | `failed`     |
| Changes approved                                             | `success`    |
| Changes rejected                                             | `failed`     |
| Changes detected on an auto-approved build                   | `success`    |
| [Skipped](../how-to-guides/ci-pipelines/skipping-a-build.md) | `success`    |
| Aborted, out of screenshots or over the spend limit          | `canceled`   |

GitLab adds the status to the commit's pipeline as an external job. Whether a `failed` status blocks merging is your choice: turn on **Pipelines must succeed** in your GitLab project's **Settings → Merge requests → Merge checks** to prevent merging while the pipeline has failed. Argos posts the same statuses either way.

Argos posts the status on the commit the pipeline runs on (`CI_COMMIT_SHA`). In a merged results pipeline, that is the merge commit GitLab creates, so **Pipelines must succeed** takes the Argos status into account.

#### Report changes awaiting review as running

To show changes awaiting review as still in progress rather than failed, choose **Report a pending status** under [Status while awaiting review](github-integration.md#status-while-awaiting-review) in your project settings. A GitLab status can't move back from `running` to `pending`, so in that mode Argos changes two states:

| Build            | GitLab state |
| ---------------- | ------------ |
| In progress      | `pending`    |
| Changes detected | `running`    |

The status keeps the description "… waiting for your decision" until the review: approving the changes turns it to `success`, and rejecting them to `failed`. With **Pipelines must succeed** turned on, a running pipeline blocks merging just as a failed one does.

### Connect an existing Argos project to GitLab

To link a GitLab repository to a project that already exists in Argos, go to **Project Settings → Connect Git Repository** and select the repository. The [token](#connect-a-gitlab-repository) must be configured first.

### GitLab Self-Managed

GitLab Self-Managed deployments are supported on the Argos Enterprise plan. These setups often require tailored configuration alongside SAML SSO and other enterprise features. To discuss enabling GitLab Self-Managed, [contact sales](https://argos-ci.com/contact).

Argos calls the API of your GitLab instance over HTTPS, so its servers must be able to reach it.
