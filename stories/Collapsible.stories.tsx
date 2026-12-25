import { expect, fn } from "storybook/test";
import preview from "../.storybook/preview";
import { Collapsible } from "../src";

const meta = preview.meta({
  title: "Content/Collapsible",
  component: Collapsible,
  args: { title: "Advanced options", children: "Additional configuration goes here.", onOpenChange: fn() },
});

export const Playground = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const trigger = canvas.getByRole("button", { name: "Advanced options" });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(trigger);
    await expect(canvas.getByText("Additional configuration goes here.")).toBeVisible();
    await userEvent.keyboard("{Enter}");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
  },
});
export const InitiallyOpen = meta.story({ args: { defaultOpen: true } });
export const Controlled = meta.story({ args: { open: true } });
