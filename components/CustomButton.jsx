// Imports:
import { Pressable, StyleSheet } from 'react-native';
// Import Theme:
import { Colors} from '../Theme';

// ================================================================= //

// Custom Button Component:
// Used for various button interactions across the app.
function CustomButton ({ style, ...props }) {
  return (
    // PASS IN A FUNCTION FOR THE STYLE PROP, IF THE PRESSED PARAM IS TRUE THEN IT'S BEING PRESSED
    <Pressable
      style={({ pressed }) => [styles.btn, pressed && styles.pressed, style]}
      {...props}
    />
  );
};

export default CustomButton;

// ================================================================= //

const styles = StyleSheet.create({
  // Button styling:
  btn: {
    backgroundColor: Colors.primary,
    padding: 18,
    borderRadius: 8,
  },
  
  // Styling for the "pressed" state:
  pressed: {
    opacity: 0.5
  },
});

// ================================================================= //