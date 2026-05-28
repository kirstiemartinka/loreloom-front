// Imports:
import { StyleSheet, View, Text, ActivityIndicator } from "react-native";
// Import Theme:
import { Colors, Fonts } from "../Theme";

// ================================================================= //

// Loading State Component:
// Centered spinner with optional loading message.
// Used across list and detail screens while data is being fetched.
const LoadingState = ({ message = "Loading..." }) => {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={Colors.primary} />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
};

export default LoadingState;

// ================================================================= //

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  text: {
    color: Colors.text,
    fontSize: Fonts.regular,
    marginTop: 10,
    opacity: 0.7,
  },
});

// ================================================================= //