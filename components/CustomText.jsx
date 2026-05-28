// Imports:
import { Text } from 'react-native';
// Import Theme:
import { Colors, Fonts } from '../Theme';

// ================================================================= //

// Custom Text Component:
// Creates a custom text element with predefined styles for title, subtitle, and label.
const CustomText = ({ style, title = false, subtitle = false, label = false, ...props }) => {

  let color = Colors.text;
  let fontSize = Fonts.medium;
  let extraStyle = {};

  if(title){
    fontSize = Fonts.large
    color = Colors.primary
    extraStyle = { fontWeight: "bold" }
  } else if(subtitle){
    fontSize = Fonts.regular
    extraStyle = { opacity: 0.7, textAlign: "center", marginTop: 4, lineHeight: 20 }
  } else if(label){
    fontSize = 16
    extraStyle = { fontWeight: "bold", width: "80%", marginBottom: 10, paddingLeft: 5 }
  }

  return (
    <Text
      style={[{color, fontSize}, extraStyle, style]}
      {...props}
    />
  );
};

export default CustomText;

// ================================================================= //