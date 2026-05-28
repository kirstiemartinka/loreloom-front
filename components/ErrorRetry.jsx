// Imports:
import { StyleSheet, View, Text, Pressable } from "react-native";
// Import Theme:
import { Colors, Fonts } from "../Theme";

// ================================================================= //

// Error Retry Component:
// Displays an error message inside a tinted container with an optional Retry button.
// Used across list and detail screens when a fetch fails.
const ErrorRetry = ({ message, onRetry }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.errorText}>{message}</Text>
      {onRetry && (
        <Pressable
          style={({ pressed }) => [
            styles.retryButton,
            pressed && styles.retryButtonPressed,
          ]}
          onPress={onRetry}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </Pressable>
      )}
    </View>
  );
};

export default ErrorRetry;

// ================================================================= //

const styles = StyleSheet.create({
  container: {
    width: "100%",
    padding: 15,
    backgroundColor: Colors.error + "20",
    borderRadius: 8,
    marginBottom: 15,
    alignItems: "center",
  },
  errorText: {
    color: Colors.error,
    fontSize: Fonts.regular,
    marginBottom: 10,
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: Colors.primary,
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  retryButtonPressed: {
    opacity: 0.6,
  },
  retryButtonText: {
    color: Colors.accentTwo,
    fontWeight: "bold",
  },
});

// ================================================================= //