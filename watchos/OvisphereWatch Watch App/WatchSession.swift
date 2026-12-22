import Foundation
import WatchConnectivity

/// Sends a small mood check-in from the watch to the iPhone with WatchConnectivity.
/// The iPhone app needs a matching WCSession delegate. Ovisphere's Expo app does
/// not have one yet, so `isReachable` stays false and the mood is kept on the watch.
final class WatchSession: NSObject, ObservableObject, WCSessionDelegate {
    @Published var reachable = false
    @Published var lastStatus = "Saved on this watch"

    override init() {
        super.init()
        if WCSession.isSupported() {
            let session = WCSession.default
            session.delegate = self
            session.activate()
        }
    }

    /// Saves the mood locally and tries to send it to the paired iPhone.
    func send(mood: String) {
        UserDefaults.standard.set(mood, forKey: "lastMood")
        guard WCSession.isSupported(),
              WCSession.default.activationState == .activated,
              WCSession.default.isReachable else {
            reachable = false
            lastStatus = "Saved on this watch"
            return
        }
        let payload: [String: Any] = [
            "mood": mood,
            "date": ISO8601DateFormatter().string(from: Date()),
        ]
        WCSession.default.sendMessage(
            payload,
            replyHandler: { _ in
                DispatchQueue.main.async {
                    self.lastStatus = "Sent to phone"
                }
            },
            errorHandler: { _ in
                DispatchQueue.main.async {
                    self.lastStatus = "Saved on this watch"
                }
            }
        )
    }

    func session(
        _ session: WCSession,
        activationDidCompleteWith activationState: WCSessionActivationState,
        error: Error?
    ) {
        DispatchQueue.main.async {
            self.reachable = session.isReachable
        }
    }

    func sessionReachabilityDidChange(_ session: WCSession) {
        DispatchQueue.main.async {
            self.reachable = session.isReachable
        }
    }
}
