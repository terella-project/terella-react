import { expect } from "storybook/test";
import preview from "../.storybook/preview";
import { Checkbox, Field, Select, Stack, TextArea, TextInput } from "../src";

const meta = preview.meta({
  title: "Controls/Field",
  component: Field,
  subcomponents: { TextInput, TextArea, Select, Checkbox },
  args: { label: "Project name", description: "A short, memorable name.", children: <TextInput placeholder="Untitled" /> },
});

export const Playground = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("textbox", { name: "Project name" }), "Terella");
    await expect(canvas.getByRole("textbox")).toHaveValue("Terella");
  },
});

export const AllControls = meta.story({
  render: () => (
    <Stack style={{ maxWidth: 480 }} gap={16}>
      <Field label="Name" required description="Required project name."><TextInput required defaultValue="Terella" /></Field>
      <Field label="Description"><TextArea rows={3} placeholder="Describe the project" /></Field>
      <Field label="Runtime"><Select defaultValue="bun"><option value="bun">Bun</option><option value="node">Node.js</option></Select></Field>
      <Checkbox defaultChecked>Enable notifications</Checkbox>
      <Checkbox disabled>Unavailable option</Checkbox>
    </Stack>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Runtime" }), "node");
    await expect(canvas.getByRole("combobox")).toHaveValue("node");
    await userEvent.click(canvas.getByRole("checkbox", { name: "Enable notifications" }));
    await expect(canvas.getByRole("checkbox", { name: "Enable notifications" })).not.toBeChecked();
  },
});

export const ValidationAndDisabled = meta.story({
  render: () => (
    <Stack style={{ maxWidth: 480 }} gap={16}>
      <Field label="Project name" error="Enter a project name." required><TextInput required defaultValue="" /></Field>
      <Field label="Managed value" description="Set by your administrator."><TextInput disabled value="Read only" /></Field>
      <Field label="Repository"><TextInput readOnly value="terella-project/terella" /></Field>
    </Stack>
  ),
});
