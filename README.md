<p align="center">
  <img src="docs/hero.png" alt="Terella React components in the Tokyo Night, Terella Light, and Catppuccin Mocha themes: an app shell with a runs table, status badges with a release checklist, and a workflow form" width="100%">
</p>

# @terella-project/react

Compact, composable React components with the look and feel of the
[Terella](https://github.com/terella-project/terella) desktop app. Use them to build
different kinds of apps (workspaces, dashboards, settings screens, admin tools)
that all look and behave the same.

The library is UI only. It has no router, backend, state store, or CSS framework
dependency. Your app owns state and navigation; components take ordinary HTML
props, `children`, and explicit callbacks.

## Install

The package is published privately to
[GitHub Packages](https://github.com/orgs/terella-project/packages/npm/package/react),
so installs need a GitHub token with the `read:packages` scope from an account
that can read `terella-project/terella-react`.

1. Point the `@terella-project` scope at GitHub Packages in your project's
   `.npmrc` (Bun and npm both read it):

   ```ini
   @terella-project:registry=https://npm.pkg.github.com
   //npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
   ```

2. Export a token and install the package with React:

   ```sh
   export GITHUB_TOKEN="$(gh auth token)"   # or any token with read:packages
   bun add @terella-project/react react react-dom
   ```

   If `gh auth token` lacks the scope, run `gh auth refresh -s read:packages`.

React 19 is a peer dependency.

### Installing in GitHub Actions

A workflow in another repository can use its own `GITHUB_TOKEN`, but only after
that repository is granted access to the package:

1. Open the [package page](https://github.com/orgs/terella-project/packages/npm/package/react) and choose **Package settings**.
2. Under **Manage Actions access**, add the consuming repository with the **Read** role.
3. Give the consuming job `packages: read` and pass the token at install time:

   ```yaml
   permissions:
     contents: read
     packages: read
   steps:
     - uses: actions/checkout@v7
     - uses: oven-sh/setup-bun@v2
     - run: bun install --frozen-lockfile
       env:
         GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
   ```

   This relies on the `.npmrc` from step 1 above being committed to that repository.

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
| Theme | `ThemeProvider`, `useTheme`, `usePersistedTheme`, `readStoredTheme`, `createTheme`, `findTheme`, `themeToStyle`, `themes`, `themeList`, `desktopThemes`, and one export per theme |
| Layout | `AppShell`, `TitleBar`, `Sidebar`, `SidebarSection`, `NavItem`, `MainContent`, `Panel`, `Toolbar`, `StatusBar`, `StatusSeparator`, `Stack`, `Divider`, `ControlPlaneShell` |
| Controls | `Button`, `IconButton`, `Field`, `TextInput`, `TextArea`, `Select`, `Checkbox` |
| Content and state | `Tabs`, `Badge`, `StatusIndicator`, `Alert`, `EmptyState`, `Skeleton`, `Collapsible`, `Table`, `Dialog` |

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

### Start everything with Muxox

With Bun and Muxox 1.9.5 (or a compatible newer 1.x release) installed, run
these commands from the repository root:

```sh
bun install --frozen-lockfile  # once after cloning, and when dependencies change
muxox
```

`muxox.toml` starts both development services:

| Service | Behavior |
| --- | --- |
| `library` | Runs a full package build, then the Vite JavaScript watcher. Rerun `bun run build` when declarations or the copied stylesheet need refreshing. |
| `storybook` | Serves the component workshop at `http://127.0.0.1:6006`. |

Muxox prints its dashboard URL on an available port. Press Ctrl+C to stop all
managed services, or use `muxox --raw` for plain log streaming. No backend or
separate demo application is needed.

The embedded **Streamable HTTP MCP** server is enabled at
**`http://127.0.0.1:47163/mcp`**, using the fixed port **47163** and a
localhost-only bind. Add that URL to your MCP client's HTTP server
configuration to inspect services and logs. It exposes `list_services`,
`get_logs`, `start_service`, and `stop_service`, with service names `library`
and `storybook`. MCP works in default web mode and `--raw`, not `--tui`, and
is available only while Muxox is running. Keep it bound to localhost.

Ports `6006` and `47163` must be free before starting. Stop conflicting
processes instead of running duplicate service instances.

### Individual commands

```sh
bun install
bunx playwright install chromium  # once, for browser story tests
bun run storybook      # component workshop at http://localhost:6006
bun run build-storybook # static workshop in storybook-static/
bun run test           # unit + Chromium stories; fails below 100% coverage on any metric
bun run test:unit      # happy-dom component tests only
bun run test:storybook # Chromium story render and interaction tests only
bun run typecheck
bun run build          # dist/index.js, dist/*.d.ts, dist/styles.css
bun run dev            # rebuild dist/ on change
bun run test:consumer  # build, then compile a fixture app against dist/
bun run sync:themes    # regenerate src/palettes.ts from ../terella's custom_themes.rs
bun run sync:themes --check  # fail if src/palettes.ts no longer matches the Rust source
```

`src/palettes.ts` is generated; change the desktop app's `custom_themes.rs` and
rerun `sync:themes` instead of editing it by hand.

### Storybook

Stories in `stories/` document every component group, with editable controls,
generated API docs, and interaction tests. The **Theme** toolbar previews all
eleven bundled themes. `ControlPlaneShell` owns its persisted theme, so use its
in-story select instead; its story restores the previous storage value on cleanup.
Shell navigation and sign-out links are examples of consuming-app routes, not
routes served by Storybook.

The Accessibility panel runs axe checks. Findings are advisory (`test: "todo"`),
not a passing accessibility certification or a CI gate. Desktop palette colors
are intentionally preserved. Set a story's `parameters.a11y.test` to `"error"`
to make its accessibility violations fail tests.

`bun run test` combines the `unit` and `storybook` Vitest projects and enforces
100% lines, branches, functions, and statements for `src/`. The focused commands
do not collect coverage. On Linux CI, install browser system dependencies with
`bunx playwright install --with-deps chromium`.

## Releasing

`.github/workflows/publish.yml` publishes to GitHub Packages when a `v*` tag is
pushed. Its `verify` job checks that the tag matches `package.json`'s version,
then runs the type check, unit and browser tests (100% coverage required),
the static Storybook build, and the consumer build. Only if those pass does the `publish` job run `npm publish` with the
workflow's `GITHUB_TOKEN`; no secrets need to be configured.

1. Bump `"version"` in `package.json` and commit. A version can only be
   published once, so every release needs a new number.
2. Push the commit and an annotated tag for that version (this repository's Git
   setup rejects tags without a message, so use `-a -m`):

   ```sh
   git tag -a v0.2.0 -m "v0.2.0"
   git push origin main v0.2.0
   ```

3. Watch the run and confirm the new version appears:

   ```sh
   gh run watch "$(gh run list --workflow publish.yml --limit 1 --json databaseId --jq '.[0].databaseId')" --exit-status
   gh api /orgs/terella-project/packages/npm/react/versions --jq '.[].name'
   ```

Running the workflow manually (**Actions → Publish → Run workflow**) publishes
the version currently in `package.json`, without the tag check.

## License

Dual-licensed under MIT or Apache 2.0, with the supplemental terms in
`REVENUE-SHARING.md`, the same as Terella. See `NOTICE`.
