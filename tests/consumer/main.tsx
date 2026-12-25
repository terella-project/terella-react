// Compiles and renders against the built package (dist/) to prove the
// published entry points, types, and stylesheet work for a consumer.
import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "@terella/react/styles.css";
import {
  Alert, AppShell, Badge, Button, Checkbox, Collapsible, EmptyState, Field, IconButton, MainContent,
  NavItem, Panel, Select, Sidebar, SidebarSection, Skeleton, Stack, StatusBar, StatusIndicator,
  StatusSeparator, Table, Tabs, TextArea, TextInput, ThemeProvider, TitleBar, Toolbar, themes,
  type TerellaTheme,
} from "@terella/react";

const themeList: TerellaTheme[] = Object.values(themes);

function Fixture() {
  const [theme, setTheme] = useState(themeList[0]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [nav, setNav] = useState("overview");
  const [name, setName] = useState("");
  return (
    <ThemeProvider theme={theme} style={{ height: "100%" }}>
      <AppShell
        sidebarOpen={sidebarOpen}
        sidebarId="fixture-sidebar"
        header={
          <TitleBar leading=">" title="Consumer Fixture" actions={
            <>
              <IconButton aria-label="Toggle sidebar" aria-controls="fixture-sidebar" aria-expanded={sidebarOpen}
                onClick={() => setSidebarOpen(!sidebarOpen)}>≡</IconButton>
              <Select aria-label="Theme" value={theme.name}
                onChange={(event) => setTheme(themeList.find((t) => t.name === event.target.value)!)}>
                {themeList.map((t) => <option key={t.name}>{t.name}</option>)}
              </Select>
            </>
          } />
        }
        sidebar={
          <Sidebar>
            <SidebarSection title="Navigate">
              {["overview", "activity", "settings"].map((item) => (
                <NavItem key={item} icon="#" active={nav === item} onClick={() => setNav(item)}>{item}</NavItem>
              ))}
            </SidebarSection>
            <SidebarSection title="Actions" grow>
              <Stack gap={4}>
                <Button tone="green" block>Start</Button>
                <Button tone="cyan" block>Plan</Button>
                <Button tone="red" block disabled>Stop</Button>
              </Stack>
            </SidebarSection>
          </Sidebar>
        }
        footer={
          <StatusBar trailing={<><span>3 issues</span><StatusSeparator /><span>{theme.name}</span></>}>
            <StatusIndicator pulse>Working</StatusIndicator>
          </StatusBar>
        }
      >
        <MainContent>
          <Toolbar aria-label="Filters">
            <Badge tone="blue">{nav}</Badge>
            <Button size="xs" loading>Syncing</Button>
          </Toolbar>
          <Tabs label="Views" actions={<Checkbox defaultChecked>Follow</Checkbox>} items={[
            { value: "panels", label: "Panels", content: (
              <Stack gap={10}>
                <Alert heading="Heads up">Components render from the built package.</Alert>
                <Panel title="Profile" actions={<Button size="xs" tone="blue">Save</Button>}>
                  <Stack gap={8}>
                    <Field label="Name" description="Shown to teammates" error={name ? undefined : "Required"} required>
                      <TextInput value={name} onChange={(event) => setName(event.target.value)} placeholder="Ada" />
                    </Field>
                    <Field label="Bio"><TextArea placeholder="About you" /></Field>
                  </Stack>
                </Panel>
                <Collapsible title="Advanced">
                  <Skeleton width="60%" />
                </Collapsible>
              </Stack>
            ) },
            { value: "table", label: "Table", content: (
              <Table>
                <thead><tr><th>File</th><th>Status</th></tr></thead>
                <tbody>
                  <tr><td>src/lib.rs</td><td><Badge tone="yellow">modified</Badge></td></tr>
                  <tr><td>README.md</td><td><Badge tone="green">created</Badge></td></tr>
                </tbody>
              </Table>
            ) },
            { value: "empty", label: "Empty", content: <EmptyState icon=">" title="No events yet">Start a run to see output.</EmptyState> },
          ]} />
        </MainContent>
      </AppShell>
    </ThemeProvider>
  );
}

createRoot(document.getElementById("root")!).render(<StrictMode><Fixture /></StrictMode>);
