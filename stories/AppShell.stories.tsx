import { useState } from "react";
import { expect } from "storybook/test";
import preview from "../.storybook/preview";
import { AppShell, Button, MainContent, NavItem, Panel, Sidebar, SidebarSection, StatusBar, StatusIndicator, StatusSeparator, TitleBar } from "../src";

function ShellExample() {
  const [open, setOpen] = useState(true);
  const [page, setPage] = useState("Overview");
  return (
    <AppShell sidebarId="story-sidebar" sidebarOpen={open}
      header={<TitleBar title="Terella" leading=">" actions={<Button aria-controls="story-sidebar" aria-expanded={open} onClick={() => setOpen(!open)}>Toggle sidebar</Button>} />}
      sidebar={<Sidebar aria-label="Application navigation"><SidebarSection title="Workspace">
        {["Overview", "Activity", "Settings"].map((name) => <NavItem key={name} active={page === name} onClick={() => setPage(name)}>{name}</NavItem>)}
        <NavItem href="#documentation">Documentation</NavItem>
      </SidebarSection></Sidebar>}
      footer={<StatusBar trailing="Local"><StatusIndicator>Ready</StatusIndicator><StatusSeparator />All changes saved</StatusBar>}>
      <MainContent><Panel title={page}>Compose your application from the shared layout components.</Panel></MainContent>
    </AppShell>
  );
}

const meta = preview.meta({
  title: "Layout/AppShell",
  component: AppShell,
  subcomponents: { TitleBar, Sidebar, SidebarSection, NavItem, MainContent, StatusBar, StatusSeparator },
  parameters: { bleed: true },
  render: () => <ShellExample />,
});

export const Playground = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Activity" }));
    await expect(canvas.getByRole("heading", { name: "Activity" })).toBeVisible();
    const toggle = canvas.getByRole("button", { name: "Toggle sidebar" });
    await userEvent.click(toggle);
    await expect(canvas.queryByRole("complementary")).not.toBeInTheDocument();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(toggle);
    await expect(canvas.getByRole("complementary")).toBeVisible();
  },
});
