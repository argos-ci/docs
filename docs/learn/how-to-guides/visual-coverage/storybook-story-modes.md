---
description: Capture separate Storybook snapshots for each mode, combining theme, viewport, and locale globals in Argos.
---

# Storybook story modes

Argos can capture multiple versions of your stories by applying different “modes,” which are essentially combinations of global Storybook settings (such as theme, viewport, locale, etc.). With modes, you can automatically generate a separate snapshot for each unique configuration.

{% hint style="info" %}
If you already have `parameters.chromatic.modes`, Argos will handle those settings by default. Prefer `parameters.argos.modes` in new work.

Argos stops reading `parameters.chromatic` as soon as a story has an `argos` parameter. For example, if you add `argos: { fitToContent: false }` to `.storybook/preview.ts`, your Chromatic modes are ignored for every story. Move them to `parameters.argos.modes` at the same time.
{% endhint %}

### What are modes?

A mode is a preset that configures various Storybook globals. For instance, you can have a “dark” mode for your UI theme, a “mobile” mode for smaller screens, or a combined “dark-mobile-spanish” mode that configures multiple globals at once.

**Key features of modes:**

* Each mode is named (e.g., "dark desktop" or "mobile").
* Each mode sets specific values for the Storybook globals (e.g., viewport size, background color, locale).
* Argos creates a separate visual baseline for each mode name.

### Setting up globals & addons

Before you define any modes, make sure you’ve configured the relevant Storybook features and addons in your `.storybook/preview.ts` (or `.js`) file. Examples include:

