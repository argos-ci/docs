---
description: Include ARIA accessibility snapshots alongside screenshots when uploading files to Argos manually with the CLI.
---

# Adding ARIA snapshots manually

If you upload files to Argos manually, you can include ARIA snapshots alongside screenshots.

This setup is mainly useful if you are using Playwright for Python or another tool that can generate ARIA snapshots but does not have direct Argos support for them.

If you use Playwright with Node.js, use the official [Argos Playwright SDK](../../../sdks-reference/playwright.md), which supports ARIA snapshots directly.

{% hint style="info" %}
An ARIA snapshot [attached to a screenshot](#attach-an-aria-snapshot-to-a-screenshot) is free. An ARIA snapshot on its own counts as one screenshot for billing.
{% endhint %}

### Configure uploaded files

When you upload a folder with the Argos CLI, pass the `--files` flag so Argos picks up both screenshot files and ARIA snapshot files. For example, if your snapshots are stored in `./screenshots`, upload that directory with:

{% tabs %}
{% tab title="npm" %}
```
npm exec -- argos upload --files "**/*.png" "**/*.aria.yml" ./screenshots
```
{% endtab %}

{% tab title="yarn" %}
```
yarn run argos upload --files "**/*.png" "**/*.aria.yml" ./screenshots
```
{% endtab %}

{% tab title="pnpm" %}
```
pnpm exec -- argos upload --files "**/*.png" "**/*.aria.yml" ./screenshots
```
{% endtab %}

{% tab title="bun" %}
```
bun x argos upload --files "**/*.png" "**/*.aria.yml" ./screenshots
```
{% endtab %}
{% endtabs %}

Argos will then detect every `.png` screenshot and every `.aria.yml` ARIA snapshot found in that folder tree.

### Add an ARIA snapshot

Create an ARIA snapshot file with the `.aria.yml` extension:

```
my-snapshot-name.aria.yml
```

You can also add metadata in a companion file using the `.argos.json` suffix:

```
my-snapshot-name.aria.yml.argos.json
```

For general metadata conventions, see [Screenshot metadata](../../../sdks-reference/screenshot-metadata.md). ARIA snapshot companion metadata follows the same conventions and can additionally define ARIA-specific transient fields, such as `transient.parentName`.

### Attach an ARIA snapshot to a screenshot

To attach an ARIA snapshot to a screenshot:

- **Name it after the screenshot**: same path and name, with `.aria.yml` in place of `.png`. The ARIA snapshot of `folder/my-snapshot.png` is `folder/my-snapshot.aria.yml`.
- **Set `transient.parentName`** to the exact screenshot identifier used by Argos. This value must match the uploaded screenshot path and filename exactly, including subfolders and the file extension.

Example file structure:

```
folder/
  my-snapshot.png
  my-snapshot.png.argos.json
  my-snapshot.aria.yml
  my-snapshot.aria.yml.argos.json
```

{% code title="my-snapshot.aria.yml.argos.json" %}
```json
{
  "transient": {
    "parentName": "folder/my-snapshot.png"
  }
}
```
{% endcode %}

When `parentName` exactly matches the screenshot identifier, Argos displays the ARIA snapshot as attached to that screenshot.

The ARIA snapshot is free when it is attached this way to a `.png` screenshot uploaded in the same build. If its name doesn't follow the screenshot's, Argos still displays it as attached, but bills it as one screenshot.
