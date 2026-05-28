// Imports:
import { StyleSheet, View, Text } from "react-native";
// Import Theme:
import { Colors, Fonts } from "../Theme";

// ================================================================= //

// Empty State Component:
// Centered message shown when a list has no data.
// Accepts a custom message prop.
const EmptyState = ({ message = "Nothing here yet." }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>{message}</Text>
    </View>
  );
};

export default EmptyState;

// ================================================================= //

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 50,
  },
  text: {
    color: Colors.text,
    fontSize: Fonts.regular,
    opacity: 0.7,
    textAlign: "center",
  },
});

// ================================================================= //