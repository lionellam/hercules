// swift-tools-version: 6.2
import PackageDescription

let package = Package(
    name: "HerculesLogPrototype",
    platforms: [.macOS(.v26)],
    targets: [
        // Parsing, its checks and the demo connection, shared by both programs
        .target(name: "HerculesCore"),
        .executableTarget(name: "HerculesLog", dependencies: ["HerculesCore"]),
        .executableTarget(name: "HerculesMac", dependencies: ["HerculesCore"])
    ]
)
