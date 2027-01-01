"use client";

// Settings → Appearance (Specification 4.24, Architecture decision 75): System, Light or Dark, and the theme, each shown as a
// picture of the Log screen taken from the app (scripts/theme-previews.swift)
import { THEMES } from "@/lib/themes";
import { setTheme, useTheme } from "./experiments";
import { AppearanceChoice, useMode } from "./theme";

export function AppearancePage({ onBack }: { onBack: () => void }) {
  const theme = useTheme();
  const { dark } = useMode();
  const choices = [{ id: null, name: "Classic", picture: "classic", fixed: undefined }, ...THEMES];
  return (
    <section className="screen pinned-screen">
      <div className="pinned-top">
        <button className="back-link" onClick={onBack}>‹ Settings</button>
        <h1>Appearance</h1>
      </div>

      <div className="panel-group">
        <p className="settings-h">Mode</p>
        <AppearanceChoice disabled={!!theme?.fixed} />
        {theme?.fixed && <p className="mode-note">{theme.name} is always {theme.fixed}.</p>}
      </div>

      <div className="panel-group">
        <p className="settings-h" id="theme-heading">Theme</p>
        <div className="theme-grid" role="radiogroup" aria-labelledby="theme-heading">
          {choices.map((t) => {
            const on = (theme?.id ?? null) === t.id;
            const picture = t.fixed ? t.picture : `${t.picture}-${dark ? "dark" : "light"}`;
            return (
              <button key={t.name} className={`theme-tile${on ? " on" : ""}`} role="radio" aria-checked={on} onClick={() => setTheme(t.id)}>
                {/* A small fixed file, shown as it is */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/theme-previews/${picture}.jpg`} alt="" width={516} height={780} />
                <span>{on && <span aria-hidden="true">✓ </span>}{t.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
