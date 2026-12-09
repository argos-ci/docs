---
description: >-
  Upload screenshots and standalone media, and deploy static builds,
  programmatically from Node.js scripts, or build your own Argos integration
  with @argos-ci/core.
---

# Node.js SDK reference (@argos-ci/core)

`@argos-ci/core` is the low-level SDK every Argos integration builds on. Use it to upload screenshots or deploy static builds from your own Node.js scripts, or to build a custom integration. It is available as an [npm package](https://www.npmjs.com/package/@argos-ci/core); the source code is on [GitHub](https://github.com/argos-ci/argos-javascript/tree/main/packages/core).

### Installation

```bash
npm install --save-dev @argos-ci/core
```

### Compatibility

* **Node.js** 22 or later.

### Usage

To upload screenshots from a `./screenshots` directory, use the `upload` function:

```js
import { upload } from "@argos-ci/core";

await upload({ root: "./screenshots" });
```

`upload` accepts the same options as the [CLI `upload` command](argos-command-line-interface-cli.md#uploading-from-ci) — files globs, build name, mode, parallel settings, diff settings, and more. `files` and `ignore` are arrays of globs, matched against paths relative to `root`: see [Choose the files to upload](argos-command-line-interface-cli.md#choose-the-files-to-upload). It resolves to an object whose `build` is the build as the [API](https://argos-ci.com/docs/api-reference/reference/visual-testing/builds#get-projects-owner-project-builds-buildnumber) returns it, with its `url`.

### Deploying a static build

`deploy` publishes a static directory, such as a Storybook build, to Argos, like [`argos deploy`](argos-command-line-interface-cli.md#deploying-a-static-build) does:

```js
import { deploy } from "@argos-ci/core";

const deployment = await deploy({ root: "./storybook-static" });

console.log(deployment.url); // The URL Argos serves the deployment on
```

Pass `url` instead of `root` to [link a deployment hosted elsewhere](../learn/deployments/report-external-deployments.md), such as a Vercel or Netlify preview. `deploy` then uploads nothing: Argos links the deployment to the builds of the same commit:

```js
await deploy({ url: "https://my-app-git-feature.vercel.app" });
```

Pass either `root` or `url`: with both, `deploy` throws. Both forms take these options:

* `token`: a [project API key](../learn/account-and-access/project-api-keys.md) with the **Upload deployments** permission. Defaults to `ARGOS_TOKEN`. On GitHub Actions, see [GitHub Actions authentication](../learn/integrations/github-actions-authentication.md) to authenticate without one.
* `project`: the project slug, `owner/project`, required with an API key linked to several projects. Defaults to `ARGOS_PROJECT`.
* `apiBaseUrl`: the base URL of the Argos API, `https://api.argos-ci.com/v2/` by default.
* `commit`, `branch`, and `prNumber`: the Git context of the deployment. Like `upload`, `deploy` detects them from your CI environment; set them to override it.
* `environment`: `"preview"` or `"production"`. When omitted, Argos infers it from the branch: see [Environments](../learn/deployments/environments.md).

`deploy` resolves to the deployment, in the shape of [Get a deployment](https://argos-ci.com/docs/api-reference/reference/deployments#get-deployments-deploymentid): its `id`, `status` (`pending`, `ready`, or `error`), `environment`, `branch`, `commitSha`, `url`, and `createdAt`.

### Uploading standalone media

`uploadMedia` uploads images or videos on their own — no build, no comparison — and returns each one's share URL and a ready-to-paste Markdown embed:

```js
import { uploadMedia } from "@argos-ci/core";

const [media] = await uploadMedia({
  files: ["checkout-after.png"],
  // Stage the media on the branch: Argos publishes it — and posts the pull
  // request comment — by itself once a pull request opens for that branch.
  branch: "feat/checkout",
});

// The `-after` suffix is lifted off the name: this media is
// `checkout.png`, labelled `after`.
console.log(media.url); // https://app.argos-ci.com/m/…
console.log(media.markdown); // ![checkout.png](https://app.argos-ci.com/m/…)
```

Re-uploading the same name adds a **version** and keeps the URL, so Markdown already posted to a pull request shows the newest upload. Options mirror the [CLI `media upload` command](argos-command-line-interface-cli.md#sharing-images-and-videos): `token`, `project`, `branch`, `prNumber`, `state`, `description`, `visibility` (defaults to the project's — `public` for a public project, `team` for a private one), and `compress` (`true` by default — images are converted to WebP before upload). It returns one media per file, uploaded sequentially in input order. See [Media sharing](../learn/media/) for retention, visibility and billing.

### Retries and errors

`upload`, `deploy`, and `uploadMedia` retry what the CLI retries, their requests to the Argos API and the files they upload alike: see [Retries and failed uploads](argos-command-line-interface-cli.md#retries-and-failed-uploads). When anything still fails, the promise rejects with an `Error` that says what went wrong. A `TypeError: fetch failed` means the network failed on every attempt: let the job fail, and rerun it.

### API reference

For a detailed breakdown of the available functions and options, see the [SDK reference documentation](https://js-sdk-reference.argos-ci.com/).
