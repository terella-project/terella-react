import { expect } from "storybook/test";
import preview from "../.storybook/preview";
import { Button, ControlPlaneShell, Panel, THEME_STORAGE_KEY, StatusIndicator } from "../src";

const meta = preview.meta({
  title: "Layout/ControlPlaneShell",
  component: ControlPlaneShell,
  parameters: { bleed: true, docs: { description: { component: "This shell owns its persisted theme. Use its Theme select rather than the Storybook toolbar. Navigation and sign-out links target the consuming application's routes." } } },
  args: {
    surface: "field",
    login: "storybook",
    title: "Terella control plane",
    toolbar: <Button>Refresh</Button>,
    status: <StatusIndicator>Connected</StatusIndicator>,
    children: <Panel title="Field">Shared navigation and persisted themes for Terella surfaces.</Panel>,
  },
  beforeEach: () => {
    const previous = localStorage.getItem(THEME_STORAGE_KEY);
    localStorage.removeItem(THEME_STORAGE_KEY);
    return () => {
      if (previous === null) localStorage.removeItem(THEME_STORAGE_KEY);
      else localStorage.setItem(THEME_STORAGE_KEY, previous);
    };
  },
});

export const Playground = meta.story({
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole("link", { name: "Field" })).toHaveAttribute("aria-current", "page");
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Theme" }), "Terella Light");
    await expect(canvas.getByRole("combobox")).toHaveValue("Terella Light");
    await expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("Terella Light");
    await userEvent.selectOptions(canvas.getByRole("combobox"), "Tokyo Night");
  },
});
export const Planning = meta.story({ args: { surface: "planning" } });
export const Learning = meta.story({ args: { surface: "learning" } });
export const Secrets = meta.story({ args: { surface: "secrets", login: undefined, toolbar: undefined, status: undefined } });
