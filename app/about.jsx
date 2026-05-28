// Imports:
import { StyleSheet, View } from 'react-native';
// Import Components:
import CustomText from '../components/CustomText';
import Spacer from '../components/Spacer';
import CustomScreen from '../components/CustomScreen';
import BackButton from '../components/BackButton';

// ================================================================= //

// About Us Screen Component:
const About = () => {
  // Return the Custom Screen:
  return (
    <CustomScreen>
      <BackButton />
      <View style={styles.container}>
        <CustomText title>About LoreLoom</CustomText>
        <Spacer />
        <CustomText>
          LoreLoom is an innovative storytelling application designed to help writers and creators
          weave intricate narratives and build immersive worlds.
        </CustomText>
        <Spacer />
        <CustomText>
          Whether you're crafting a novel, developing a game, or simply exploring your creativity,
          LoreLoom provides the tools you need to bring your stories to life.
        </CustomText>
      </View>
    </CustomScreen>
  );
};

export default About;

// ================================================================= //

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center", 
    alignItems: 'center',
    padding: 20,
    paddingTop: 70,
  },
});

// ================================================================= //