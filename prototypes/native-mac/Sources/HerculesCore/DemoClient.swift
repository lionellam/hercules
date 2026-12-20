import Foundation

package struct PrototypeError: LocalizedError {
    package let errorDescription: String?

    package init(_ message: String) {
        errorDescription = message
    }
}

/// Hercules answered and refused, so nothing was saved. Any other failure leaves that unknown.
package struct RefusedError: LocalizedError {
    package let errorDescription: String? = "Hercules refused this expense, so it was not saved. Check the details."
}

package struct Category: Decodable {
    package let id: Int
    package let name: String

    package init(id: Int, name: String) {
        self.id = id
        self.name = name
    }
}

final class DenyRedirects: NSObject, URLSessionTaskDelegate, Sendable {
    func urlSession(
        _ session: URLSession,
        task: URLSessionTask,
        willPerformHTTPRedirection response: HTTPURLResponse,
        newRequest request: URLRequest,
        completionHandler: @escaping @Sendable (URLRequest?) -> Void
    ) {
        completionHandler(nil)
    }
}

package struct DemoClient {
    private static let origin = URL(string: "http://127.0.0.1:3238")!
    private static let demoEmail = "demo@example.com"
    private let session = URLSession(
        configuration: .ephemeral, delegate: DenyRedirects(), delegateQueue: nil
    )

    private struct CSRF: Decodable { let csrfToken: String }
    private struct Identity: Decodable {
        struct User: Decodable { let email: String? }
        let user: User?
    }
    private struct Settings: Decodable { let default_currency: String }
    private struct Saved: Decodable { let id: Int }
    private struct ListedExpense: Decodable { let id: Int }

    private func request(
        _ path: String,
        method: String = "GET",
        body: Data? = nil,
        headers: [String: String] = [:]
    ) async throws -> Data {
        guard let url = URL(string: path, relativeTo: Self.origin)?.absoluteURL,
              url.scheme == Self.origin.scheme, url.host == Self.origin.host,
              url.port == Self.origin.port else {
            throw PrototypeError("The demo destination must be the local Hercules server.")
        }
        var request = URLRequest(url: url, timeoutInterval: 20)
        request.httpMethod = method
        request.httpBody = body
        for (name, value) in headers { request.setValue(value, forHTTPHeaderField: name) }
        let (data, response) = try await session.data(for: request)
        guard let http = response as? HTTPURLResponse, (200..<300).contains(http.statusCode) else {
            let status = (response as? HTTPURLResponse)?.statusCode ?? 0
            if method == "POST", path == "/api/expenses", (400..<500).contains(status) { throw RefusedError() }
            throw PrototypeError("Local demo request failed (HTTP \(status)).")
        }
        return data
    }

    package init() {}

    package func signIn() async throws {
        let csrf = try JSONDecoder().decode(CSRF.self, from: await request("/api/auth/csrf"))
        var form = URLComponents()
        form.queryItems = [
            URLQueryItem(name: "csrfToken", value: csrf.csrfToken),
            URLQueryItem(name: "email", value: Self.demoEmail),
            URLQueryItem(name: "callbackUrl", value: Self.origin.absoluteString)
        ]
        let body = form.percentEncodedQuery?.replacingOccurrences(of: "+", with: "%2B") ?? ""
        _ = try await request(
            "/api/auth/callback/dev", method: "POST", body: Data(body.utf8),
            headers: [
                "Content-Type": "application/x-www-form-urlencoded",
                "X-Auth-Return-Redirect": "1"
            ]
        )
        try await confirmIdentity()
    }

    private func confirmIdentity() async throws {
        let identity = try JSONDecoder().decode(Identity.self, from: await request("/api/auth/session"))
        guard identity.user?.email == Self.demoEmail else {
            throw PrototypeError("The local session must belong to the demo account.")
        }
    }

    package func reviewOptions() async throws -> (categories: [Category], currency: String) {
        let categories = try JSONDecoder().decode(
            [Category].self, from: await request("/api/categories")
        )
        let settings = try JSONDecoder().decode(Settings.self, from: await request("/api/settings"))
        return (categories, settings.default_currency)
    }

    package func save(_ expense: ExpensePayload) async throws -> Int {
        guard expense.raw_input.hasPrefix("[TEST] ") else {
            throw PrototypeError("The demo only saves expenses labelled [TEST].")
        }
        try await confirmIdentity()
        let body = try JSONEncoder().encode(expense)
        let saved = try JSONDecoder().decode(Saved.self, from: await request(
            "/api/expenses", method: "POST", body: body, headers: ["Content-Type": "application/json"]
        ))
        let month = expense.date.prefix(7)
        let history = try? JSONDecoder().decode(
            [ListedExpense].self, from: await request("/api/expenses?month=\(month)")
        )
        if history?.contains(where: { $0.id == saved.id }) != true {
            print("The save succeeded, but History could not be checked. Check the list before saving again.")
        }
        return saved.id
    }
}
