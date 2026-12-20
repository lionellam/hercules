import Foundation
import FoundationModels
import HerculesCore

func ask(_ label: String, suggested: String = "") throws -> String {
    print("\(label)\(suggested.isEmpty ? "" : " [\(suggested)]"): ", terminator: "")
    guard let line = readLine() else { throw PrototypeError("Review cancelled.") }
    let value = line.trimmingCharacters(in: .whitespacesAndNewlines)
    if value == "-" { return "" }
    return value.isEmpty ? suggested : value
}

func run() async throws {
    let arguments = Array(CommandLine.arguments.dropFirst())
    guard arguments.isEmpty || arguments == ["--save-demo"] else {
        throw PrototypeError("Usage: HerculesLog [--save-demo]")
    }
    print("Hercules · Log prototype")
    let note = try ask("Expense note")
    guard !note.isEmpty, note.utf16.count <= 493 else {
        throw PrototypeError("Enter a note between 1 and 493 characters.")
    }

    let client = arguments.isEmpty ? nil : DemoClient()
    let options: (categories: [HerculesCore.Category], currency: String)
    if let client {
        try await client.signIn()
        options = try await client.reviewOptions()
    } else {
        let names = ["Food & Dining", "Transport", "Groceries", "Shopping", "Other"]
        options = (names.enumerated().map { HerculesCore.Category(id: $0.offset, name: $0.element) }, "SGD")
    }

    let names = options.categories.map(\.name)
    let today = expenseDateFormatter().string(from: Date())
    var suggestion: Suggestion?
    switch SystemLanguageModel.default.availability {
    case .available:
        do {
            suggestion = try await suggestExpense(
                from: note, categories: names, defaultCurrency: options.currency, today: today
            )
            print("Review the suggested details. Press Return to keep a suggestion, or type - to clear it.")
        } catch {
            print("Apple Intelligence could not parse the note. Enter the details manually.")
        }
    case .unavailable(let reason):
        print("Apple Intelligence is unavailable (\(reason)). Enter the details manually.")
    }
    suggestion?.warnings.forEach { print("Check: \($0)") }

    var fields = suggestion?.fields ?? .blank(currency: options.currency, categories: names, today: today)
    fields.amount = try ask("Amount", suggested: fields.amount)
    fields.currency = try ask("Currency", suggested: fields.currency)
    fields.merchant = try ask("Merchant", suggested: fields.merchant)
    print("Categories: \(names.joined(separator: ", "))")
    fields.category = try ask("Category", suggested: fields.category)
    fields.date = try ask("Date", suggested: fields.date)
    fields.remarks = try ask("Remarks", suggested: fields.remarks)

    let expense = try payload(note: note, fields: fields, suggested: suggestion?.fields, categories: options.categories)
    print("Reviewed: \(expense.currency) \(fields.amount) · \(fields.category) · \(expense.date)")
    guard let client else { return }
    guard try ask("Type save to send this to the local demo account") == "save" else {
        print("Save cancelled.")
        return
    }
    let id = try await client.save(expense)
    print("Saved demo expense \(id). Open local web History for \(expense.date.prefix(7)).")
}

do {
    try await run()
} catch {
    FileHandle.standardError.write(Data("\(error.localizedDescription)\n".utf8))
    exit(EXIT_FAILURE)
}
