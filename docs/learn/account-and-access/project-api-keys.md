---
description: "Create the project API keys CI uses to upload to Argos, choose their permissions and expiration, and rotate them without downtime."
---

# Project API keys

A project API key authenticates your CI with Argos. Store it as a CI secret and expose it as the `ARGOS_TOKEN` environment variable: the Argos SDK and CLI use it to upload builds and deployments, and to read project data.

A project can have several API keys. Each one has:

* a **name**, to recognize where it is used, such as "GitHub Actions";
* the **projects** it is linked to: usually one, or several projects of the same account;
* its **permissions**, which decide what it can do on those projects;
* an **expiration** date, or none;
* a **last used** date, refreshed when CI authenticates with it.

Argos shows an API key once, when it is created, and only stores a hash of it. Nobody can display it again, administrators included. If you lose an API key, create a new one and revoke the old one.

A project API key is 40 characters long and starts with `argos_`. An API key that starts with `arp_` is a personal API key: it acts as a user and can't upload builds. See [Authentication](https://argos-ci.com/docs/api-reference/authentication) for every credential the API accepts.

{% hint style="info" %}
On GitHub Actions, you can skip the API key: [OIDC or tokenless authentication](../integrations/github-actions-authentication.md) authenticates uploads without a secret to store or rotate.
{% endhint %}

### Where API keys are managed

API keys belong to the account, team or personal, that owns the projects.

* **Project settings → Authentication**, on the **Project API keys** card, lists the API keys linked to the project, including API keys linked to other projects too. [Project reviewers and administrators](team-members-and-roles.md) see the list. Project administrators create API keys for the project, and rename or revoke the API keys linked only to projects they administer.
* **Team Settings → API keys** lists every project API key of the team. Team owners create, rename and revoke any of them there, including API keys linked to several projects. On a personal account, the same list is in your account's **Settings → API keys**.

The list shows each API key's name, permissions, other linked projects, and when it was created, last used, and expires. It never shows the API key itself.

### Create an API key

{% stepper %}
{% step %}

### Open the API key settings

For an API key used by one project, open the project's **Settings → Authentication** and, on the **Project API keys** card, select **Create API key**.

For an API key linked to several projects, open **Team Settings → API keys** and select **Create API key**.
{% endstep %}

{% step %}

### Name the API key

Enter a **Name** that says where the API key is used, such as "GitHub Actions". In team settings, also tick the **Projects** to link it to.
{% endstep %}

{% step %}

### Choose its permissions and expiration

