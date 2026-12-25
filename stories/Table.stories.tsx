import preview from "../.storybook/preview";
import { Badge, Table } from "../src";

const meta = preview.meta({
  title: "Content/Table",
  component: Table,
});

export const Playground = meta.story({
  render: () => <Table>
    <caption>Project tasks</caption>
    <thead><tr><th scope="col">Task</th><th scope="col">Status</th><th scope="col">Updated</th></tr></thead>
    <tbody><tr><td>Design tokens</td><td><Badge tone="green">Complete</Badge></td><td>Today</td></tr>
      <tr><td>Component stories</td><td><Badge tone="blue">In progress</Badge></td><td>Today</td></tr>
      <tr><td>Release notes</td><td><Badge tone="neutral">Queued</Badge></td><td>Yesterday</td></tr></tbody>
  </Table>,
});
export const Empty = meta.story({
  render: () => <Table><caption>Project tasks</caption><thead><tr><th scope="col">Task</th><th scope="col">Status</th></tr></thead>
    <tbody><tr><td colSpan={2}>No tasks found.</td></tr></tbody></Table>,
});
