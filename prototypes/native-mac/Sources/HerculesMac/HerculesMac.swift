import AppKit
import FoundationModels
import HerculesCore
import SwiftUI

@MainActor
final class LogModel: ObservableObject {
    @Published var note = ""
    @Published var fields: ReviewFields
    @Published var status = "Parsing runs on this Mac."
    @Published var warnings: [String] = []
    @Published var busy = false
    @Published var connected = false
    @Published var categories: [HerculesCore.Category]
    private var defaultCurrency = "SGD"
    private var suggested: ReviewFields?
    private let client = DemoClient()

    init() {
        let names = ["Food & Dining", "Transport", "Groceries", "Shopping", "Other"]
        let samples = names.enumerated().map { HerculesCore.Category(id: $0.offset, name: $0.element) }
        categories = samples
        fields = .blank(currency: "SGD", categories: names, today: expenseDateFormatter().string(from: Date()))
    }

    private var categoryNames: [String] { categories.map(\.name) }
    private var today: String { expenseDateFormatter().string(from: Date()) }

    var date: Date {
        get { expenseDateFormatter().date(from: fields.date) ?? Date() }
        set { fields.date = expenseDateFormatter().string(from: newValue) }
    }

    // Every new expense starts from here, so nothing carries over from the one before
    private func resetReview() {
        fields = .blank(currency: defaultCurrency, categories: categoryNames, today: today)
        suggested = nil
        warnings = []
    }

    func connect() async {
        busy = true
        defer { busy = false }
        do {
            try await client.signIn()
            let options = try await client.reviewOptions()
            if fields.currency == defaultCurrency { fields.currency = options.currency }
            defaultCurrency = options.currency
            categories = options.categories
            if !categoryNames.contains(fields.category) {
                fields.category = ReviewFields.blank(currency: "", categories: categoryNames, today: today).category
            }
            connected = true
            status = "Connected to the local demo account."
        } catch {
            connected = false
            status = "Could not connect to the local demo account. \(error.localizedDescription)"
        }
    }

    func parse() async {
        let input = note.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !input.isEmpty else { status = "Enter an expense note first."; return }
        resetReview()
        guard SystemLanguageModel.default.availability == .available else {
            status = "Apple Intelligence is unavailable. Enter the details manually."
            return
        }
        busy = true
        status = "Parsing on this Mac…"
        defer { busy = false }
        do {
            let result = try await suggestExpense(
                from: input, categories: categoryNames, defaultCurrency: defaultCurrency, today: today
            )
            fields = result.fields
            suggested = result.fields
            warnings = result.warnings
            status = "Check each suggestion before saving."
        } catch {
            status = "Could not parse this note. Enter the details manually."
        }
    }

    func enterManually() {
        resetReview()
        status = "Enter the details in the review form."
    }

    func save() async {
        let input = note.trimmingCharacters(in: .whitespacesAndNewlines)
        let expense: ExpensePayload
        do {
            expense = try payload(note: input, fields: fields, suggested: suggested, categories: categories)
        } catch {
            status = error.localizedDescription
            return
        }
        busy = true
        defer { busy = false }
        do {
            let saved = try await client.save(expense)
            note = ""
            resetReview()
            status = "Saved demo expense \(saved). Check History in the local web app."
        } catch let error as RefusedError {
            status = error.localizedDescription
        } catch {
            status = "Save could not be confirmed. Check History before trying again."
        }
    }

    func discard() {
        note = ""
        resetReview()
        status = "Draft discarded."
    }
}

struct LogView: View {
    @ObservedObject var model: LogModel
    @FocusState private var amountFocused: Bool

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack {
                Text("Hercules").font(.headline)
                Spacer()
                Button(model.connected ? "Demo connected" : "Connect demo") {
                    Task { await model.connect() }
                }
                .disabled(model.busy || model.connected)
            }
            .padding()
            Divider()
            HStack(alignment: .top, spacing: 0) {
                note.frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading).padding(24)
                Divider()
                ScrollView { review.padding(24) }.frame(maxWidth: .infinity)
            }
        }
        .frame(minWidth: 720, minHeight: 560)
    }

    private var note: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Log an expense").font(.title2.bold())
            labelled("Expense note") {
                TextEditor(text: $model.note)
                    .font(.body)
                    .scrollContentBackground(.hidden)
                    .padding(6)
                    .frame(height: 130)
                    .background(Color(nsColor: .textBackgroundColor), in: .rect(cornerRadius: 6))
                    .overlay(RoundedRectangle(cornerRadius: 6).strokeBorder(.quaternary))
                    .disabled(model.busy)
            }
            HStack {
                Button("Parse") { Task { await model.parse() } }
                    .buttonStyle(.borderedProminent)
                    .keyboardShortcut(.return, modifiers: .command)
                Button("Enter manually") { model.enterManually(); amountFocused = true }
            }
            .disabled(model.busy)
            Text(model.status).font(.callout).foregroundStyle(.secondary)
            ForEach(model.warnings, id: \.self) { warning in
                Label(warning, systemImage: "exclamationmark.triangle.fill").font(.callout).foregroundStyle(.orange)
            }
        }
    }

    private var review: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Review before saving").font(.title2.bold())
            Group {
                HStack {
                    labelled("Amount") { TextField("0.00", text: $model.fields.amount).focused($amountFocused) }
                    labelled("Currency") { TextField("SGD", text: $model.fields.currency) }
                }
                labelled("Merchant") { TextField("Optional", text: $model.fields.merchant) }
                labelled("Category") {
                    Picker("Category", selection: $model.fields.category) {
                        ForEach(model.categories, id: \.id) { Text($0.name).tag($0.name) }
                    }
                }
                labelled("Date") { DatePicker("Date", selection: $model.date, displayedComponents: .date) }
                labelled("Remarks") { TextField("Optional", text: $model.fields.remarks) }
                HStack {
                    Button("Save expense") { Task { await model.save() } }
                        .buttonStyle(.borderedProminent)
                        .disabled(!model.connected)
                    Button("Discard") { model.discard() }
                }
            }
            .textFieldStyle(.roundedBorder)
            .disabled(model.busy)
            if !model.connected {
                Text("To save, click Connect demo first.").font(.callout).foregroundStyle(.secondary)
            }
        }
    }

    private func labelled(_ label: String, @ViewBuilder content: () -> some View) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(label).font(.caption).foregroundStyle(.secondary)
            content().labelsHidden().accessibilityLabel(label)
        }
    }
}

// Run from a package, not an app bundle, so macOS would treat this as a background program: its window couldn't be typed in
final class AppDelegate: NSObject, NSApplicationDelegate {
    func applicationWillFinishLaunching(_ notification: Notification) {
        NSApp.setActivationPolicy(.regular)
    }

    func applicationDidFinishLaunching(_ notification: Notification) {
        NSApp.activate()
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }
}

@main
struct HerculesMacApp: App {
    @NSApplicationDelegateAdaptor(AppDelegate.self) private var delegate
    @StateObject private var model = LogModel()

    var body: some Scene {
        Window("Hercules", id: "log") { LogView(model: model) }
            .defaultSize(width: 820, height: 600)
    }
}
