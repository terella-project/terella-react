import addonA11y from "@storybook/addon-a11y";
import addonDocs from "@storybook/addon-docs";
import { definePreview } from "@storybook/react-vite";
import { findTheme, themeList, ThemeProvider, tokyoNight } from "../src";
import "../src/styles.css";
import "./preview.css";

export default definePreview({
  addons: [addonDocs(), addonA11y()],
  tags: ["autodocs"],
  globalTypes: {
    theme: {
      description: "Terella theme",
      toolbar: {
        title: "Theme",
        icon: "paintbrush",
        items: themeList.map((theme) => ({ value: theme.name, title: theme.name })),
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: tokyoNight.name },
  parameters: {
    // Stories render inside ThemeProvider, which paints the themed background itself.
    layout: "fullscreen",
    backgrounds: { disable: true },
    controls: { expanded: true },
    // Keep the desktop palettes unchanged while surfacing their accessibility findings.
    a11y: { test: "todo" },
  },
  decorators: [
    (Story, { globals, parameters, viewMode }) => (
      <ThemeProvider
        theme={findTheme(String(globals.theme)) ?? tokyoNight}
        className="sb-canvas"
        data-bleed={parameters.bleed ? "" : undefined}
        data-view={viewMode}
      >
        <Story />
      </ThemeProvider>
    ),
  ],
});
