import { createContext, useContext, useState, type ComponentProps, type CSSProperties } from "react";
import { cx } from "./cx";
import {
  catppuccinMocha, desktopThemes, dracula, githubDark, gruvboxDark, nord, oneDarkPro, rosePine,
  solarizedDark, synthwave84, tokyoNight,
} from "./palettes";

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

export const themes = {
  tokyoNight, catppuccinMocha, dracula, nord, gruvboxDark, solarizedDark,
  oneDarkPro, rosePine, synthwave84, githubDark, terellaLight,
} as const;

/** Every bundled theme: the desktop app's themes in its order, then Terella Light. */
export const themeList: readonly TerellaTheme[] = [...desktopThemes, terellaLight];

/** Look up a bundled theme by name, ignoring case. */
export function findTheme(name: string): TerellaTheme | undefined {
  const wanted = name.toLowerCase();
  return themeList.find((theme) => theme.name.toLowerCase() === wanted);
}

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

/** Shared localStorage key so every Terella surface keeps the same palette. */
export const THEME_STORAGE_KEY = "terella.theme";

/** Read the persisted theme, falling back to Tokyo Night. */
export function readStoredTheme(storage: Pick<Storage, "getItem"> | undefined = globalThis.localStorage): TerellaTheme {
  try {
    const name = storage?.getItem(THEME_STORAGE_KEY);
    return (name && findTheme(name)) || tokyoNight;
  } catch {
    return tokyoNight;
  }
}

/** Persist and restore the active theme across Terella surfaces. */
export function usePersistedTheme(): [TerellaTheme, (theme: TerellaTheme) => void] {
  const [theme, setThemeState] = useState(readStoredTheme);

  function setTheme(next: TerellaTheme) {
    setThemeState(next);
    try {
      globalThis.localStorage?.setItem(THEME_STORAGE_KEY, next.name);
    } catch {
      // Ignore quota or private-mode failures; the in-memory theme still updates.
    }
  }

  return [theme, setTheme];
}
