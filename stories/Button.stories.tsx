import { expect, fn } from "storybook/test";
import preview from "../.storybook/preview";
import { Button, IconButton, Stack, type Tone } from "../src";

const tones: Tone[] = ["neutral", "blue", "green", "red", "yellow", "cyan", "purple", "orange", "magenta"];
const meta = preview.meta({
  title: "Controls/Button",
  component: Button,
  subcomponents: { IconButton },
  args: { children: "Run task", onClick: fn() },
});

export const Playground = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Run task" }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
});

export const TonesAndVariants = meta.story({
  render: () => (
    <Stack gap={16}>
      {(["outline", "solid", "ghost"] as const).map((variant) => (
        <Stack key={variant} direction="row" wrap>
          {tones.map((tone) => <Button key={tone} tone={tone} variant={variant}>{tone} {variant}</Button>)}
        </Stack>
      ))}
    </Stack>
  ),
});

export const States = meta.story({
  render: () => (
    <Stack align="flex-start">
      <Stack direction="row" align="center" wrap>
        <Button leading={<span aria-hidden="true">▶</span>}>With icon</Button>
        <Button size="xs">Extra small</Button>
        <Button disabled>Disabled</Button>
        <Button loading>Running</Button>
        <IconButton aria-label="Add item">+</IconButton>
      </Stack>
      <Button block tone="blue">Full width</Button>
    </Stack>
  ),
});
