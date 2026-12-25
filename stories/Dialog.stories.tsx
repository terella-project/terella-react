import { useState } from "react";
import { expect, fn } from "storybook/test";
import preview from "../.storybook/preview";
import { Button, Dialog, type DialogProps } from "../src";

function DialogExample(args: DialogProps) {
  const [open, setOpen] = useState(args.open);
  function close() { setOpen(false); args.onClose(); }
  return <>
    <Button onClick={() => setOpen(true)}>Open dialog</Button>
    <Dialog {...args} open={open} onClose={close} actions={<Button onClick={close}>Done</Button>} />
  </>;
}

const meta = preview.meta({
  title: "Content/Dialog",
  component: Dialog,
  args: { open: false, title: "Project details", children: "Review the project details before continuing.", onClose: fn() },
  render: (args) => <DialogExample {...args} />,
});

export const Playground = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Open dialog" }));
    await expect(canvas.getByRole("dialog", { name: "Project details" })).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await expect(canvas.queryByRole("dialog")).not.toBeInTheDocument();
    await expect(args.onClose).toHaveBeenCalledOnce();
    await userEvent.click(canvas.getByRole("button", { name: "Open dialog" }));
    await userEvent.click(canvas.getByRole("button", { name: "Close" }));
    await expect(canvas.queryByRole("dialog")).not.toBeInTheDocument();
  },
});
export const InitiallyOpen = meta.story({ args: { open: true } });
