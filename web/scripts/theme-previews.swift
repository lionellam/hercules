// Takes the theme pictures shown on Settings → Appearance (Architecture decision 75), into public/theme-previews/.
// Run it again when a theme's look, or the Log screen, changes. It uses Safari's engine, so it needs only macOS.
//
// First: the local database and `npm run dev` running, and the demo account allowed
// (`npm run allow -- add demo@example.com`). Then, from web/:  swift scripts/theme-previews.swift
//
// The two expenses in the pictures are made up inside the page; nothing is saved.
import AppKit
import WebKit

let base = "http://localhost:3000"
let output = "public/theme-previews"
// The page's size, in the shape the Appearance page shows it, and the picture's width in points (twice that in pixels on a Retina Mac)
let page = CGSize(width: 375, height: 567)
let pictureWidth = 258

// Each picture: its file name, the theme's switch id (none for Classic) and light or dark
let shots: [(name: String, theme: String, mode: String)] = [
  ("classic-light", "", "light"), ("classic-dark", "", "dark"),
  ("glossy", "glossy-theme", "light"),
  ("glass-light", "glass-theme", "light"), ("glass-dark", "glass-theme", "dark"),
  ("mono", "mono-theme", "dark"),
  ("redmond-light", "redmond-theme", "light"), ("redmond-dark", "redmond-theme", "dark"),
  ("metal-light", "metal-theme", "light"), ("metal-dark", "metal-theme", "dark"),
]

// Runs before the app on every load: gives it the same two expenses, dated today
let madeUp = """
(() => {
  // The window is off the screen, so the page would count as hidden, and the app doesn't load its data then
  Object.defineProperty(document, "visibilityState", { get: () => "visible" });
  Object.defineProperty(document, "hidden", { get: () => false });
  // Off the screen, frames aren't drawn either, and the page waits for one before it shows what the server sent
  window.requestAnimationFrame = (draw) => setTimeout(() => draw(performance.now()), 16);
  window.cancelAnimationFrame = clearTimeout;
  const real = window.fetch.bind(window);
  const d = new Date(), today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  window.fetch = async (input, init) => {
    const url = String(input);
    if (!url.includes("/api/expenses?month=")) return real(input, init);
    const categories = await (await real("/api/categories")).json();
    const row = (id, merchant, amount, category) => ({ id, raw_input: merchant, amount, currency: "SGD",
      category_id: categories.find((c) => c.name === category)?.id ?? 0, category, merchant, date: today, remarks: null, was_edited: false });
    const rows = url.endsWith(today.slice(0, 7)) ? [row(2, "Toast Box", 6.8, "Food & Dining"), row(1, "MRT", 2.1, "Transport")] : [];
    return new Response(JSON.stringify(rows), { headers: { "Content-Type": "application/json" } });
  };
})();
"""

@MainActor
func run() async throws {
  let config = WKWebViewConfiguration()
  config.websiteDataStore = .nonPersistent()
  config.userContentController.addUserScript(WKUserScript(source: madeUp, injectionTime: .atDocumentStart, forMainFrameOnly: true))
  let view = WKWebView(frame: CGRect(origin: .zero, size: page), configuration: config)
  // A window off the screen, so the page is drawn as it would be in view
  let window = NSWindow(contentRect: CGRect(x: -2000, y: -2000, width: page.width, height: page.height), styleMask: .borderless, backing: .buffered, defer: false)
  window.contentView = view
  window.orderBack(nil)

  func wait(_ seconds: Double) async throws { try await Task.sleep(nanoseconds: UInt64(seconds * 1_000_000_000)) }
  func js(_ source: String) async throws -> Any? { try await view.callAsyncJavaScript(source, arguments: [:], contentWorld: .page) }
  func open(_ path: String) async throws {
    view.load(URLRequest(url: URL(string: base + path)!))
    try await wait(0.5)
    while view.isLoading { try await wait(0.2) }
    try await wait(2)
  }

  try await open("/signin")
  let email = try await js("""
    const { csrfToken } = await (await fetch("/api/auth/csrf")).json();
    await fetch("/api/auth/callback/dev", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ csrfToken, email: "demo@example.com" }) });
    return (await (await fetch("/api/auth/session")).json())?.user?.email ?? "";
    """) as? String
  guard email == "demo@example.com" else { throw NSError(domain: "Couldn't sign in as the demo account", code: 1) }
  try FileManager.default.createDirectory(atPath: output, withIntermediateDirectories: true)

  for shot in shots {
    window.appearance = NSAppearance(named: shot.mode == "dark" ? .darkAqua : .aqua)
    let experiments = shot.theme.isEmpty ? "{}" : "{\"\(shot.theme)\":true}"
    // The first example text every time, so the pictures differ only in their look
    _ = try await js("""
      localStorage.clear();
      localStorage.setItem("theme", "\(shot.mode)");
      localStorage.setItem("hercules-experiments", '\(experiments)');
      """)
    try await open("/")
    // Wait for the made-up expenses to show, then for any animation to finish
    var shown = false
    for _ in 0..<60 where !shown {
      shown = try await js("return document.body.innerText.includes('Toast Box');") as? Bool ?? false
      if !shown { try await wait(0.5) }
    }
    guard shown else { throw NSError(domain: "The Log screen didn't load for \(shot.name)", code: 1) }
    try await wait(1.5)
    // Without the development badge
    _ = try await js("document.querySelector('nextjs-portal')?.remove();")
    try await wait(0.5)
    let snapshot = WKSnapshotConfiguration()
    snapshot.snapshotWidth = NSNumber(value: pictureWidth)
    let image = try await view.takeSnapshot(configuration: snapshot)
    guard let data = image.tiffRepresentation, let bitmap = NSBitmapImageRep(data: data),
      let jpeg = bitmap.representation(using: .jpeg, properties: [.compressionFactor: 0.88])
    else { throw NSError(domain: "No picture for \(shot.name)", code: 1) }
    try jpeg.write(to: URL(fileURLWithPath: "\(output)/\(shot.name).jpg"))
    print("\(shot.name): \(bitmap.pixelsWide)×\(bitmap.pixelsHigh), \(jpeg.count / 1024) KB")
  }
}

let app = NSApplication.shared
app.setActivationPolicy(.prohibited)
Task { @MainActor in
  do { try await run(); exit(0) } catch { print("Failed: \(error)"); exit(1) }
}
app.run()
