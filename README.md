# @terella/react

Compact, composable React components with the look and feel of the
[Terella](https://github.com/terella-project/terella) desktop app. Use them to build
different kinds of apps (workspaces, dashboards, settings screens, admin tools)
that all look and behave the same.

The library is UI only. It has no router, backend, state store, or CSS framework
dependency. Your app owns state and navigation; components take ordinary HTML
props, `children`, and explicit callbacks.

## Install

```sh
bun add @terella/react react react-dom
```

React 19 is a peer dependency.

## Usage

Import the stylesheet once, then wrap your UI in `ThemeProvider`. All styles are
scoped beneath the provider's root element (`.tr-root`) and prefixed with `tr-`,
so nothing leaks into the rest of the page.

```tsx
import { useState } from "react";
import "@terella/react/styles.css";
import {
  AppShell, Button, MainContent, NavItem, Sidebar, SidebarSection, StatusBar,
  StatusIndicator, Tabs, ThemeProvider, TitleBar,
} from "@terella/react";

export function App() {
  const [view, setView] = useState("overview");
  return (
    <ThemeProvider style={{ height: "100vh" }}>
      <AppShell
        header={<TitleBar leading=">" title="Acme Console" />}
        sidebar={
          <Sidebar>
            <SidebarSection title="Navigate">
              <NavItem active={view === "overview"} onClick={() => setView("overview")}>Overview</NavItem>
              <NavItem active={view === "settings"} onClick={() => setView("settings")}>Settings</NavItem>
            </SidebarSection>
          </Sidebar>
        }
        footer={<StatusBar><StatusIndicator>Ready</StatusIndicator></StatusBar>}
      >
        <MainContent>
          <Tabs label="Views" items={[
            { value: "output", label: "Output", content: "…" },
            { value: "files", label: "Files", content: "…" },
          ]} />
        </MainContent>
      </AppShell>
    </ThemeProvider>
  );
}
```

`ThemeProvider` renders a `div`; give it a height (or place it in a sized
container) when you use `AppShell` as a full-window layout.

## Components

| Group | Components |
| --- | --- |
| Theme | `ThemeProvider`, `useTheme`, `createTheme`, `themeToStyle`, `tokyoNight`, `catppuccinMocha`, `terellaLight` |
| Layout | `AppShell`, `TitleBar`, `Sidebar`, `SidebarSection`, `NavItem`, `MainContent`, `Panel`, `Toolbar`, `StatusBar`, `StatusSeparator`, `Stack`, `Divider` |
| Controls | `Button`, `IconButton`, `Field`, `TextInput`, `TextArea`, `Select`, `Checkbox` |
| Content and state | `Tabs`, `Badge`, `StatusIndicator`, `Alert`, `EmptyState`, `Skeleton`, `Collapsible`, `Table` |

Notes:

- **Tones.** `Button`, `Badge`, `StatusIndicator`, and `Alert` take a `tone`
  (`neutral`, `blue`, `green`, `red`, `yellow`, `cyan`, `purple`, `orange`,
  `magenta`), matching the desktop app's color-coded workflow buttons.
- **Fields.** `Field` labels a single control and links its `description` and
  `error` through `aria-describedby` and `aria-invalid`.
- **Tabs and Collapsible** work controlled (`value`/`open`) or uncontrolled
  (`defaultValue`/`defaultOpen`). Tabs support arrow keys, Home, and End.
- **AppShell** takes a `sidebarOpen` flag and `sidebarId` so your own toggle
  button can use `aria-controls`. Below 720px wide, the sidebar overlays the content.
- **Table** wraps a native `<table>`; compose it with `thead`, `tbody`, `tr`, `th`, and `td`.

## Themes

Tokyo Night is the default. Catppuccin Mocha is copied from the desktop app, and
Terella Light is a light companion that keeps the same hues (the desktop app
ships dark themes only).

```tsx
import { ThemeProvider, createTheme, terellaLight } from "@terella/react";

const brand = createTheme("Brand", { blue: "#3b82f6", selection: "#1e3a8a" });
const brandLight = createTheme("Brand Light", { blue: "#1d4ed8" }, terellaLight);

<ThemeProvider theme={brand}>…</ThemeProvider>;
```

Every token becomes a CSS custom property on the provider root, such as
`--tr-bg-primary` or `--tr-fg-muted`, which you can use in your own styles.

## Development

```sh
bun install
bun run test           # Vitest + V8 coverage; fails below 100% on any metric
bun run typecheck
bun run build          # dist/index.js, dist/*.d.ts, dist/styles.css
bun run dev            # rebuild dist/ on change
bun run test:consumer  # build, then compile a fixture app against dist/
```

## License

Dual-licensed under MIT or Apache 2.0, with the supplemental terms in
`REVENUE-SHARING.md`, the same as Terella. See `NOTICE`.
