// Imports:
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
// Import Components:
import CustomScreen from '../components/CustomScreen';
import CustomText from '../components/CustomText';
import BackButton from '../components/BackButton';
import WipBadge from '../components/WipBadge';
import Spacer from '../components/Spacer';
// Import Theme:
import { Colors, Fonts } from '../Theme';

// ================================================================= //

// Subscription Component:
const Subscription = () => {
  // Return Custom Screen:
  return (
    <CustomScreen>
      <BackButton />

      <View style={styles.container}>
        <Ionicons name="star" size={64} color={Colors.primary} />
        <CustomText title>Subscription</CustomText>

        <WipBadge />

        <Text style={styles.body}>
          LoreLoom is not yet available on the App Store or Google Play.
        </Text>
        <Text style={styles.body}>
          Once launched, subscription options will appear here — including any
          free and premium tiers.
        </Text>
        <Text style={styles.body}>
          Stay tuned!
        </Text>
      </View>
    </CustomScreen>
  );
};

export default Subscription;

// ================================================================= //

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 30,
    gap: 16,
  },
  body: {
    color: Colors.text,
    fontSize: Fonts.regular,
    opacity: 0.75,
    textAlign: "center",
    lineHeight: 22,
  },
});

// ================================================================= //