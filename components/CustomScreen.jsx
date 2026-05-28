// Imports:
import { StyleSheet, Text, View } from 'react-native';
// Import Theme:
import { Colors } from '../Theme';

// ================================================================= //

const CustomScreen = ({style, ...props}) => {
  return (
    <View style={[styles.container, style]} {...props} />
  );
};

export default CustomScreen;

// ================================================================= //

const styles = StyleSheet.create({
  container:{
    backgroundColor: Colors.screenBackground,
    flex: 1,
    alignSelf: "stretch",
    justifyContent: "center",
  }
});

// ================================================================= //