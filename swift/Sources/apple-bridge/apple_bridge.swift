import Foundation
import EventKit

func writeOK(_ data: Any) {
    let envelope: [String: Any] = ["status": "ok", "data": data]
    let json = try! JSONSerialization.data(withJSONObject: envelope, options: [])
    FileHandle.standardOutput.write(json)
    FileHandle.standardOutput.write(Data("\n".utf8))
}

func writeError(code: String, message: String) -> Never {
    let envelope: [String: Any] = [
        "status": "error",
        "error": ["code": code, "message": message],
    ]
    let json = try! JSONSerialization.data(withJSONObject: envelope, options: [])
    FileHandle.standardOutput.write(json)
    FileHandle.standardOutput.write(Data("\n".utf8))
    exit(1)
}

func requestCalendarAccess(_ store: EKEventStore) async -> Bool {
    if #available(macOS 14.0, *) {
        do {
            return try await store.requestFullAccessToEvents()
        } catch {
            return false
        }
    } else {
        return await withCheckedContinuation { continuation in 
        store.requestAccess(to: .event) {
            granted, _ in 
            continuation.resume(returning: granted)
            } 
        }
    }
}



@main
struct AppleBridge {
    static func main() async {
        let arguments = Array(CommandLine.arguments.dropFirst())

        guard let subcommand = arguments.first else {
            FileHandle.standardError.write(Data("usage: apple-bridge <subcommand>\n".utf8))
            exit(1)
        }

        switch subcommand {
            case "version": 
                writeOK(["version": "0.0.0"])

            case "calendars":
                let store = EKEventStore()
                let granted = await requestCalendarAccess(store)
                guard granted else {
                    writeError(code: "calendar_access_denied", message: "Calendar access was not granted.")
                }

                let calendars = store.calendars(for: .event).map {
                    calendar -> [String: Any] in 
                    [
                        "id": calendar.calendarIdentifier,
                        "title": calendar.title,
                        "source": calendar.source.title,
                        "allowsContentModifications": calendar.allowsContentModifications,
                    ]
                }
                writeOK(calendars)
            
            default:
                writeError(code: "unknown-subcommand", message: "unknown subcommand: \(subcommand)")
        }
    }
}
