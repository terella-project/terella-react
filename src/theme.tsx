import { createContext, useContext, type ComponentProps, type CSSProperties } from "react";
import { cx } from "./cx";

export interface ThemeTokens {
  bgPrimary: string;
  bgSecondary: string;
  bgTertiary: string;
  fgPrimary: string;
  fgSecondary: string;
  fgMuted: string;
  red: string;
  green: string;
  yellow: string;
  blue: string;
  magenta: string;
  cyan: string;
  orange: string;
  purple: string;
  border: string;
  selection: string;
  cursor: string;
  lineHighlight: string;
  keyword: string;
  string: string;
  function: string;
  type: string;
  comment: string;
  constant: string;
  operator: string;
}

export interface TerellaTheme {
  name: string;
  colorScheme: "dark" | "light";
  tokens: ThemeTokens;
}

export const tokyoNight: TerellaTheme = {
  name: "Tokyo Night",
  colorScheme: "dark",
  tokens: {
    bgPrimary: "#1a1b26", bgSecondary: "#24283b", bgTertiary: "#292e42",
    fgPrimary: "#c0caf5", fgSecondary: "#a9b1d6", fgMuted: "#565f89",
    red: "#f7768e", green: "#9ece6a", yellow: "#e0af68", blue: "#7aa2f7",
    magenta: "#bb9af7", cyan: "#7dcfff", orange: "#ff9e64", purple: "#9d7cd8",
    border: "#3b4261", selection: "#33467c", cursor: "#c0caf5", lineHighlight: "#292e42",
    keyword: "#9d7cd8", string: "#9ece6a", function: "#7aa2f7", type: "#2ac3de",
    comment: "#565f89", constant: "#ff9e64", operator: "#89ddff",
  },
};

export const catppuccinMocha: TerellaTheme = {
  name: "Catppuccin Mocha",
  colorScheme: "dark",
  tokens: {
    bgPrimary: "#1e1e2e", bgSecondary: "#181825", bgTertiary: "#313244",
    fgPrimary: "#cdd6f4", fgSecondary: "#bac2de", fgMuted: "#6c7086",
    red: "#f38ba8", green: "#a6e3a1", yellow: "#f9e2af", blue: "#89b4fa",
    magenta: "#f5c2e7", cyan: "#94e2d5", orange: "#fab387", purple: "#cba6f7",
    border: "#45475a", selection: "#45475a", cursor: "#f5e0dc", lineHighlight: "#313244",
    keyword: "#cba6f7", string: "#a6e3a1", function: "#89b4fa", type: "#f9e2af",
    comment: "#6c7086", constant: "#fab387", operator: "#89dceb",
  },
};

// The desktop app ships dark palettes only; this light companion keeps the
// Tokyo Night hues, darkened enough to stay readable on light surfaces.
export const terellaLight: TerellaTheme = {
  name: "Terella Light",
  colorScheme: "light",
  tokens: {
    bgPrimary: "#f8f9fd", bgSecondary: "#eef0f8", bgTertiary: "#e5e9f4",
    fgPrimary: "#24283b", fgSecondary: "#414b70", fgMuted: "#697393",
    red: "#b82c4b", green: "#477018", yellow: "#84570d", blue: "#315db5",
    magenta: "#7a3dae", cyan: "#116978", orange: "#a04c14", purple: "#7048ab",
    border: "#c4ccdf", selection: "#d4dff8", cursor: "#24283b", lineHighlight: "#e5e9f4",
    keyword: "#7048ab", string: "#477018", function: "#315db5", type: "#116978",
    comment: "#697393", constant: "#a04c14", operator: "#116978",
  },
};

export const themes = { tokyoNight, catppuccinMocha, terellaLight } as const;

/** Derive a custom theme from an existing one, overriding only the tokens you name. */
export function createTheme(
  name: string,
  overrides: Partial<ThemeTokens>,
  base: TerellaTheme = tokyoNight,
  colorScheme: TerellaTheme["colorScheme"] = base.colorScheme,
): TerellaTheme {
  return { name, colorScheme, tokens: { ...base.tokens, ...overrides } };
}

/** Convert theme tokens to `--tr-*` CSS custom properties. */
export function themeToStyle(theme: TerellaTheme): CSSProperties {
  const variables = Object.fromEntries(
    Object.entries(theme.tokens).map(([key, value]) => [
      `--tr-${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`,
      value,
    ]),
  );
  return { ...variables, colorScheme: theme.colorScheme } as CSSProperties;
}

const ThemeContext = createContext<TerellaTheme>(tokyoNight);
export const useTheme = () => useContext(ThemeContext);

export interface ThemeProviderProps extends ComponentProps<"div"> {
  theme?: TerellaTheme;
}

/** Scopes Terella styles and theme variables to its subtree. */
export function ThemeProvider({ theme = tokyoNight, className, style, children, ...props }: ThemeProviderProps) {
  return (
    <ThemeContext.Provider value={theme}>
      <div {...props} className={cx("tr-root", className)} data-tr-theme={theme.name} style={{ ...themeToStyle(theme), ...style }}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
}
