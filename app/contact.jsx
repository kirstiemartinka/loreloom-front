// Imports:
import { useState } from 'react';
import { StyleSheet, View, Text, TextInput, ScrollView, Alert, Image } from 'react-native';
import { useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
// Import Images:
import Logo from '../assets/loreloom-logo.png';
// Import Components:
import CustomText from '../components/CustomText';
import CustomScreen from '../components/CustomScreen';
import BackButton from '../components/BackButton';
import SubmitButton from '../components/SubmitButton';
import Spacer from '../components/Spacer';
import WipBadge from '../components/WipBadge';
// Import Theme:
import { Colors, Fonts, Input, Validation } from '../Theme';

// ================================================================= //

const RECIPIENT = 'kirstiemartinka@gmail.com';
const WORD_LIMIT = 250;

const countWords = (text) =>
  text.trim() === '' ? 0 : text.trim().split(/\s+/).length;

// ================================================================= //

// Contact Form Component:
const Contact = () => {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [comment, setComment] = useState('');
  const [errors, setErrors] = useState({});

  const wordCount = countWords(comment);
  const wordsOver = wordCount > WORD_LIMIT;

  // Contact Form Validation:
  const validate = () => {
    const newErrors = {};

    if (!name.trim()) {
      newErrors.name = "Name is required.";
    }

    if (!email.trim()) {
      newErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!comment.trim()) {
      newErrors.comment = "Comment is required.";
    } else if (wordsOver) {
      newErrors.comment = `Please keep your comment under ${WORD_LIMIT} words.`;
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };


  // Handle Contact Form Submission:
  const handleSubmit = async () => {
    if (!validate()) {
      return;
    }

    // Email Content to Recipient:
    const subject = encodeURIComponent(`LoreLoom Contact Form - ${name}`);
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\n\nMessage:\n${comment}`
    );
    const url = `mailto:${RECIPIENT}?subject=${subject}&body=${body}`;
    const supported = await Linking.canOpenURL(url);

    if (supported) {
      await Linking.openURL(url);
    } else {
      Alert.alert("Error", "No mail client is available on this device.");
    }
  };

  // Return the Custom Screen:
  return (
    <CustomScreen>
      <BackButton />

      <ScrollView contentContainerStyle={styles.container}>
        <Image source={Logo} style={styles.logo} />
        <CustomText title>Contact Us</CustomText>
        <CustomText subtitle>
          Have a question, bug report, or suggestion? We'd love to hear from you!
        </CustomText>
        <WipBadge />

        <Spacer height={40} />

        <CustomText label>Name</CustomText>
        <TextInput
          style={Input.input}
          value={name}
          onChangeText={setName}
          placeholder="First and Last Name"
          placeholderTextColor={Colors.text + "55"}
        />

        {/* User Name Validation Errors */}
        {errors.name ? <Text style={Validation.errorText}>{errors.name}</Text> : null}

        <CustomText label>Email Address</CustomText>
        <TextInput
          style={Input.input}
          value={email}
          onChangeText={setEmail}
          placeholder="Enter your email address (e.g. your@email.com)"
          placeholderTextColor={Colors.text + "55"}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        {/* User Email Validation Errors */}
        {errors.email ? <Text style={Validation.errorText}>{errors.email}</Text> : null}

        <CustomText label>Comment</CustomText>
        <TextInput
          style={styles.textArea}
          value={comment}
          onChangeText={setComment}
          placeholder="Write your message here..."
          placeholderTextColor={Colors.text + "55"}
          multiline
          textAlignVertical="top"
        />
        <Text style={[styles.wordCount, wordsOver && styles.wordCountOver]}>
          {wordCount} / {WORD_LIMIT} words
        </Text>

        {/* User Comment Validation Errors */}
        {errors.comment ? <Text style={Validation.errorText}>{errors.comment}</Text> : null}

        <SubmitButton
          label="Submit Form"
          onPress={handleSubmit}
          icon="send"
          style={{ marginTop: 16 }}
        />
      </ScrollView>
    </CustomScreen>
  );
};

export default Contact;

// ================================================================= //

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center", 
    alignItems: "center",
    padding: 20,
    paddingTop: 70,
  },
  logo: {
    width: 100,
    height: 100,
    marginBottom: 20,
  },
  textArea: {
    height: 160,
    borderRadius: 8,
    marginBottom: 6,
    width: "80%",
    paddingHorizontal: 10,
    paddingTop: 10,
    color: Colors.text,
    backgroundColor: Colors.accentThree,
    fontSize: Fonts.regular,
  },
  wordCount: {
    width: "80%",
    textAlign: "right",
    color: Colors.text,
    fontSize: 11,
    opacity: 0.55,
    marginBottom: 4,
  },
  wordCountOver: {
    color: Colors.error,
    opacity: 1,
  },
});

// ================================================================= //