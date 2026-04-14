import Foundation

struct ControlEvent: Decodable {
    let eventType: String
    let x: Double?
    let y: Double?
    let key: String?
    let text: String?
}

final class ControlEventApplier {
    func apply(_ event: ControlEvent) {
        // iOS policy typically restricts global synthetic input injection.
        // This is intentionally scoped for app-level interaction handling only.
        switch event.eventType {
        case "text-input":
            applyText(event.text)
        default:
            break
        }
    }

    private func applyText(_ text: String?) {
        // TODO: route to focused app UI control where available.
        _ = text
    }
}
