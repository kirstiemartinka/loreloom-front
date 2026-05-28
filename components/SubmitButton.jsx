// Imports:
import { Text, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
// Import Theme:
import { Colors, Fonts } from '../Theme';

// ================================================================= //

// SubmitButton Component:
// Reusable form submit/save/create button.

// Props:
//   label    — Button text (e.g. "Submit", "Save Changes", "Create Account")
//   onPress  — Press handler
//   loading  — Shows ActivityIndicator when true
//   disabled — Disables the button
//   icon     — Optional Ionicons icon name (e.g. "send")
//   style    — Optional style overrides for the container

const SubmitButton = ({ label = "Submit", onPress, loading = false, disabled = false, icon, style }) => {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        loading && styles.buttonDisabled,
        disabled && styles.buttonDisabled,
        pressed && { opacity: 0.6 },
        style,
      ]}
      onPress={onPress}
      disabled={loading || disabled}
    >
      {loading ? (
        <ActivityIndicator size="small" color={Colors.accentTwo} />
      ) : (
        <>
          {icon ? <Ionicons name={icon} size={18} color={Colors.accentTwo} /> : null}
          <Text style={styles.buttonText}>{label}</Text>
        </>
      )}
    </Pressable>
  );
};

export default SubmitButton;

// ================================================================= //

const styles = StyleSheet.create({
  button: {
    width: "80%",
    backgroundColor: Colors.primary,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 20,
    marginBottom: 40,
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: Colors.accentTwo,
    fontSize: Fonts.medium,
    fontWeight: "bold",
  },
});

// ================================================================= //