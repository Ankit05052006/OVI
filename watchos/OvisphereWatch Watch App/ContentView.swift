import SwiftUI

struct ContentView: View {
    @EnvironmentObject private var session: WatchSession
    @State private var mood: String? = UserDefaults.standard.string(forKey: "lastMood")

    private let options: [(id: String, label: String)] = [
        ("good", "Good"),
        ("okay", "Okay"),
        ("tired", "Tired"),
    ]

    var body: some View {
        ScrollView {
            VStack(spacing: 8) {
                Text("Ovisphere")
                    .font(.headline)
                Text("How are you right now?")
                    .font(.footnote)
                    .multilineTextAlignment(.center)
                ForEach(options, id: \.id) { option in
                    Button {
                        mood = option.id
                        session.send(mood: option.id)
                    } label: {
                        Text(option.label)
                            .frame(maxWidth: .infinity)
                    }
                    .buttonStyle(.borderedProminent)
                    .tint(mood == option.id ? .orange : .gray.opacity(0.4))
                    .accessibilityLabel("Mood: \(option.label)")
                }
                Text(session.lastStatus)
                    .font(.caption2)
                    .foregroundStyle(.secondary)
                    .multilineTextAlignment(.center)
            }
            .padding(.horizontal, 4)
        }
    }
}
