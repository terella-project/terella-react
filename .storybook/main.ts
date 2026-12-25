import { defineMain } from "@storybook/react-vite/node";

export default defineMain({
  framework: "@storybook/react-vite",
  stories: ["../stories/**/*.stories.@(ts|tsx)"],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y", "@storybook/addon-vitest"],
  core: { disableTelemetry: true },
  // vite.config.ts builds the library; without this Storybook would try to emit a lib bundle.
  viteFinal: async (config) => ({
    ...config,
    build: { ...config.build, lib: false, rollupOptions: { ...config.build?.rollupOptions, external: undefined } },
  }),
});
