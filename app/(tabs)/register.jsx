// Imports:
import { useState } from 'react';
import { StyleSheet, Text, TextInput, Image, View, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as Linking from 'expo-linking';
// Import Images:
import Logo from '../../assets/loreloom-logo.png';
// Import Custom Components:
import { Validation, Input, Colors, Fonts } from '../../Theme';
import CustomScreen from '../../components/CustomScreen';
import CustomText from '../../components/CustomText';
import Spacer from '../../components/Spacer';
import SubmitButton from '../../components/SubmitButton';
import WipBadge from '../../components/WipBadge';

// ================================================================= //

const RECIPIENT = "kirstiemartinka@gmail.com";

// Matches backend regex in utils.js:
const emailRegex = /^([a-zA-Z0-9_\.\-])+\@(([a-zA-Z0-9\-])+\.)+([a-zA-Z0-9]{2,4})+$/;

// ================================================================= //

// Register Component:
const Register = () => {
  const router = useRouter();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  // REGISTER VALIDATION — mirrors rules from user.model.js validate():
  const validate = () => {
    const newErrors = {};

    // FIRST NAME: required, max 30 characters
    if (!firstName.trim())
      newErrors.firstName = "First name is required.";
    else if (firstName.trim().length > 30)
      newErrors.firstName = "First name must be 30 characters or less.";

    // LAST NAME: required, max 30 characters
    if (!lastName.trim())
      newErrors.lastName = "Last name is required.";
    else if (lastName.trim().length > 30)
      newErrors.lastName = "Last name must be 30 characters or less.";

    // EMAIL: required, valid format, max 255 characters
    if (!email.trim())
      newErrors.email = "Email is required.";
    else if (!emailRegex.test(email))
      newErrors.email = "Please enter a valid email address.";
    else if (email.length > 255)
      newErrors.email = "Email must be 255 characters or less.";

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Handle Register Submission:
  const handleRegister = async () => {
    if (!validate()) {
      return;
    }

    setIsLoading(true);

    try {
      const subject = encodeURIComponent("LoreLoom — New Account Request");
      const body = encodeURIComponent(
        `New Account Request\n` +
        `--------------------\n` +
        `First Name: ${firstName.trim()}\n` +
        `Last Name: ${lastName.trim()}\n` +
        `Email: ${email.trim()}\n\n` +
        `Please create an account for this user and send them a temporary password.`
      );
      const url = `mailto:${RECIPIENT}?subject=${subject}&body=${body}`;
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert("Error", "No mail client is available on this device.");
      }
    } catch (error) {
      setErrors({ submit: "Something went wrong. Please try again." });
    } finally {
      setIsLoading(false);
    }
  };

  // Return Custom Screen:
  return (
    <CustomScreen>
      <ScrollView contentContainerStyle={styles.container}>
        <Image source={Logo} style={styles.logo} />
        <CustomText title>Request an Account</CustomText>
        <CustomText subtitle style={{ width: '80%' }}>
          Account requests are reviewed and approved by an administrator.
          Once approved, a temporary password will be sent to your email.
        </CustomText>
        <WipBadge />

        <Spacer height={40} />

        {/* User Validation Errors */}
        {errors.submit ? (
          <Text style={Validation.errorText}>{errors.submit}</Text>
        ) : null}

        <CustomText label>First Name</CustomText>
        <TextInput
          style={Input.input}
          value={firstName}
          onChangeText={setFirstName}
          placeholder="Enter your first name"
          placeholderTextColor={Colors.text + "55"}
          maxLength={30}
          editable={!isLoading}
        />

        {/* First Name Validation Error */}
        {errors.firstName ? <Text style={Validation.errorText}>{errors.firstName}</Text> : null}

        <CustomText label>Last Name</CustomText>
        <TextInput
          style={Input.input}
          value={lastName}
          onChangeText={setLastName}
          placeholder="Enter your last name"
          placeholderTextColor={Colors.text + "55"}
          maxLength={30}
          editable={!isLoading}
        />

        {/* Last Name Validation Error */}
        {errors.lastName ? <Text style={Validation.errorText}>{errors.lastName}</Text> : null}

        <CustomText label>Email</CustomText>
        <TextInput
          style={Input.input}
          value={email}
          onChangeText={setEmail}
          placeholder="Enter your email address (e.g. your@email.com)"
          placeholderTextColor={Colors.text + "55"}
          keyboardType="email-address"
          autoCapitalize="none"
          editable={!isLoading}
        />

        {/* Email Validation Error */}
        {errors.email ? <Text style={Validation.errorText}>{errors.email}</Text> : null}

        <SubmitButton
          label="Submit Request"
          onPress={handleRegister}
          loading={isLoading}
          style={{ marginBottom: 0 }}
        />

        <Text style={styles.loginPrompt}>
          Already have an account?{" "}
          <Text style={styles.loginLink} onPress={() => router.back()}>
            Log In
          </Text>
        </Text>

        <Spacer height={40} />
      </ScrollView>
      <StatusBar style="light" />
    </CustomScreen>
  );
};

export default Register;

// ================================================================= //

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    paddingTop: 40,
  },
  logo: {
    width: 100,
    height: 100,
    marginBottom: 20,
  },
  loginPrompt: {
    color: Colors.text,
    fontSize: Fonts.regular,
    opacity: 0.75,
    textAlign: 'center',
    marginTop: 16,
  },
  loginLink: {
    color: Colors.primary,
    fontWeight: 'bold',
    opacity: 1,
  },
});

// ================================================================= //