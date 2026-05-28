// Imports:
import { StyleSheet, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
// Import Theme:
import { Colors } from "../Theme";

// ================================================================= //

// Back Button Component:
// Absolute-positioned back arrow used across all screens.
// Pass an optional `onPress` to override the default `router.back()` behavior.
const BackButton = ({ onPress, style }) => {
  const router = useRouter();

  return (
    <Pressable
      style={[styles.backButton, style]}
      onPress={onPress || (() => router.back())}
    >
      <Ionicons name="arrow-back" size={24} color={Colors.text} />
    </Pressable>
  );
};

export default BackButton;

// ================================================================= //

const styles = StyleSheet.create({
  backButton: {
    position: "absolute",
    top: 50,
    left: 20,
    zIndex: 10,
    padding: 10,
  },
});

// ================================================================= //