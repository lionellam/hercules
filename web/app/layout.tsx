import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import type { ExperimentId } from "@/lib/experiments";
import { THEMES } from "@/lib/themes";
// Experiment: themes. The experimental themes' looks (lib/themes.ts, Architecture decision 53): each applies only while its attribute is set
import "./glossy.css";
import "./glass.css";
import "./mono.css";
import "./redmond.css";
import "./metal.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
// Experiment: mono-theme. Used only by the Mono Theme (app/mono.css); not preloaded, so it downloads only when that theme draws with it
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", preload: false });

// Experiment: loading-screen. Its id, as the script below looks it up
const LOADING_SCREEN: ExperimentId = "loading-screen";

export const metadata: Metadata = {
  title: "Hercules",
  description: "Log expenses the way you'd say them.",
  appleWebApp: { capable: true, title: "Hercules", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#18181b" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* Experiment: loading-screen. Experiment: themes. Before the first paint: applies a saved theme, so dark mode doesn't flash white, and, with the experimental
            Loading Screen switched on, shows the loading screen (components/loading-screen.tsx, Architecture decision 47).
            With an experimental theme switched on, sets its attribute (for example data-glossy) in the app itself, not on the
            sign-in page; if more than one was somehow saved, the later one in lib/themes.ts wins (Architecture decision 53) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var d=document.documentElement;try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")d.dataset.theme=t}catch(e){}try{var x=JSON.parse(localStorage.getItem("hercules-experiments")||"{}");if(x&&x[${JSON.stringify(LOADING_SCREEN)}]===true)d.dataset.splash="on";var p=location.pathname;if(x&&p==="/"){var T=${JSON.stringify(THEMES.map((t) => [t.id, t.attribute]))};for(var i=T.length-1;i>=0;i--)if(x[T[i][0]]===true){d.dataset[T[i][1]]="on";break}}}catch(e){}})()`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
