import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
// The experimental Glossy Theme: every rule applies only while data-glossy is set (Architecture decision 49)
import "./glossy.css";
// The experimental Glass Theme: every rule applies only while data-glass is set (Architecture decision 50)
import "./glass.css";
// The experimental Mono Theme: every rule applies only while data-mono is set (Architecture decision 51)
import "./mono.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
// Used only by the Mono Theme (app/mono.css); not preloaded, so it downloads only when that theme draws with it
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", preload: false });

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
        {/* Before the first paint: applies a saved theme, so dark mode doesn't flash white, and, with the experimental
            Loading Screen switched on, shows the loading screen (components/loading-screen.tsx, Architecture decision 47).
            With Glossy Theme on, sets data-glossy in the app itself, not on the sign-in page (Architecture decision 49); with
            Glass Theme on, data-glass the same way, and only Glass if both were somehow saved (Architecture decision 50); with
            Mono Theme on, data-mono, on the sign-in page too, and only Mono if more than one was saved (Architecture decision 51) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var d=document.documentElement;try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")d.dataset.theme=t}catch(e){}try{var x=JSON.parse(localStorage.getItem("hercules-experiments")||"{}");if(x&&x["loading-screen"]===true)d.dataset.splash="on";var p=location.pathname;if(x&&x["mono-theme"]===true&&(p==="/"||p==="/signin"))d.dataset.mono="on";else if(x&&p==="/"){if(x["glass-theme"]===true)d.dataset.glass="on";else if(x["glossy-theme"]===true)d.dataset.glossy="on"}}catch(e){}})()`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
