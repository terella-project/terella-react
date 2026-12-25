import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Alert, AppShell, Badge, Button, Checkbox, Collapsible, ControlPlaneShell, cx, Dialog, Divider, EmptyState, Field, IconButton,
  MainContent, NavItem, Panel, Select, Sidebar, SidebarSection, Skeleton, Stack, StatusBar,
  StatusIndicator, StatusSeparator, Table, Tabs, TextArea, TextInput, ThemeProvider, TitleBar, Toolbar,
  catppuccinMocha, createTheme, desktopThemes, dracula, findTheme, githubDark, readControlPlaneLogin, readStoredTheme,
  rosePine, synthwave84, terellaLight, themeList, themeToStyle, themes, tokyoNight, usePersistedTheme, useTheme,
  THEME_STORAGE_KEY,
} from "../src";

describe("theme", () => {
  it("converts camelCase tokens to --tr- custom properties", () => {
    const style = themeToStyle(tokyoNight) as Record<string, string>;
    expect(style["--tr-bg-primary"]).toBe("#1a1b26");
    expect(style["--tr-line-highlight"]).toBe("#292e42");
    expect(style.colorScheme).toBe("dark");
  });

  it("creates custom themes from a base, inheriting the color scheme by default", () => {
    const custom = createTheme("Ocean", { blue: "#0af" });
    expect(custom).toEqual({ name: "Ocean", colorScheme: "dark", tokens: { ...tokyoNight.tokens, blue: "#0af" } });
    const light = createTheme("Paper", {}, terellaLight);
    expect(light.colorScheme).toBe("light");
    expect(createTheme("Dim", {}, terellaLight, "dark").colorScheme).toBe("dark");
  });

  it("ports all ten desktop themes in the desktop app's order", () => {
    expect(desktopThemes.map((theme) => theme.name)).toEqual([
      "Tokyo Night", "Catppuccin Mocha", "Dracula", "Nord", "Gruvbox Dark",
      "Solarized Dark", "One Dark Pro", "Rosé Pine", "Synthwave '84", "GitHub Dark",
    ]);
    expect(desktopThemes.every((theme) => theme.colorScheme === "dark")).toBe(true);
  });

  it("lists every bundled theme, ending with Terella Light", () => {
    expect(themeList).toHaveLength(11);
    expect(themeList.at(-1)).toBe(terellaLight);
    expect(new Set(themeList.map((theme) => theme.name)).size).toBe(11);
    expect(Object.values(themes)).toEqual(expect.arrayContaining([...themeList]));
    expect(Object.keys(themes)).toHaveLength(11);
  });

  it("defines all 25 tokens as hex colors in every theme", () => {
    const keys = Object.keys(tokyoNight.tokens).sort();
    expect(keys).toHaveLength(25);
    for (const theme of themeList) {
      expect(Object.keys(theme.tokens).sort()).toEqual(keys);
      for (const value of Object.values(theme.tokens)) expect(value).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it("keeps spot-checked colors identical to the desktop source", () => {
    expect(dracula.tokens.magenta).toBe("#ff79c6");
    expect(rosePine.name).toBe("Rosé Pine");
    expect(synthwave84.name).toBe("Synthwave '84");
    expect(githubDark.tokens.operator).toBe("#ff7b72");
    expect(githubDark.tokens.comment).toBe("#8b949e");
  });

  it("finds themes by name, ignoring case", () => {
    expect(findTheme("dracula")).toBe(dracula);
    expect(findTheme("ROSÉ PINE")).toBe(rosePine);
    expect(findTheme("Terella Light")).toBe(terellaLight);
    expect(findTheme("Missing")).toBeUndefined();
  });

  it("scopes variables to the provider root and shares the theme through context", () => {
    function ThemeName() {
      return <span>{useTheme().name}</span>;
    }
    render(<ThemeProvider data-testid="root"><ThemeName /></ThemeProvider>);
    const root = screen.getByTestId("root");
    expect(root).toHaveClass("tr-root");
    expect(root).toHaveAttribute("data-tr-theme", "Tokyo Night");
    expect(root.style.getPropertyValue("--tr-blue")).toBe("#7aa2f7");
    expect(screen.getByText("Tokyo Night")).toBeInTheDocument();
  });

  it("applies a chosen theme, extra classes, and style overrides", () => {
    render(<ThemeProvider data-testid="root" theme={catppuccinMocha} className="app" style={{ height: 10 }}>x</ThemeProvider>);
    const root = screen.getByTestId("root");
    expect(root).toHaveClass("tr-root", "app");
    expect(root.style.getPropertyValue("--tr-bg-primary")).toBe("#1e1e2e");
    expect(root.style.height).toBe("10px");
  });

  it("defaults useTheme to Tokyo Night outside a provider", () => {
    function ThemeName() {
      return <span>{useTheme().name}</span>;
    }
    render(<ThemeName />);
    expect(screen.getByText("Tokyo Night")).toBeInTheDocument();
  });

  it("joins only truthy class names", () => {
    expect(cx("a", false, null, undefined, "", "b")).toBe("a b");
  });
});

describe("layout", () => {
  it("renders an app shell with header, sidebar, content, and footer", () => {
    render(
      <AppShell data-testid="shell" className="extra" style={{ color: "red" }}
        header={<TitleBar title="Header" />} sidebar={<Sidebar>Side</Sidebar>} sidebarId="nav" footer={<StatusBar>Foot</StatusBar>}>
        <MainContent>Body</MainContent>
      </AppShell>,
    );
    const shell = screen.getByTestId("shell");
    expect(shell).toHaveClass("tr-shell", "extra");
    expect(shell.style.getPropertyValue("--tr-sidebar-width")).toBe("220px");
    expect(shell.style.color).toBe("red");
    expect(document.getElementById("nav")).toBeVisible();
    expect(screen.getByRole("main")).toHaveTextContent("Body");
    expect(screen.getByRole("banner")).toHaveTextContent("Header");
    expect(screen.getByRole("contentinfo")).toHaveTextContent("Foot");
  });

  it("hides a closed sidebar and honors a custom width", () => {
    render(<AppShell data-testid="shell" sidebar={<Sidebar>Side</Sidebar>} sidebarId="nav" sidebarOpen={false} sidebarWidth={300} />);
    expect(document.getElementById("nav")).toHaveAttribute("hidden");
    expect(screen.getByTestId("shell").style.getPropertyValue("--tr-sidebar-width")).toBe("300px");
  });

  it("omits the sidebar region when no sidebar is given", () => {
    const { container } = render(<AppShell />);
    expect(container.querySelector(".tr-shell-sidebar")).toBeNull();
  });

  it("renders a title bar with optional leading icon and actions", () => {
    const { rerender, container } = render(<TitleBar title="Project" leading=">" actions={<button>Theme</button>} className="t" />);
    expect(screen.getByText(">")).toHaveClass("tr-titlebar-icon");
    expect(screen.getByRole("button", { name: "Theme" })).toBeInTheDocument();
    expect(screen.getByRole("banner")).toHaveClass("tr-titlebar", "t");
    rerender(<TitleBar title="Project" />);
    expect(container.querySelector(".tr-titlebar-icon")).toBeNull();
    expect(container.querySelector(".tr-titlebar-actions")).toBeNull();
  });

  it("renders sidebar sections with and without a heading", () => {
    const { container } = render(
      <Sidebar className="s">
        <SidebarSection title="Controls">a</SidebarSection>
        <SidebarSection actions={<button>Add</button>} grow className="g">b</SidebarSection>
        <SidebarSection>c</SidebarSection>
      </Sidebar>,
    );
    expect(screen.getByRole("complementary")).toHaveClass("tr-sidebar", "s");
    expect(screen.getByRole("heading", { name: "Controls" })).toBeInTheDocument();
    const sections = container.querySelectorAll(".tr-sidebar-section");
    expect(sections[1]).toHaveClass("tr-sidebar-section-grow", "g");
    expect(sections[1].querySelector(".tr-section-heading")).not.toBeNull();
    expect(sections[2].querySelector(".tr-section-heading")).toBeNull();
  });

  it("marks the active nav item and forwards clicks", async () => {
    const onClick = vi.fn();
    render(
      <>
        <NavItem active icon="#" trailing={<Badge>3</Badge>} onClick={onClick} className="n">Issues</NavItem>
        <NavItem type="submit">Settings</NavItem>
      </>,
    );
    const active = screen.getByRole("button", { name: /Issues/ });
    expect(active).toHaveAttribute("aria-current", "page");
    expect(active).toHaveAttribute("type", "button");
    expect(active).toHaveClass("tr-nav-item", "tr-nav-active", "n");
    expect(active.querySelector(".tr-nav-icon")).toHaveTextContent("#");
    await userEvent.click(active);
    expect(onClick).toHaveBeenCalledOnce();
    const other = screen.getByRole("button", { name: "Settings" });
    expect(other).not.toHaveAttribute("aria-current");
    expect(other).toHaveAttribute("type", "submit");
    expect(other.querySelector(".tr-nav-icon")).toBeNull();
  });

  it("renders a nav item as a link when href is set", async () => {
    const onClick = vi.fn();
    render(<NavItem href="/field/" active icon="#" onClick={onClick} className="n">Field</NavItem>);
    const link = screen.getByRole("link", { name: /Field/ });
    expect(link).toHaveAttribute("href", "/field/");
    expect(link).toHaveAttribute("aria-current", "page");
    expect(link).toHaveClass("tr-nav-item", "tr-nav-active", "n");
    await userEvent.click(link);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("renders panels with and without headers", () => {
    const { container } = render(
      <>
        <Panel title="Usage" actions={<button>Refresh</button>} className="p">body</Panel>
        <Panel>plain</Panel>
      </>,
    );
    expect(screen.getByRole("heading", { name: "Usage" })).toBeInTheDocument();
    const panels = container.querySelectorAll(".tr-panel");
    expect(panels[0]).toHaveClass("p");
    expect(panels[1].querySelector(".tr-panel-header")).toBeNull();
    expect(panels[1]).toHaveTextContent("plain");
  });

  it("renders a toolbar with a default and an overridden role", () => {
    render(<><Toolbar className="x">a</Toolbar><Toolbar role="group">b</Toolbar></>);
    expect(screen.getByRole("toolbar")).toHaveClass("tr-toolbar", "x");
    expect(screen.getByRole("group")).toHaveTextContent("b");
  });

  it("renders a status bar with optional trailing group and separators", () => {
    const { container, rerender } = render(
      <StatusBar trailing={<span>agent</span>} className="sb">Ready<StatusSeparator className="sep" /></StatusBar>,
    );
    expect(container.querySelectorAll(".tr-statusbar-group")).toHaveLength(2);
    expect(container.querySelector(".tr-statusbar")).toHaveClass("sb");
    expect(container.querySelector(".tr-status-sep")).toHaveClass("sep");
    expect(container.querySelector(".tr-status-sep")).toHaveAttribute("aria-hidden", "true");
    rerender(<StatusBar>Ready</StatusBar>);
    expect(container.querySelectorAll(".tr-statusbar-group")).toHaveLength(1);
  });

  it("lays out stacks with defaults and options", () => {
    render(
      <>
        <Stack data-testid="a" className="c" />
        <Stack data-testid="b" direction="row" gap={2} align="center" justify="end" wrap style={{ padding: 1 }} />
      </>,
    );
    const a = screen.getByTestId("a");
    expect(a).toHaveClass("tr-stack", "c");
    expect(a.style.flexDirection).toBe("column");
    expect(a.style.gap).toBe("8px");
    expect(a.style.flexWrap).toBe("");
    const b = screen.getByTestId("b");
    expect(b.style.flexDirection).toBe("row");
    expect(b.style.gap).toBe("2px");
    expect(b.style.alignItems).toBe("center");
    expect(b.style.justifyContent).toBe("end");
    expect(b.style.flexWrap).toBe("wrap");
    expect(b.style.padding).toBe("1px");
  });

  it("renders a divider", () => {
    render(<Divider className="d" />);
    expect(screen.getByRole("separator")).toHaveClass("tr-divider", "d");
  });
});

describe("controls", () => {
  it("renders buttons with default and custom appearance", async () => {
    const onClick = vi.fn();
    render(
      <>
        <Button onClick={onClick}>Default</Button>
        <Button tone="green" variant="solid" size="xs" block leading={<span>+</span>} type="submit" className="b">Go</Button>
      </>,
    );
    const plain = screen.getByRole("button", { name: "Default" });
    expect(plain).toHaveAttribute("type", "button");
    expect(plain).toHaveAttribute("data-tone", "neutral");
    expect(plain).toHaveAttribute("data-variant", "outline");
    expect(plain).toHaveAttribute("data-size", "sm");
    expect(plain).not.toHaveAttribute("aria-busy");
    expect(plain).not.toHaveClass("tr-button-block");
    await userEvent.click(plain);
    expect(onClick).toHaveBeenCalledOnce();
    const go = screen.getByRole("button", { name: "+ Go" });
    expect(go).toHaveAttribute("type", "submit");
    expect(go).toHaveAttribute("data-tone", "green");
    expect(go).toHaveAttribute("data-variant", "solid");
    expect(go).toHaveAttribute("data-size", "xs");
    expect(go).toHaveClass("tr-button", "tr-button-block", "b");
  });

  it("disables loading and disabled buttons", async () => {
    const onClick = vi.fn();
    render(
      <>
        <Button loading leading={<span>+</span>} onClick={onClick}>Saving</Button>
        <Button disabled>Off</Button>
      </>,
    );
    const saving = screen.getByRole("button", { name: "Saving" });
    expect(saving).toBeDisabled();
    expect(saving).toHaveAttribute("aria-busy", "true");
    expect(saving.querySelector(".tr-spinner")).not.toBeNull();
    expect(saving).not.toHaveTextContent("+");
    await userEvent.click(saving);
    expect(onClick).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Off" })).toBeDisabled();
  });

  it("renders icon buttons with an accessible name", () => {
    render(<IconButton aria-label="Collapse sidebar" className="i">«</IconButton>);
    expect(screen.getByRole("button", { name: "Collapse sidebar" })).toHaveClass("tr-button", "tr-icon-button", "i");
  });

  it("links a field label, description, and error to its control", () => {
    render(
      <Field label="Model" description="Used for new runs" error="Required" required className="f">
        <TextInput />
      </Field>,
    );
    const input = screen.getByRole("textbox", { name: /Model/ });
    expect(input).toHaveAttribute("type", "text");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Used for new runs Required");
    expect(screen.getByRole("alert")).toHaveTextContent("Required");
    expect(document.querySelector(".tr-field")).toHaveClass("f");
    expect(document.querySelector(".tr-field-required")).not.toBeNull();
  });

  it("uses a provided control id and omits optional field parts", () => {
    render(<Field label="Name" controlId="name"><TextInput /></Field>);
    const input = screen.getByRole("textbox", { name: "Name" });
    expect(input).toHaveAttribute("id", "name");
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(input).not.toHaveAttribute("aria-describedby");
    expect(document.querySelector(".tr-field-required")).toBeNull();
    expect(document.querySelector(".tr-field-description")).toBeNull();
  });

  it("lets explicit control props win over field context", () => {
    render(
      <Field label="Path" description="Hint">
        <TextInput id="own" aria-invalid="false" aria-describedby="extra" type="search" className="x" />
      </Field>,
    );
    const input = screen.getByRole("searchbox");
    expect(input).toHaveAttribute("id", "own");
    expect(input).toHaveAttribute("aria-invalid", "false");
    expect(input.getAttribute("aria-describedby")).toMatch(/^extra .+-description$/);
    expect(input).toHaveClass("tr-input", "x");
  });

  it("renders standalone controls without field wiring", () => {
    render(
      <>
        <TextInput aria-label="Search" />
        <TextArea aria-label="Notes" className="ta" />
        <Select aria-label="Theme" className="se"><option>Dark</option></Select>
        <Checkbox aria-label="Bare" className="cb" />
      </>,
    );
    expect(screen.getByRole("textbox", { name: "Search" })).not.toHaveAttribute("id");
    expect(screen.getByRole("textbox", { name: "Notes" })).toHaveClass("tr-input", "tr-textarea", "ta");
    expect(screen.getByRole("combobox", { name: "Theme" })).toHaveClass("tr-input", "tr-select", "se");
    const bare = screen.getByRole("checkbox", { name: "Bare" });
    expect(bare).toHaveClass("tr-checkbox-input", "cb");
    expect(bare.closest("label")).toBeNull();
  });

  it("wires text areas, selects, and checkboxes inside fields", async () => {
    const onChange = vi.fn();
    render(
      <>
        <Field label="Notes" error="Too short"><TextArea /></Field>
        <Field label="Agent"><Select><option>claude</option></Select></Field>
        <Field label="Options"><Checkbox onChange={onChange}>Auto-merge</Checkbox></Field>
      </>,
    );
    expect(screen.getByRole("textbox", { name: "Notes" })).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("combobox", { name: "Agent" })).toBeInTheDocument();
    const box = screen.getByRole("checkbox");
    expect(box.closest("label")).toHaveClass("tr-checkbox");
    await userEvent.click(screen.getByText("Auto-merge"));
    expect(box).toBeChecked();
    expect(onChange).toHaveBeenCalledOnce();
  });
});

const tabItems = [
  { value: "output", label: "Output", content: "Output panel" },
  { value: "files", label: "Files", content: "Files panel" },
  { value: "locked", label: "Locked", content: "Locked panel", disabled: true },
  { value: "security", label: "Security", content: "Security panel" },
];

describe("Tabs", () => {
  it("selects the first enabled tab by default and switches on click", async () => {
    const onValueChange = vi.fn();
    render(<Tabs label="Views" items={tabItems} onValueChange={onValueChange} className="t" />);
    expect(screen.getByRole("tablist", { name: "Views" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Output" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Output panel");
    await userEvent.click(screen.getByRole("tab", { name: "Files" }));
    expect(onValueChange).toHaveBeenCalledWith("files");
    const panel = screen.getByRole("tabpanel");
    expect(panel).toHaveTextContent("Files panel");
    expect(panel).toHaveAccessibleName("Files");
    expect(document.querySelector(".tr-tab-actions")).toBeNull();
  });

  it("supports arrow, Home, and End keys and skips disabled tabs", async () => {
    render(<Tabs label="Views" items={tabItems} defaultValue="files" actions={<button>Follow</button>} />);
    const user = userEvent.setup();
    const files = screen.getByRole("tab", { name: "Files" });
    expect(files).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("tab", { name: "Output" })).toHaveAttribute("tabindex", "-1");
    files.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Security" })).toHaveFocus();
    expect(screen.getByRole("tab", { name: "Security" })).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Output" })).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("tab", { name: "Security" })).toHaveFocus();
    await user.keyboard("{Home}");
    expect(screen.getByRole("tab", { name: "Output" })).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{End}");
    expect(screen.getByRole("tab", { name: "Security" })).toHaveAttribute("aria-selected", "true");
    await user.keyboard("a");
    expect(screen.getByRole("tab", { name: "Security" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("button", { name: "Follow" })).toBeInTheDocument();
  });

  it("works as a controlled component", async () => {
    const onValueChange = vi.fn();
    function Controlled() {
      const [value, setValue] = useState("files");
      return <Tabs label="Views" items={tabItems} value={value} onValueChange={(next) => { onValueChange(next); setValue(next); }} />;
    }
    render(<Controlled />);
    expect(screen.getByRole("tab", { name: "Files" })).toHaveAttribute("aria-selected", "true");
    await userEvent.click(screen.getByRole("tab", { name: "Security" }));
    expect(onValueChange).toHaveBeenCalledWith("security");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Security panel");
  });

  it("stays on the controlled value when the parent does not update it", async () => {
    render(<Tabs label="Views" items={tabItems} value="output" />);
    await userEvent.click(screen.getByRole("tab", { name: "Files" }));
    expect(screen.getByRole("tab", { name: "Output" })).toHaveAttribute("aria-selected", "true");
  });

  it("falls back to the first enabled tab when the value is disabled", () => {
    render(<Tabs label="Views" items={tabItems} value="locked" />);
    expect(screen.getByRole("tab", { name: "Output" })).toHaveAttribute("aria-selected", "true");
  });

  it("renders an empty tab list", () => {
    render(<Tabs label="Empty" items={[]} />);
    expect(screen.getByRole("tablist", { name: "Empty" })).toBeEmptyDOMElement();
  });
});

describe("content and state", () => {
  it("renders badges with tones", () => {
    render(<><Badge>n</Badge><Badge tone="red" className="b">r</Badge></>);
    expect(screen.getByText("n")).toHaveAttribute("data-tone", "neutral");
    expect(screen.getByText("r")).toHaveAttribute("data-tone", "red");
    expect(screen.getByText("r")).toHaveClass("tr-badge", "b");
  });

  it("renders status indicators with optional pulse", () => {
    render(<><StatusIndicator>Ready</StatusIndicator><StatusIndicator tone="yellow" pulse className="s">Working</StatusIndicator></>);
    const ready = screen.getByText("Ready");
    expect(ready).toHaveAttribute("data-tone", "green");
    expect(ready.querySelector(".tr-status-dot")).not.toHaveClass("tr-pulse");
    const working = screen.getByText("Working");
    expect(working).toHaveAttribute("data-tone", "yellow");
    expect(working).toHaveClass("s");
    expect(working.querySelector(".tr-status-dot")).toHaveClass("tr-pulse");
  });

  it("renders alerts with default and custom roles", () => {
    render(<><Alert heading="Saved">Settings stored</Alert><Alert role="alert" tone="red" className="a">Failed</Alert></>);
    const status = screen.getByRole("status");
    expect(status).toHaveAttribute("data-tone", "blue");
    expect(status.querySelector(".tr-alert-heading")).toHaveTextContent("Saved");
    const alert = screen.getByRole("alert");
    expect(alert).toHaveAttribute("data-tone", "red");
    expect(alert).toHaveClass("a");
    expect(alert.querySelector(".tr-alert-heading")).toBeNull();
  });

  it("renders empty states with optional parts", () => {
    const { container, rerender } = render(
      <EmptyState title="No events" icon=">" action={<button>Run</button>} className="e">Start a run</EmptyState>,
    );
    expect(screen.getByRole("heading", { name: "No events" })).toBeInTheDocument();
    expect(container.querySelector(".tr-empty-icon")).toHaveTextContent(">");
    expect(container.querySelector(".tr-empty-body")).toHaveTextContent("Start a run");
    expect(screen.getByRole("button", { name: "Run" })).toBeInTheDocument();
    rerender(<EmptyState title="Nothing" />);
    expect(container.querySelector(".tr-empty-icon")).toBeNull();
    expect(container.querySelector(".tr-empty-body")).toBeNull();
  });

  it("renders hidden skeleton placeholders with optional size", () => {
    render(<><Skeleton data-testid="a" /><Skeleton data-testid="b" width={120} height="2em" className="s" style={{ margin: 1 }} /></>);
    const a = screen.getByTestId("a");
    expect(a).toHaveAttribute("aria-hidden", "true");
    expect(a.style.width).toBe("");
    const b = screen.getByTestId("b");
    expect(b).toHaveClass("tr-skeleton", "s");
    expect(b.style.width).toBe("120px");
    expect(b.style.height).toBe("2em");
    expect(b.style.margin).toBe("1px");
  });

  it("toggles an uncontrolled collapsible", async () => {
    const onOpenChange = vi.fn();
    render(<Collapsible title="Advanced" onOpenChange={onOpenChange} className="c">Hidden settings</Collapsible>);
    const trigger = screen.getByRole("button", { name: "Advanced" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText("Hidden settings")).not.toBeVisible();
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Hidden settings")).toBeVisible();
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it("starts open with defaultOpen and toggles without a callback", async () => {
    render(<Collapsible title="Details" defaultOpen>Body</Collapsible>);
    const trigger = screen.getByRole("button", { name: "Details" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("follows the open prop when controlled", async () => {
    const onOpenChange = vi.fn();
    render(<Collapsible title="Locked" open onOpenChange={onOpenChange}>Body</Collapsible>);
    const trigger = screen.getByRole("button", { name: "Locked" });
    await userEvent.click(trigger);
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
  });

  it("renders a scrollable native table", () => {
    render(
      <Table className="t">
        <thead><tr><th>File</th></tr></thead>
        <tbody><tr><td>src/lib.rs</td></tr></tbody>
      </Table>,
    );
    const table = screen.getByRole("table");
    expect(table).toHaveClass("tr-table", "t");
    expect(table.parentElement).toHaveClass("tr-table-scroll");
    expect(screen.getByRole("columnheader", { name: "File" })).toBeInTheDocument();
  });

  it("hides a closed dialog and closes an open one from escape, backdrop, and the close button", async () => {
    const onClose = vi.fn();
    const { rerender } = render(<Dialog open={false} title="Settings" onClose={onClose}>Body</Dialog>);
    expect(screen.queryByRole("dialog")).toBeNull();
    rerender(<Dialog open title="Settings" onClose={onClose} actions={<button>Save</button>} className="d">Body</Dialog>);
    const dialog = screen.getByRole("dialog", { name: "Settings" });
    expect(dialog).toHaveClass("tr-dialog", "d");
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);
    await userEvent.keyboard("a");
    expect(onClose).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledTimes(2);
    await userEvent.click(dialog);
    expect(onClose).toHaveBeenCalledTimes(2);
    await userEvent.click(dialog.parentElement!);
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it("omits dialog actions when none are given", () => {
    render(<Dialog open title="Help" onClose={() => {}}>Notes</Dialog>);
    expect(document.querySelector(".tr-dialog-actions")).toBeNull();
  });
});

describe("persisted theme and control plane shell", () => {
  afterEach(() => {
    localStorage.clear();
    delete (globalThis as { __TERELLA_LOGIN__?: string }).__TERELLA_LOGIN__;
  });

  it("reads Tokyo Night when storage is empty, missing, or invalid", () => {
    expect(readStoredTheme()).toBe(tokyoNight);
    expect(readStoredTheme(undefined)).toBe(tokyoNight);
    localStorage.setItem(THEME_STORAGE_KEY, "Dracula");
    expect(readStoredTheme().name).toBe("Dracula");
    localStorage.setItem(THEME_STORAGE_KEY, "Missing");
    expect(readStoredTheme()).toBe(tokyoNight);
    expect(readStoredTheme({ getItem() { throw new Error("blocked"); } })).toBe(tokyoNight);
  });

  it("persists a chosen theme", async () => {
    function Probe() {
      const [theme, setTheme] = usePersistedTheme();
      return <button onClick={() => setTheme(dracula)}>{theme.name}</button>;
    }
    render(<Probe />);
    expect(screen.getByRole("button")).toHaveTextContent("Tokyo Night");
    await userEvent.click(screen.getByRole("button"));
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("Dracula");
    expect(screen.getByRole("button")).toHaveTextContent("Dracula");
  });

  it("keeps the in-memory theme when storage writes fail", async () => {
    const setItem = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("quota");
    });
    function Probe() {
      const [theme, setTheme] = usePersistedTheme();
      return <button onClick={() => setTheme(dracula)}>{theme.name}</button>;
    }
    render(<Probe />);
    await userEvent.click(screen.getByRole("button"));
    expect(screen.getByRole("button")).toHaveTextContent("Dracula");
    setItem.mockRestore();
  });

  it("renders the shared control-plane chrome and switches themes", async () => {
    render(
      <ControlPlaneShell surface="planning" login="ada" title="Planning" toolbar={<span>Zoom</span>} status="Ready">
        Timeline
      </ControlPlaneShell>,
    );
    expect(screen.getByRole("banner")).toHaveTextContent("Planning");
    expect(screen.getByText("ada")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Planning" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Field" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("link", { name: "Sign out" })).toHaveAttribute("href", "/auth/logout");
    expect(screen.getByRole("toolbar")).toHaveTextContent("Zoom");
    expect(screen.getByRole("contentinfo")).toHaveTextContent("Ready");
    expect(screen.getByRole("main")).toHaveTextContent("Timeline");
    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Theme" }), "Dracula");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("Dracula");
    expect(document.querySelector("[data-tr-theme]")).toHaveAttribute("data-tr-theme", "Dracula");
  });

  it("omits optional chrome and ignores an unknown theme value", async () => {
    render(<ControlPlaneShell surface="field">Body</ControlPlaneShell>);
    expect(screen.queryByRole("toolbar")).toBeNull();
    expect(screen.queryByRole("contentinfo")).toBeNull();
    expect(screen.queryByText("ada")).toBeNull();
    const select = screen.getByRole("combobox", { name: "Theme" }) as HTMLSelectElement;
    await userEvent.selectOptions(select, "Tokyo Night");
    select.value = "Missing";
    select.dispatchEvent(new Event("change", { bubbles: true }));
    expect(document.querySelector("[data-tr-theme]")).toHaveAttribute("data-tr-theme", "Tokyo Night");
  });

  it("reads an injected control-plane login", () => {
    expect(readControlPlaneLogin()).toBeUndefined();
    (globalThis as { __TERELLA_LOGIN__?: unknown }).__TERELLA_LOGIN__ = 1;
    expect(readControlPlaneLogin()).toBeUndefined();
    (globalThis as { __TERELLA_LOGIN__?: string }).__TERELLA_LOGIN__ = "";
    expect(readControlPlaneLogin()).toBeUndefined();
    (globalThis as { __TERELLA_LOGIN__?: string }).__TERELLA_LOGIN__ = "ada";
    expect(readControlPlaneLogin()).toBe("ada");
  });
});
