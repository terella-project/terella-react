import preview from "../.storybook/preview";
import { Alert, Badge, Button, EmptyState, Skeleton, Stack, StatusIndicator, type Tone } from "../src";

const tones: Tone[] = ["neutral", "blue", "green", "red", "yellow", "cyan", "purple", "orange", "magenta"];
const meta = preview.meta({
  title: "Content/Feedback",
  component: Alert,
  subcomponents: { Badge, StatusIndicator, EmptyState, Skeleton },
  args: { heading: "Changes saved", children: "Your project is up to date.", tone: "green" },
});

export const Playground = meta.story({});
export const Alerts = meta.story({
  render: () => <Stack>{tones.map((tone) => <Alert key={tone} tone={tone} heading={tone}>A message using the {tone} tone.</Alert>)}</Stack>,
});
export const BadgesAndStatus = meta.story({
  render: () => <Stack gap={16}><Stack direction="row" wrap>{tones.map((tone) => <Badge key={tone} tone={tone}>{tone}</Badge>)}</Stack>
    <Stack direction="row" wrap>{tones.map((tone) => <StatusIndicator key={tone} tone={tone} pulse={tone === "blue"}>{tone}</StatusIndicator>)}</Stack></Stack>,
});
export const Empty = meta.story({
  render: () => <EmptyState title="No tasks yet" icon="◇" action={<Button tone="blue">Create task</Button>}>Tasks will appear here when you create them.</EmptyState>,
});
export const Loading = meta.story({
  render: () => <Stack aria-label="Loading content" role="status"><span>Loading…</span><Skeleton width="40%" height={18} /><Skeleton height={12} /><Skeleton width="75%" height={12} /><Skeleton height={100} /></Stack>,
});
