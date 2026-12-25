import { expect, fn } from "storybook/test";
import preview from "../.storybook/preview";
import { Button, Tabs } from "../src";

const meta = preview.meta({
  title: "Content/Tabs",
  component: Tabs,
  args: {
    label: "Project views",
    onValueChange: fn(),
    items: [
      { value: "overview", label: "Overview", content: "Project overview" },
      { value: "unavailable", label: "Unavailable", content: "Not available", disabled: true },
      { value: "activity", label: "Activity", content: "Recent activity" },
      { value: "settings", label: "Settings", content: "Project settings" },
    ],
  },
});

export const KeyboardNavigation = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("tab", { name: "Overview" }));
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("tab", { name: "Activity" })).toHaveFocus();
    await expect(canvas.getByRole("tabpanel")).toHaveTextContent("Recent activity");
    await userEvent.keyboard("{End}");
    await expect(canvas.getByRole("tab", { name: "Settings" })).toHaveFocus();
    await userEvent.keyboard("{Home}{ArrowLeft}");
    await expect(canvas.getByRole("tab", { name: "Settings" })).toHaveFocus();
    await expect(args.onValueChange).toHaveBeenLastCalledWith("settings");
  },
});
export const WithActions = meta.story({ args: { actions: <Button size="xs">New view</Button>, defaultValue: "activity" } });
export const Controlled = meta.story({ args: { value: "settings" } });
