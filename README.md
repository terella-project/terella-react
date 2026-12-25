# @terella-project/react

Compact, composable React components with the look and feel of the
[Terella](https://github.com/terella-project/terella) desktop app. Use them to build
different kinds of apps (workspaces, dashboards, settings screens, admin tools)
that all look and behave the same.

The library is UI only. It has no router, backend, state store, or CSS framework
dependency. Your app owns state and navigation; components take ordinary HTML
props, `children`, and explicit callbacks.

## Install

The package is published to GitHub Packages, so installs need a GitHub token
with the `read:packages` scope. Point the `@terella-project` scope at GitHub
Packages in your project's `.npmrc` (Bun and npm both read it):

```ini
@terella-project:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

Then install it with React:

```sh
export GITHUB_TOKEN=<token with read:packages>   # or: export GITHUB_TOKEN="$(gh auth token)"
bun add @terella-project/react react react-dom
```

In GitHub Actions, the workflow's `GITHUB_TOKEN` works if the consuming repository
has been granted access to the package in its package settings.

React 19 is a peer dependency.

## Usage

Import the stylesheet once, then wrap your UI in `ThemeProvider`. All styles are
scoped beneath the provider's root element (`.tr-root`) and prefixed with `tr-`,
so nothing leaks into the rest of the page.

```tsx
import { useState } from "react";
import "@terella-project/react/styles.css";
import {
  AppShell, Button, MainContent, NavItem, Sidebar, SidebarSection, StatusBar,
  StatusIndicator, Tabs, ThemeProvider, TitleBar,
} from "@terella-project/react";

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
| Theme | `ThemeProvider`, `useTheme`, `createTheme`, `findTheme`, `themeToStyle`, `themes`, `themeList`, `desktopThemes`, and one export per theme |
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

All ten desktop app themes are included, with identical colors and in the same
order: Tokyo Night (the default), Catppuccin Mocha, Dracula, Nord, Gruvbox Dark,
Solarized Dark, One Dark Pro, Rosé Pine, Synthwave '84, and GitHub Dark. They are
exported individually (`dracula`, `rosePine`, …) and as `desktopThemes`.

Terella Light is an extra light theme that keeps Tokyo Night's hues, since the
desktop app ships dark themes only. `themeList` holds all eleven, and
`findTheme(name)` looks one up by name, ignoring case, like the desktop app's
`Theme::by_name`.

```tsx
<Select value={theme.name} onChange={(e) => setTheme(findTheme(e.target.value)!)}>
  {themeList.map((t) => <option key={t.name}>{t.name}</option>)}
</Select>
```

```tsx
import { ThemeProvider, createTheme, terellaLight } from "@terella-project/react";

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
bun run sync:themes    # regenerate src/palettes.ts from ../terella's custom_themes.rs
bun run sync:themes --check  # fail if src/palettes.ts no longer matches the Rust source
```

`src/palettes.ts` is generated; change the desktop app's `custom_themes.rs` and
rerun `sync:themes` instead of editing it by hand.

## Releasing

`.github/workflows/publish.yml` publishes to GitHub Packages when a `v*` tag is
pushed. It first checks that the tag matches `package.json`'s version, then runs
the type check, the tests (100% coverage required), and the consumer build.

```sh
# bump "version" in package.json, commit, then:
git tag v0.1.0
git push origin main v0.1.0
```

Running the workflow manually (workflow_dispatch) publishes the version
currently in `package.json`.

## License

Dual-licensed under MIT or Apache 2.0, with the supplemental terms in
`REVENUE-SHARING.md`, the same as Terella. See `NOTICE`.
