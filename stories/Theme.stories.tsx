import preview from "../.storybook/preview";
import { Badge, Button, Panel, Stack, ThemeProvider, themeList, useTheme } from "../src";

function Palette() {
  const theme = useTheme();
  return <Panel title={theme.name}><Stack direction="row" wrap gap={16}>
    {Object.entries(theme.tokens).map(([name, color]) => (
      <Stack key={name} gap={4} style={{ width: 128 }}>
        <div style={{ height: 40, background: color, border: "1px solid var(--tr-border)", borderRadius: 3 }} />
        <strong>{name}</strong><code>{color}</code>
      </Stack>
    ))}
  </Stack></Panel>;
}

const meta = preview.meta({
  title: "Theme/Palettes",
  component: ThemeProvider,
  parameters: { docs: { description: { component: "Use the Theme toolbar to preview any story in all eleven bundled themes. Each ThemeProvider scopes its tokens to its subtree." } } },
});
export const ActivePalette = meta.story({ render: () => <Palette /> });
export const AllThemes = meta.story({
  render: () => <Stack gap={16}>{themeList.map((theme) => (
    <ThemeProvider key={theme.name} theme={theme} style={{ padding: 16, borderRadius: 3 }}>
      <Panel title={theme.name}><Stack direction="row" wrap align="center"><span>Compact, composable application UI.</span>
        <Button tone="blue">Primary action</Button><Badge tone="green">Ready</Badge></Stack></Panel>
    </ThemeProvider>
  ))}</Stack>,
});
