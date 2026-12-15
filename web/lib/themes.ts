// Experiment: themes. The experimental themes, listed once (Architecture decision 53). Each theme's look is its own stylesheet, imported in
// app/layout.tsx, whose rules apply only while the theme's attribute is set on the page's root element. Everything else
// reads this list: the switches (lib/experiments.ts), the page-head script that sets the attribute before the first paint
// (app/layout.tsx), ThemeSync, which keeps it in step with the switch, and the status-bar colour (components/theme.tsx).
//
// To add a theme: an entry here, its stylesheet, and its import in app/layout.tsx. To remove one: the reverse.
// Only one theme is on at a time; if more than one was somehow saved, the later one in this list wins.

export type Theme = {
  id: string; // its switch's id, the key the switch is saved under; never changes while the theme is listed
  name: string;
  description: string; // short (at most two lines on a phone), shown under the switch
  attribute: string; // set as data-<attribute>="on" on the root element while the theme is on (the stylesheet's hook)
  statusBar?: string; // for a theme with a fixed look whatever Appearance says: the phone's status-bar colour
};

const LIST = [
  // Architecture decision 49: a glossy early-2000s look (app/glossy.css). Light only
  {
    id: "glossy-theme",
    name: "Glossy Theme",
    description: "Show the app in a glossy, early-2000s desktop style.",
    attribute: "glossy",
    statusBar: "#ffffff",
  },
  // Architecture decision 50: frosted-glass surfaces (app/glass.css). Follows Appearance
  {
    id: "glass-theme",
    name: "Glass Theme",
    description: "Show the app with frosted glass surfaces.",
    attribute: "glass",
  },
  // Architecture decision 51: high-contrast white on black (app/mono.css). Dark only, in black
  {
    id: "mono-theme",
    name: "Mono Theme",
    description: "Show the app in high-contrast black and white.",
    attribute: "mono",
    statusBar: "#000000",
  },
  // Architecture decision 57: a late-1990s desktop program's look (app/redmond.css). Follows Appearance: grey in light,
  // high-contrast black in dark
  {
    id: "redmond-theme",
    name: "Redmond Theme",
    description: "Show the app in a late-1990s desktop style.",
    attribute: "redmond",
  },
  // Architecture decision 58: brushed metal with metal buttons (app/metal.css). Follows Appearance: aluminium in light,
  // graphite in dark
  {
    id: "metal-theme",
    name: "Brushed Metal Theme",
    description: "Show the app in brushed metal, with metal buttons.",
    attribute: "metal",
  },
] as const satisfies readonly Theme[];

// Only the ids listed above, so a wrong one fails the type check (Architecture decision 39)
export type ThemeId = (typeof LIST)[number]["id"];
export const THEMES: readonly (Theme & { id: ThemeId })[] = LIST;
