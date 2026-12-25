import { useEffect, useId, useRef, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "./cx";
import { IconButton, type Tone } from "./controls";

export interface TabsItem {
  value: string;
  label: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export interface TabsProps extends Omit<ComponentProps<"div">, "children" | "defaultValue"> {
  items: readonly TabsItem[];
  /** Accessible name for the tab list. */
  label: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Extra controls at the end of the tab bar. */
  actions?: ReactNode;
}

const TAB_KEYS = ["ArrowLeft", "ArrowRight", "Home", "End"];

export function Tabs({ items, label, value, defaultValue, onValueChange, actions, className, ...props }: TabsProps) {
  const id = useId();
  const [internal, setInternal] = useState(defaultValue);
  const buttons = useRef<HTMLButtonElement[]>([]);
  const enabled = items.flatMap((item, index) => (item.disabled ? [] : [index]));
  const requested = items.findIndex((item) => item.value === (value ?? internal) && !item.disabled);
  const selected = requested >= 0 ? requested : enabled[0];

  function select(index: number) {
    const next = items[index].value;
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  }

  function onKeyDown(event: KeyboardEvent, index: number) {
    if (!TAB_KEYS.includes(event.key)) return;
    event.preventDefault();
    const position = enabled.indexOf(index);
    const step = event.key === "ArrowRight" ? 1 : -1;
    const next = event.key === "Home" ? enabled[0]
      : event.key === "End" ? enabled[enabled.length - 1]
      : enabled[(position + step + enabled.length) % enabled.length];
    buttons.current[next].focus();
    select(next);
  }

  return (
    <div {...props} className={cx("tr-tabs", className)}>
      <div className="tr-tab-bar">
        <div className="tr-tab-list" role="tablist" aria-label={label}>
          {items.map((item, index) => (
            <button
              key={item.value}
              ref={(node) => { if (node) buttons.current[index] = node; }}
              type="button" role="tab" id={`${id}-tab-${index}`} aria-controls={`${id}-panel-${index}`}
              aria-selected={selected === index} tabIndex={selected === index ? 0 : -1}
              disabled={item.disabled} className="tr-tab"
              onClick={() => select(index)} onKeyDown={(event) => onKeyDown(event, index)}
            >
              {item.label}
            </button>
          ))}
        </div>
        {actions && <div className="tr-tab-actions">{actions}</div>}
      </div>
      {items.map((item, index) => (
        <div key={item.value} role="tabpanel" id={`${id}-panel-${index}`} aria-labelledby={`${id}-tab-${index}`}
          tabIndex={0} hidden={selected !== index} className="tr-tab-panel">
          {item.content}
        </div>
      ))}
    </div>
  );
}

export interface BadgeProps extends ComponentProps<"span"> {
  tone?: Tone;
}

export function Badge({ tone = "neutral", className, ...props }: BadgeProps) {
  return <span {...props} data-tone={tone} className={cx("tr-badge", className)} />;
}

export interface StatusIndicatorProps extends ComponentProps<"span"> {
  tone?: Tone;
  pulse?: boolean;
}

export function StatusIndicator({ tone = "green", pulse, className, children, ...props }: StatusIndicatorProps) {
  return (
    <span {...props} data-tone={tone} className={cx("tr-status-indicator", className)}>
      <span aria-hidden="true" className={cx("tr-status-dot", pulse && "tr-pulse")} />
      {children}
    </span>
  );
}

export interface AlertProps extends ComponentProps<"div"> {
  tone?: Tone;
  heading?: ReactNode;
}

export function Alert({ tone = "blue", heading, className, children, role = "status", ...props }: AlertProps) {
  return (
    <div {...props} role={role} data-tone={tone} className={cx("tr-alert", className)}>
      {heading && <strong className="tr-alert-heading">{heading}</strong>}
      <div>{children}</div>
    </div>
  );
}

export interface EmptyStateProps extends Omit<ComponentProps<"div">, "title"> {
  title: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
}

export function EmptyState({ title, icon, action, children, className, ...props }: EmptyStateProps) {
  return (
    <div {...props} className={cx("tr-empty-state", className)}>
      {icon && <span aria-hidden="true" className="tr-empty-icon">{icon}</span>}
      <h3>{title}</h3>
      {children && <div className="tr-empty-body">{children}</div>}
      {action}
    </div>
  );
}

export interface SkeletonProps extends ComponentProps<"div"> {
  width?: number | string;
  height?: number | string;
}

export function Skeleton({ width, height, className, style, ...props }: SkeletonProps) {
  return <div {...props} aria-hidden="true" className={cx("tr-skeleton", className)} style={{ width, height, ...style }} />;
}

export interface CollapsibleProps extends Omit<ComponentProps<"section">, "title"> {
  title: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function Collapsible({ title, open, defaultOpen = false, onOpenChange, className, children, ...props }: CollapsibleProps) {
  const id = useId();
  const [internal, setInternal] = useState(defaultOpen);
  const expanded = open ?? internal;
  return (
    <section {...props} className={cx("tr-collapsible", className)}>
      <button type="button" className="tr-collapsible-trigger" aria-expanded={expanded} aria-controls={id}
        onClick={() => {
          if (open === undefined) setInternal(!expanded);
          onOpenChange?.(!expanded);
        }}>
        <span aria-hidden="true" className="tr-collapsible-chevron" />
        {title}
      </button>
      <div id={id} hidden={!expanded} className="tr-collapsible-body">{children}</div>
    </section>
  );
}

/** A native `<table>` with Terella styling; compose with `thead`, `tbody`, `tr`, `th`, and `td`. */
export function Table({ className, ...props }: ComponentProps<"table">) {
  return (
    <div className="tr-table-scroll">
      <table {...props} className={cx("tr-table", className)} />
    </div>
  );
}

export interface DialogProps extends Omit<ComponentProps<"div">, "title"> {
  open: boolean;
  title: ReactNode;
  onClose: () => void;
  actions?: ReactNode;
}

/** Modal overlay. Escape and backdrop click call `onClose`. */
export function Dialog({ open, title, onClose, actions, className, children, ...props }: DialogProps) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    function onKey(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="tr-dialog-backdrop" onClick={onClose}>
      <div
        {...props}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cx("tr-dialog", className)}
        onClick={(event) => event.stopPropagation()}
      >
        <header className="tr-dialog-header">
          <h2 id={titleId}>{title}</h2>
          <IconButton aria-label="Close" onClick={onClose}>×</IconButton>
        </header>
        <div className="tr-dialog-body">{children}</div>
        {actions && <footer className="tr-dialog-actions">{actions}</footer>}
      </div>
    </div>
  );
}
