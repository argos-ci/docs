---
description: Deploy your Storybook or static build to a unique Argos URL on every pull request to preview and share it.
---

# Deployments

A **deployment** on Argos is a static build — most commonly a Storybook — served on a unique URL that you can open, share, and review. When you run `argos deploy` in CI, Argos uploads the build, generates a URL, and posts the status back to your pull request.

Deployments pair naturally with visual testing: the same Storybook you test with Argos becomes a live preview reviewers can browse, right from the pull request — with no hosting of your own to maintain.

Use deployments to:

* Preview a Storybook for every pull request.
* Share a live link with designers, product, or stakeholders to review work in context.
* Browse the history of every deployed build across branches and commits.
* Link a preview hosted on Vercel, Netlify or Cloudflare to your builds: Argos [detects the deployment](report-external-deployments.md) your tests ran against, or you report it.

<figure><img src="../../.gitbook/assets/deployments list bfd87fd3af8ea82b72b991367db01f21.png" alt=""><figcaption></figcaption></figure>

_Deployments list in the Argos dashboard._

### How it works

A deployment is created in three phases:

1. **Build** — The Argos CLI scans your local directory and computes a content hash for every file.
2. **Upload** — Argos returns pre-signed upload URLs for the files it doesn't already have. Files that match an existing hash are skipped, so re-deploying an unchanged build is near-instant.
3. **Serve** — Once the upload finishes, Argos finalizes the deployment, assigns it a URL, and reports the status to your Git provider.

Each deployment is **immutable**. Re-running the deploy command always produces a new deployment with its own URL—the previous one keeps working.

### Quickstart

The following steps deploy a Storybook. The same flow works for any static directory (Vite build, Next.js export, plain HTML, etc.).

{% stepper %}
{% step %}
### Install the Argos CLI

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
{% endstep %}

{% step %}
### Build your static site

Generate the directory you want to deploy. For Storybook:

```bash
npm run build-storybook
```

This produces a `storybook-static/` directory.
{% endstep %}

{% step %}
### Deploy

{% tabs %}
{% tab title="npm" %}
```
npm exec -- argos deploy ./storybook-static
```
{% endtab %}

{% tab title="yarn" %}
```
yarn run argos deploy ./storybook-static
```
{% endtab %}

{% tab title="pnpm" %}
```
pnpm exec -- argos deploy ./storybook-static
```
{% endtab %}

{% tab title="bun" %}
```
bun x argos deploy ./storybook-static
```
{% endtab %}
{% endtabs %}

The CLI uploads your build and prints a unique URL when the deployment is ready:

```
✔ Deployed: https://my-project-abcd123-acme.argos-ci.live
```

By default, the deployment is created in the **preview** environment. To deploy to **production**, add the `--prod` flag:

{% tabs %}
{% tab title="npm" %}
```
npm exec -- argos deploy ./storybook-static --prod
```
{% endtab %}

{% tab title="yarn" %}
```
yarn run argos deploy ./storybook-static --prod
```
{% endtab %}

{% tab title="pnpm" %}
```
pnpm exec -- argos deploy ./storybook-static --prod
```
{% endtab %}

{% tab title="bun" %}
```
bun x argos deploy ./storybook-static --prod
```
{% endtab %}
{% endtabs %}

See [Environments](environments.md) for the rules that decide which environment a deployment lands in.
{% endstep %}
{% endstepper %}

### Authentication

The deploy command uses the same authentication as the rest of the Argos CLI. Set the `ARGOS_TOKEN` environment variable in CI:

```bash
ARGOS_TOKEN=<your-project-api-key>
```

`ARGOS_TOKEN` is a [project API key](../account-and-access/project-api-keys.md): create one in your project's **Settings → Authentication**, and copy it right away, as Argos only shows it once. On GitHub Actions, you can also use [OIDC or tokenless authentication](../integrations/github-actions-authentication.md) to avoid managing a secret. Tokenless authentication only creates previews, and Argos doesn't report them as [GitHub deployments](../integrations/github-integration.md#github-deployments).

### Turn off hosting

Argos hosts your deployments by default. To stop, turn off **Host deployments on Argos** in your project's **Settings → Deployments → Hosting**. Argos takes the URLs of the deployments it hosts offline, and they no longer show on builds, project cards, pull request comments or the project's Deployments tab.

[Deployments hosted elsewhere](report-external-deployments.md) are not affected: they keep showing everywhere, and the Deployments tab lists only them. The **Production deployment branch** setting stays available, since it also decides their [environment](environments.md).

### What's next

* [**Environments**](environments.md) — How preview and production deployments are determined, and how to customize the production branch.
* [**URLs and domains**](urls-and-domains.md) — The URLs Argos generates for each deployment, and how to set the production domain.
* [**Access protection**](access-protection.md) — Restrict who can open deployment URLs.
* [**Use in CI**](use-deployments-in-ci.md) — Deploy automatically on every pull request with GitHub Actions.
* [**Hosted elsewhere**](report-external-deployments.md): Link a deployment from Vercel, Netlify or Cloudflare to your builds.
* [**Storybook MCP**](../../agents/storybook-mcp.md): Give coding agents the components, props and stories of your deployed Storybook.
* [**Lifecycle and retention**](retention.md) — How long deployments last, why they can't be overwritten, and how to pick a deploy cadence.
