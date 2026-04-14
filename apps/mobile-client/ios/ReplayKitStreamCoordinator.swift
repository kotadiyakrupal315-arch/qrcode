import Foundation
import ReplayKit

final class ReplayKitStreamCoordinator: NSObject, RPBroadcastActivityViewControllerDelegate {
    func presentBroadcastPicker() {
        // TODO: Present RPBroadcastActivityViewController and start extension broadcast.
    }

    func broadcastActivityViewController(_ broadcastActivityViewController: RPBroadcastActivityViewController,
                                         didFinishWith broadcastController: RPBroadcastController?,
                                         error: Error?) {
        if let error {
            print("Broadcast setup error: \(error.localizedDescription)")
            return
        }
        broadcastController?.startBroadcast { startError in
            if let startError {
                print("Broadcast start error: \(startError.localizedDescription)")
            }
        }
    }
}
