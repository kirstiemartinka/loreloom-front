// Imports:
import { View, Text, StyleSheet } from 'react-native';
// Import Theme:
import { Colors } from '../Theme';

// ================================================================= //

// WipBadge - "Work in Progress" Banner Badge
const WipBadge = ({ style }) => (
  <View style={[styles.badge, style]}>
    <Text style={styles.text}>Work in Progress</Text>
  </View>
);

export default WipBadge;

// ================================================================= //

const styles = StyleSheet.create({
  badge: {
    backgroundColor: Colors.secondary,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 4,
    marginTop: 12,
  },
  text: {
    color: Colors.text,
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
});

// ================================================================= //