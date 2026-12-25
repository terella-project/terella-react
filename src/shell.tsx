import { type ReactNode } from "react";
import { Select } from "./controls";
import { AppShell, MainContent, NavItem, Sidebar, SidebarSection, StatusBar, TitleBar, Toolbar } from "./layout";
import { findTheme, themeList, ThemeProvider, usePersistedTheme } from "./theme";

export type ControlPlaneSurface = "field" | "planning" | "learning" | "secrets";

const NAV: ReadonlyArray<{ surface: ControlPlaneSurface; href: string; label: string }> = [
  { surface: "field", href: "/field/", label: "Field" },
  { surface: "planning", href: "/planning/", label: "Planning" },
  { surface: "learning", href: "/learning/", label: "Learning" },
  { surface: "secrets", href: "/secrets/", label: "Secrets" },
];

export interface ControlPlaneShellProps {
  surface: ControlPlaneSurface;
  login?: string;
  title?: ReactNode;
  toolbar?: ReactNode;
  status?: ReactNode;
  children: ReactNode;
}

/** Shared signed-in chrome for Field, Planning, Learning, and Secrets. */
export function ControlPlaneShell({ surface, login, title = "Terella", toolbar, status, children }: ControlPlaneShellProps) {
  const [theme, setTheme] = usePersistedTheme();
  return (
    <ThemeProvider theme={theme} style={{ height: "100vh" }}>
      <AppShell
        header={
          <TitleBar
            leading=">"
            title={title}
            actions={
              <>
                {login && <span className="tr-shell-user">{login}</span>}
                <Select
                  aria-label="Theme"
                  value={theme.name}
                  onChange={(event) => {
                    const next = findTheme(event.target.value);
                    if (next) setTheme(next);
                  }}
                >
                  {themeList.map((item) => <option key={item.name}>{item.name}</option>)}
                </Select>
                <a className="tr-shell-signout" href="/auth/logout">Sign out</a>
              </>
            }
          />
        }
        sidebar={
          <Sidebar>
            <SidebarSection title="Terella">
              {NAV.map((item) => (
                <NavItem key={item.href} href={item.href} active={surface === item.surface}>{item.label}</NavItem>
              ))}
            </SidebarSection>
          </Sidebar>
        }
        footer={status ? <StatusBar>{status}</StatusBar> : undefined}
      >
        {toolbar && <Toolbar>{toolbar}</Toolbar>}
        <MainContent>{children}</MainContent>
      </AppShell>
    </ThemeProvider>
  );
}

/** Read the login injected by terella-app, if present. */
export function readControlPlaneLogin(): string | undefined {
  const value = (globalThis as { __TERELLA_LOGIN__?: unknown }).__TERELLA_LOGIN__;
  return typeof value === "string" && value ? value : undefined;
}