The defaults are **Standard** permissions and **90 days**. See [Permissions](#permissions) to limit what the API key can do, and [Expiration](#expiration) to change how long it works.
{% endstep %}

{% step %}

### Copy the API key

Select **Create API key**. Argos shows the API key once: copy it right away and store it as the `ARGOS_TOKEN` secret in your CI.
{% endstep %}
{% endstepper %}

When you set up a new project, the **Getting started** page has a **Generate API key** button. It creates an API key named "Getting started", with the standard permissions, that expires in 90 days. The page shows the API key once and fills it into the commands below. If the project already has API keys linked only to it, Argos first offers to delete them, since their values can't be shown again. Select **Keep and generate** if your CI already uses one of them, or **Delete and generate** to replace them. Only project administrators see the button; other contributors are asked to get an API key from an administrator.

### Permissions

When you create an API key, keep **Standard**, the default, or choose **Advanced** to pick individual permissions.

| Option                    | Permissions          | Use it to                                                                  |
| ------------------------- | -------------------- | -------------------------------------------------------------------------- |
| **Standard** (default)    | All five permissions | Upload builds and deployments, read projects, and upload or delete media. |
| **Advanced**              | The ones you tick    | Pick individual permissions.                                               |

**Advanced** starts with every permission ticked: untick the ones the API key doesn't need.

| Permission          | Shown as           | Allows the API key to                                            |
| ------------------- | ------------------ | ---------------------------------------------------------------- |
| `builds:write`      | Upload builds      | Create, update and finalize builds and their screenshots, and send [test reports](../test-balancing/test-reports.md). |
| `deployments:write` | Upload deployments | Create and finalize deployments.                                 |
| `projects:read`     | Read projects      | Read builds, screenshot diffs, snapshots, deployments and [test runs](../test-balancing/test-insights.md#read-test-insights-from-the-api-mcp-and-cli). |
| `media:read`        | Read media         | Read the images and videos uploaded to the projects.             |
| `media:write`       | Upload media       | Upload images and videos, and delete the ones already uploaded.  |

An API key limited to what it is used for does less harm if it leaks. Under **Advanced**, keep:

* **Upload builds** to upload builds from CI, and **Upload deployments** to [deploy](../deployments/README.md) too.
* **Read projects** to read builds, snapshots, deployments and Test insights, for example with the [Argos CLI](../../sdks-reference/argos-command-line-interface-cli.md#inspecting-builds-and-tests) or an AI agent.
* **Upload media** to [upload or delete standalone media](../media/standalone-media-upload.md), and **Read media** to read it.
* Both **Read projects** and **Upload builds** for [`argos baseline download`](../../sdks-reference/argos-command-line-interface-cli.md#downloading-screenshots-and-baselines).

A request that needs a permission the API key lacks fails with a `403` error: "This project API key lacks a permission. This endpoint requires: …", followed by the missing permission.

### Expiration

A new API key expires in **90 days** by default. You can also pick 30, 60 or 180 days, 1 year, or **No expiration**. The dialog shows the date CI will stop uploading: [rotate the API key](#rotate-an-api-key-without-downtime) before then.

**No expiration** is discouraged. Such an API key stays valid until someone revokes it, so if it leaks, anyone who has it keeps access to your projects. Argos asks you to confirm before creating one.

Once an API key has expired, its date shows as **Expired** in the list, and uploads with it fail with "This project API key has expired. Create a new one."

### Rotate an API key without downtime

A project can have several API keys, so you can create a replacement before you revoke an API key, and CI always has a valid one.

{% stepper %}
{% step %}

### Create the replacement

[Create an API key](#create-an-api-key) with the same projects and permissions as the old one.
{% endstep %}

{% step %}

### Update the CI secret

Replace the value of the `ARGOS_TOKEN` secret with the new API key, in every CI that uses the old one.
{% endstep %}

{% step %}

### Wait for the old API key to go quiet

Watch the **Last used** date of both API keys. Argos refreshes it within a few minutes of each use. Once the old API key's date stops moving while the new one's keeps updating, nothing uses the old API key anymore.
{% endstep %}

{% step %}

### Revoke the old API key

Open the old API key's menu, select **Revoke**, and confirm. Anything still using it is rejected from its next upload.
{% endstep %}
{% endstepper %}

Rotate an API key before it expires, and when someone who had access to it leaves. If an API key leaks, revoke it right away, without waiting for its last used date: uploads fail until CI has the replacement, but nobody else can use it.

### Use an API key linked to several projects

An API key linked to several projects doesn't tell Argos which project an upload is for. Set `ARGOS_PROJECT` to the project's full name, `owner/project`, next to `ARGOS_TOKEN`:

{% code title=".github/workflows/argos.yml" %}
```yaml
env:
  ARGOS_TOKEN: ${{ secrets.ARGOS_TOKEN }}
  ARGOS_PROJECT: my-team/my-project
```
{% endcode %}

Without it, the upload fails with "This project API key is linked to several projects. Pass `project` as `owner/project` (`ARGOS_PROJECT` in the SDK) to choose one." An API key linked to a single project doesn't need `ARGOS_PROJECT`, and ignores it if it is set.

When you [transfer a project](../billing-and-subscription/how-to-subscribe.md#transfer-your-projects) to another account, the API keys linked only to that project move with it. An API key linked to other projects too stays with the former account and stops working for the transferred project.

### Legacy API keys

API keys created before Argos supported several API keys per project are named **Legacy token**, the name they were migrated with. They keep every permission, never expire, and keep working: CI that uses one needs no change. Their **Last used** date reads **Never** until CI next uses them.

To give a legacy API key an expiration date, or to limit what it can do, [rotate it](#rotate-an-api-key-without-downtime) to a new API key.

### Manage API keys from the CLI or the API

The [Argos CLI](../../sdks-reference/argos-command-line-interface-cli.md#configuring-a-project) lists, creates and revokes API keys with `argos project token` and, for every project API key of an account, `argos account project-token`. Both call the [Argos REST API](https://argos-ci.com/docs/api-reference) endpoints below, which authenticate with a [personal API key](../../sdks-reference/argos-command-line-interface-cli.md#project-api-keys-and-personal-api-keys) or OAuth, not with a project API key.

| Endpoint                                                  | Does                                                    | Requires                                                                    |
| --------------------------------------------------------- | ------------------------------------------------------- | --------------------------------------------------------------------------- |
| `GET /projects/{owner}/{project}/tokens`                  | Lists the API keys linked to a project.                 | Reviewer role on the project.                                               |
| `POST /projects/{owner}/{project}/tokens`                 | Creates an API key linked to the project.               | Administrator of the project.                                               |
| `DELETE /projects/{owner}/{project}/tokens/{tokenId}`     | Revokes an API key linked to the project.               | Administrator of every project the API key is linked to, or of the account. |
| `GET /accounts/{accountSlug}/project-tokens`              | Lists every project API key of the account.             | Administrator of the account.                                               |
| `POST /accounts/{accountSlug}/project-tokens`             | Creates an API key linked to the listed `projects`.     | Administrator of the account, or of every listed project.                   |
| `DELETE /accounts/{accountSlug}/project-tokens/{tokenId}` | Revokes an API key of the account.                      | Administrator of the account, or of every project the API key is linked to. |

The create endpoints take a `name`, an optional `permissions` list, and a required `expireAt`: an ISO 8601 date, or `null` for an API key that never expires. Without `permissions`, the API key gets every permission, like **Standard** in the dashboard. The API key's value is only in the response to its creation, in the `token` field.

The CLI sends `expireAt: null` unless you pass `--expires-in <days>` or `--expire-at <date>`, so its API keys never expire by default: pass one of them.

The [Argos MCP server](../../agents/mcp-server.md) exposes the same operations as tools, so an AI agent can create, list and revoke project API keys with the permissions you grant it.
