// Themes: the looks besides Classic, listed once (Architecture decisions 53 and 75). Each theme's look is its own stylesheet,
// imported in app/layout.tsx, whose rules apply only while the theme's attribute is set on the page's root element. Everything
// else reads this list: Settings → Appearance (components/appearance.tsx), the page-head script that sets the attribute before
// the first paint (app/layout.tsx), and ThemeSync, which keeps it in step with the choice, and the status-bar colour
// (components/theme.tsx).
//
// To add a theme: an entry here, its stylesheet, its import in app/layout.tsx, and its pictures (scripts/theme-previews.swift).
// To remove one: the reverse. Only one theme is on at a time; if more than one was somehow saved, the later one here wins.

export type Theme = {
  id: string; // the key the choice is saved under; never changes while the theme is listed
  name: string;
  picture: string; // its picture in public/theme-previews, without "-light" or "-dark"
  attribute: string; // set as data-<attribute>="on" on the root element while the theme is on (the stylesheet's hook)
  fixed?: "light" | "dark"; // for a theme with one look whatever Light or Dark says
  statusBar?: string; // and that look's status-bar colour
};

const LIST = [
  // Architecture decision 49: a glossy early-2000s look (app/glossy.css). Light only
  {
    id: "glossy-theme",
    name: "Glossy",
    picture: "glossy",
    fixed: "light",
    attribute: "glossy",
    statusBar: "#ffffff",
  },
  // Architecture decision 50: frosted-glass surfaces (app/glass.css). Follows Appearance
  {
    id: "glass-theme",
    name: "Glass",
    picture: "glass",
    attribute: "glass",
  },
  // Architecture decision 51: high-contrast white on black (app/mono.css). Dark only, in black
  {
    id: "mono-theme",
    name: "Mono",
    picture: "mono",
    fixed: "dark",
    attribute: "mono",
    statusBar: "#000000",
  },
  // Architecture decision 57: a late-1990s desktop program's look (app/redmond.css). Follows Appearance: grey in light,
  // high-contrast black in dark
  {
    id: "redmond-theme",
    name: "Redmond",
    picture: "redmond",
    attribute: "redmond",
  },
  // Architecture decision 58: brushed metal with metal buttons (app/metal.css). Follows Appearance: aluminium in light,
  // graphite in dark
  {
    id: "metal-theme",
    name: "Brushed Metal",
    picture: "metal",
    attribute: "metal",
  },
] as const satisfies readonly Theme[];

// Only the ids listed above, so a wrong one fails the type check (Architecture decision 39)
export type ThemeId = (typeof LIST)[number]["id"];
export const THEMES: readonly (Theme & { id: ThemeId })[] = LIST;
