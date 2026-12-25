import preview from "../.storybook/preview";
import { Button, Divider, Panel, Stack, Toolbar } from "../src";

const meta = preview.meta({
  title: "Layout/Panel",
  component: Panel,
  subcomponents: { Toolbar, Stack, Divider },
  args: { title: "Project", children: "A bordered surface with an optional heading and actions." },
});

export const Playground = meta.story({});
export const WithToolbar = meta.story({
  render: () => (
    <Panel title="Files" actions={<Button size="xs">Add file</Button>}>
      <Stack gap={16}>
        <Toolbar aria-label="File actions"><Button>Refresh</Button><Button tone="blue">Upload</Button></Toolbar>
        <Divider />
        <Stack direction="row" wrap justify="space-between"><span>README.md</span><span>Updated just now</span></Stack>
        <Stack direction="row" wrap justify="space-between"><span>package.json</span><span>Updated yesterday</span></Stack>
      </Stack>
    </Panel>
  ),
});
