import SwiftUI
import WebKit
import UIKit

@main
struct SkyjamApp: App {
    var body: some Scene {
        WindowGroup {
            ArcadeView()
                .ignoresSafeArea(.container)
                .statusBarHidden(true)
                .persistentSystemOverlays(.hidden)
        }
    }
}

struct ArcadeView: UIViewRepresentable {
    @MainActor final class Bridge: NSObject, WKNavigationDelegate, WKScriptMessageHandler {
        static let key = "skyjam.progress.1"

        func userContentController(_ userContentController: WKUserContentController,
                                   didReceive message: WKScriptMessage) {
            guard message.frameInfo.isMainFrame,
                  message.frameInfo.request.url?.isFileURL == true,
                  let text = message.body as? String else { return }
            if message.name == "progress", text.utf8.count < 32768,
               let parsed = try? JSONSerialization.jsonObject(with: Data(text.utf8)),
               parsed is [String: Any] {
                UserDefaults.standard.set(text, forKey: Self.key)
            } else if message.name == "feedback" {
                let style: UIImpactFeedbackGenerator.FeedbackStyle = text == "perfect" ? .medium : .light
                UIImpactFeedbackGenerator(style: style).impactOccurred()
            }
        }

        func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                     decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            decisionHandler(navigationAction.request.url?.isFileURL == true ? .allow : .cancel)
        }

        func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
            ArcadeView.loadGame(webView)
        }
    }

    func makeCoordinator() -> Bridge { Bridge() }

    static func loadGame(_ view: WKWebView) {
        let scripts = view.configuration.userContentController
        scripts.removeAllUserScripts()
        if let save = UserDefaults.standard.string(forKey: Bridge.key),
           let bytes = try? JSONEncoder().encode(save),
           let json = String(data: bytes, encoding: .utf8) {
            let setup = WKUserScript(source: "window.skyjamSave = \(json);",
                                     injectionTime: .atDocumentStart, forMainFrameOnly: true)
            scripts.addUserScript(setup)
        }
        guard let index = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "Game") else {
            assertionFailure("Game/index.html missing from bundle")
            return
        }
        view.loadFileURL(index, allowingReadAccessTo: index.deletingLastPathComponent())
    }

    func makeUIView(context: Context) -> WKWebView {
        let configuration = WKWebViewConfiguration()
        configuration.allowsInlineMediaPlayback = true
        configuration.userContentController.add(context.coordinator, name: "progress")
        configuration.userContentController.add(context.coordinator, name: "feedback")
        let view = WKWebView(frame: .zero, configuration: configuration)
        view.navigationDelegate = context.coordinator
        view.isOpaque = false
        view.backgroundColor = UIColor(red: 0.02, green: 0.05, blue: 0.24, alpha: 1)
        view.scrollView.contentInsetAdjustmentBehavior = .never
        view.scrollView.bounces = false
        view.allowsLinkPreview = false
        view.scrollView.isScrollEnabled = false
        Self.loadGame(view)
        return view
    }

    func updateUIView(_ view: WKWebView, context: Context) {}
}
