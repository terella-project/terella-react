import { type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { cx } from "./cx";

export interface AppShellProps extends ComponentProps<"div"> {
  header?: ReactNode;
  sidebar?: ReactNode;
  footer?: ReactNode;
  sidebarOpen?: boolean;
  /** Id for the sidebar region, so a toggle button can reference it with `aria-controls`. */
  sidebarId?: string;
  sidebarWidth?: number;
}

export function AppShell({
  header, sidebar, footer, sidebarOpen = true, sidebarId, sidebarWidth = 220,
  children, className, style, ...props
}: AppShellProps) {
  return (
    <div {...props} className={cx("tr-shell", className)} style={{ "--tr-sidebar-width": `${sidebarWidth}px`, ...style } as CSSProperties}>
      {header}
      <div className="tr-shell-body">
        {sidebar && <div id={sidebarId} className="tr-shell-sidebar" hidden={!sidebarOpen}>{sidebar}</div>}
        {children}
      </div>
      {footer}
    </div>
  );
}

export interface TitleBarProps extends Omit<ComponentProps<"header">, "title"> {
  title: ReactNode;
  leading?: ReactNode;
  actions?: ReactNode;
}

export function TitleBar({ title, leading, actions, className, ...props }: TitleBarProps) {
  return (
    <header {...props} className={cx("tr-titlebar", className)}>
      <div className="tr-titlebar-leading">
        {leading && <span className="tr-titlebar-icon">{leading}</span>}
        <span className="tr-titlebar-title">{title}</span>
      </div>
      {actions && <div className="tr-titlebar-actions">{actions}</div>}
    </header>
  );
}

export function Sidebar({ className, ...props }: ComponentProps<"aside">) {
  return <aside {...props} className={cx("tr-sidebar", className)} />;
}

export interface SidebarSectionProps extends Omit<ComponentProps<"section">, "title"> {
  title?: ReactNode;
  actions?: ReactNode;
  grow?: boolean;
}

export function SidebarSection({ title, actions, grow, children, className, ...props }: SidebarSectionProps) {
  return (
    <section {...props} className={cx("tr-sidebar-section", grow && "tr-sidebar-section-grow", className)}>
      {(title || actions) && (
        <div className="tr-section-heading">
          <h2>{title}</h2>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

type NavItemShared = {
  active?: boolean;
  icon?: ReactNode;
  trailing?: ReactNode;
};

export type NavItemProps = NavItemShared & (
  | (ComponentProps<"button"> & { href?: undefined })
  | (ComponentProps<"a"> & { href: string })
);

export function NavItem({ active, icon, trailing, className, children, href, ...props }: NavItemProps) {
  const classes = cx("tr-nav-item", active && "tr-nav-active", className);
  const current = active ? "page" : undefined;
  const body = (
    <>
      {icon && <span className="tr-nav-icon" aria-hidden="true">{icon}</span>}
      <span className="tr-nav-label">{children}</span>
      {trailing}
    </>
  );
  if (href !== undefined) {
    return <a href={href} aria-current={current} {...(props as ComponentProps<"a">)} className={classes}>{body}</a>;
  }
  const { type = "button", ...buttonProps } = props as ComponentProps<"button">;
  return <button type={type} aria-current={current} {...buttonProps} className={classes}>{body}</button>;
}

export function MainContent({ className, ...props }: ComponentProps<"main">) {
  return <main {...props} className={cx("tr-main", className)} />;
}

export interface PanelProps extends Omit<ComponentProps<"section">, "title"> {
  title?: ReactNode;
  actions?: ReactNode;
}

export function Panel({ title, actions, className, children, ...props }: PanelProps) {
  return (
    <section {...props} className={cx("tr-panel", className)}>
      {(title || actions) && (
        <header className="tr-panel-header">
          <h2>{title}</h2>
          {actions}
        </header>
      )}
      <div className="tr-panel-body">{children}</div>
    </section>
  );
}

export function Toolbar({ className, role = "toolbar", ...props }: ComponentProps<"div">) {
  return <div {...props} role={role} className={cx("tr-toolbar", className)} />;
}

export interface StatusBarProps extends ComponentProps<"footer"> {
  trailing?: ReactNode;
}

export function StatusBar({ children, trailing, className, ...props }: StatusBarProps) {
  return (
    <footer {...props} className={cx("tr-statusbar", className)}>
      <div className="tr-statusbar-group">{children}</div>
      {trailing && <div className="tr-statusbar-group">{trailing}</div>}
    </footer>
  );
}

export function StatusSeparator({ className, ...props }: ComponentProps<"span">) {
  return <span aria-hidden="true" {...props} className={cx("tr-status-sep", className)}>|</span>;
}

export interface StackProps extends ComponentProps<"div"> {
  direction?: "row" | "column";
  gap?: number;
  align?: CSSProperties["alignItems"];
  justify?: CSSProperties["justifyContent"];
  wrap?: boolean;
}

export function Stack({ direction = "column", gap = 8, align, justify, wrap, className, style, ...props }: StackProps) {
  return (
    <div {...props} className={cx("tr-stack", className)} style={{
      flexDirection: direction, gap, alignItems: align, justifyContent: justify,
      flexWrap: wrap ? "wrap" : undefined, ...style,
    }} />
  );
}

export function Divider({ className, ...props }: ComponentProps<"hr">) {
  return <hr {...props} className={cx("tr-divider", className)} />;
}
