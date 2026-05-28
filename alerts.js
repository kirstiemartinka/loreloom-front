// Cross-Platform Alerts:
// Alert.alert does NOT work on Expo Web — it is a no-op.
// This utility uses window.alert / window.confirm on web,
// and the native Alert.alert on iOS / Android.
import { Alert, Platform } from "react-native";

// ================================================================= //

// showAlert - Single-button alert (informational):
export function showAlert(title = "", message = "") {
  if (Platform.OS === "web" && typeof window !== "undefined") {
    const body = message ? `${title}\n\n${message}` : title;
    window.alert(body);
    return;
  }
  Alert.alert(title, message);
}

// ================================================================= //

// showConfirm - Two-button confirm dialog (Cancel / OK):
// Returns a Promise<boolean> — true if confirmed, false if cancelled.
export function showConfirm(
  title = "",
  message = "",
  options = { okText: "OK", cancelText: "Cancel" }
) {
  return new Promise((resolve) => {
    if (Platform.OS === "web" && typeof window !== "undefined") {
      const confirmed = window.confirm(
        message ? `${title}\n\n${message}` : title
      );
      resolve(!!confirmed);
      return;
    }

    // Native: two-button dialog
    Alert.alert(
      title,
      message,
      [
        {
          text: options.cancelText || "Cancel",
          onPress: () => resolve(false),
          style: "cancel",
        },
        {
          text: options.okText || "OK",
          onPress: () => resolve(true),
        },
      ],
      { cancelable: true }
    );
  });
}

// ================================================================= //