* [Viewports](https://storybook.js.org/docs/essentials/viewport) and [backgrounds](https://storybook.js.org/docs/essentials/backgrounds), built into Storybook 9 and later (on Storybook 8, install [`@storybook/addon-viewport`](https://www.npmjs.com/package/@storybook/addon-viewport) and [`@storybook/addon-backgrounds`](https://www.npmjs.com/package/@storybook/addon-backgrounds))
* [`@storybook/addon-themes`](https://www.npmjs.com/package/@storybook/addon-themes) for light/dark themes
* [`storybook-i18n`](https://www.npmjs.com/package/storybook-i18n) for locales

These features rely on Storybook “globals” and “decorators” under the hood. Argos modes simply set those globals at test time to generate multiple snapshots of the same story.

{% code title=".storybook/preview.ts" %}
```ts
import { withThemeByClassName } from "@storybook/addon-themes";
import "../src/styles.css";

const preview = {
  parameters: {
    viewport: {
      options: {
        compact: {
          name: "Compact",
          styles: { width: "600px", height: "900px" },
        },
        widescreen: {
          name: "Widescreen",
          styles: { width: "1440px", height: "900px" },
        },
      },
    },
    backgrounds: {
      options: {
        light: { name: "Light", value: "#ffffff" },
        dark: { name: "Dark", value: "#1A1A1A" },
      },
    },
  },
  decorators: [
    withThemeByClassName({
      themes: {
        light: "light",
        dark: "dark",
      },
      defaultTheme: "light",
    }),
  ],
};

export default preview;
```
{% endcode %}

{% hint style="info" %}
On Storybook 8, viewports are defined under `viewport.viewports` and backgrounds under `backgrounds.values` (an array of `{ name, value }`), and a mode selects a background by its color, for example `backgrounds: { value: "#1A1A1A" }`. Argos resolves a mode’s `viewport` against either format.
{% endhint %}

### Defining modes

Create a `.storybook/modes.ts` (or `.js`) file that exports an object where each key is a mode name and each value is a set of overrides for the Storybook globals. For example:

{% code title=".storybook/modes.ts" %}
```ts
export const allModes = {
  dark: {
    backgrounds: { value: "dark" },
    theme: "dark",
  },
  mobile: {
    viewport: "compact",
  },
  "dark widescreen": {
    backgrounds: { value: "dark" },
    theme: "dark",
    viewport: "widescreen",
  },
  "light mobile": {
    backgrounds: { value: "light" },
    theme: "light",
    viewport: "compact",
  },
};
```
{% endcode %}

Each object can include as many or as few globals as you need. If a mode doesn’t specify a particular global, that global simply won’t be changed in that mode.

A mode’s `viewport` is a key of your `viewport.options` map: Argos resizes the browser to that viewport before capturing the story. Storybook’s own global format works too, so `viewport: { value: "compact", isRotated: true }` captures the viewport in landscape orientation. Likewise, `backgrounds.value` is a key of `backgrounds.options`, and `theme` is the global read by `withThemeByClassName`.

### Applying modes

Attach modes to any level of your Storybook: globally in `.storybook/preview.ts` (or `.js`), at the component (default export) level, or in an individual story’s parameters. Argos merges all modes defined up the chain.

#### Basic usage in a story file

{% code title="ProductCard.stories.ts" %}
```ts
// Replace your-framework with the framework you are using, e.g. react-vite, nextjs, nextjs-vite, etc.
import type { Meta, StoryObj } from "@storybook/your-framework";

import { ProductCard } from "./ProductCard";
import { allModes } from "../../../.storybook/modes";

const meta = {
  title: "Components/ProductCard",
  component: ProductCard,
  parameters: {
    // Use Argos for new projects; Chromatic is recognized too
    argos: {
      modes: {
        mobile: allModes.mobile,
        dark: allModes.dark,
      },
    },
  },
} satisfies Meta<typeof ProductCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DefaultView: Story = {
  args: {
    productName: "Coffee Beans",
    price: 9.99,
  },
};

export const SoldOutView: Story = {
  args: {
    productName: "Coffee Beans",
    price: 9.99,
    isSoldOut: true,
  },
};
```
{% endcode %}

In this example, Argos will generate two snapshots for each story (DefaultView and SoldOutView): one in “mobile” mode and another in “dark” mode.

### Combining modes from multiple levels

You can add modes in your `.storybook/preview.ts` (or `.js`) at the project level, then define additional modes in a story file. Argos merges the modes defined at every level and captures one snapshot per mode name.

#### Project-level modes

{% code title=".storybook/preview.ts" %}
```ts
import { allModes } from "./modes";

const preview = {
  parameters: {
    argos: {
      modes: {
        "light mobile": allModes["light mobile"],
      },
    },
  },
};

export default preview;
```
{% endcode %}

#### Component-level modes

{% code title="ProductCard.stories.ts" %}
```ts
// Replace your-framework with the framework you are using, e.g. react-vite, nextjs, nextjs-vite, etc.
import type { Meta, StoryObj } from "@storybook/your-framework";
import { ProductCard } from "./ProductCard";
import { allModes } from "../../../.storybook/modes";

const meta = {
  title: "Components/ProductCard",
  component: ProductCard,
  parameters: {
    argos: {
      modes: {
        "dark widescreen": allModes["dark widescreen"],
      },
    },
  },
} satisfies Meta<typeof ProductCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  args: {
    /* ... */
  },
};
```
{% endcode %}

When Argos runs, it will generate snapshots for each mode defined at the project level and the component level. So for Basic, you get “light mobile” (from `preview.ts`) plus “dark widescreen” (from the component’s parameter).

### Excluding or disabling modes

Sometimes you want to turn off a certain higher-level mode for a specific story. You can do this by passing a `disabled` property:

{% code title="ProductCard.stories.ts" %}
```ts
// ...

export const SpecialCard: Story = {
  args: {
    /* ... */
  },
  parameters: {
    argos: {
      modes: {
        "light mobile": { disabled: true }, // turns off this inherited mode
      },
    },
  },
};
```
{% endcode %}

That story will now ignore light mobile mode but still apply any other inherited modes.

If every mode that applies to a story is disabled, Argos captures nothing for that story, including the screenshots taken with `argosScreenshot` in its play function. The story's test still runs. To leave out stories that don't use modes, see [Choose which stories are captured](../../../sdks-reference/storybook.md#choose-which-stories-are-captured).

### Filter modes by language

If your modes set a locale, you can [filter a build by language](../../review-workflow/tags.md#filter-by-language). Argos reads the language from the `lang` attribute of the `<html>` element, which Storybook sets to `en` whatever the mode. Update it from your locale global with a decorator:

{% code title=".storybook/preview.ts" %}
```ts
// Replace your-framework with the framework you are using, e.g. react-vite, nextjs, nextjs-vite, etc.
import type { Preview } from "@storybook/your-framework";

const preview: Preview = {
  decorators: [
    (Story, { globals }) => {
      document.documentElement.lang = globals.locale ?? "en";
      return Story();
    },
  ],
  parameters: {
    argos: {
      modes: {
        english: { locale: "en" },
        german: { locale: "de" },
        "swiss french": { locale: "fr-CH" },
      },
    },
  },
};

export default preview;
```
{% endcode %}

This example uses a global named `locale`, like [`storybook-i18n`](https://www.npmjs.com/package/storybook-i18n). If yours has another name, change it in both places.

### Working with baselines

Each mode name corresponds to a separate baseline in Argos. If you rename a mode, it’s treated as entirely new. If you alter the internals of a mode (like changing the viewport from “compact” to “ultra-compact”) without renaming it, Argos still compares the new screenshot against the old baselines for that mode name.

{% hint style="info" %}
If you have an original single baseline from before you introduced modes, and you want to keep it around, just add a mode like `"baseline"` that reproduces the same environment as the original story. That way, your old baseline is preserved while you experiment with new modes.
{% endhint %}

### FAQ

<details>

<summary>Can modes be applied if I'm still using <code>parameters.chromatic</code>?</summary>

Yes. Argos reads your `chromatic.modes` settings if present. However, for new users or updated setups, prefer using `argos.modes` to avoid any confusion in the future.

Argos stops reading `parameters.chromatic` as soon as a story has an `argos` parameter, even one that only sets `fitToContent`. If you add one, move your modes to `argos.modes` at the same time.

</details>

<details>

<summary>Do all Storybook addons work with Argos modes?</summary>

Any feature or addon that leverages Storybook globals should work, including Storybook’s built-in viewports and backgrounds, [@storybook/addon-themes](https://storybook.js.org/addons/@storybook/addon-themes), or [storybook-i18n](https://storybook.js.org/addons/storybook-i18n). Modes just provide different values for those globals.

</details>

<details>

<summary>What happens if I delete or rename a mode?</summary>

If you remove a mode from your code, Argos will stop capturing new snapshots for that mode, and its baseline history won’t be updated anymore. Renaming a mode effectively creates a new baseline, much like renaming a story.

</details>

By setting up modes for dark vs. light, mobile vs. desktop, and everything in between, you verify all key variants of your UI without writing extra stories.
