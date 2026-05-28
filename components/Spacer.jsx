// Imports:
import { View } from 'react-native';

// ================================================================= //

// Spacer Component:
// Adds vertical or horizontal space between components
const Spacer = ({ width = "100%", height = 15 }) => {
  return (
    <View style={{ width, height }} />
  );
};

export default Spacer;

// ================================================================= //