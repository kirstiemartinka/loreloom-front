// Imports:
import { useState } from "react";
import { View, Text, StyleSheet, TextInput, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
// Import Auth: 
import { useAuth } from "../contexts/AuthContext";
// Import API:
import { updateUser } from "../api/users";
// Import Components:
import CustomScreen from "../components/CustomScreen";
import CustomText from "../components/CustomText";
import BackButton from "../components/BackButton";
import SubmitButton from "../components/SubmitButton";
// Import Theme:
import { Colors, Fonts, Input, Validation } from "../Theme";

// ================================================================= //

//  Account Settings for User / Profile Component:
const Profile = () => {
  const router = useRouter();
  const { user, login: refreshAuth, token } = useAuth();

  const [firstName, setFirstName] = useState(user?.firstName || "");
  const [lastName, setLastName] = useState(user?.lastName || "");
  const [email, setEmail] = useState(user?.email || "");
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState("");

  // Matches backend regex in utils.js:
  const emailRegex = /^([a-zA-Z0-9_\.\-])+\@(([a-zA-Z0-9\-])+\.)+([a-zA-Z0-9]{2,4})+$/;

  // Profile Update Validation:
  const validate = () => {
    const newErrors = {};

    if (!firstName.trim()) {
      newErrors.firstName = "First name is required.";
    } else if (firstName.trim().length > 30) {
      newErrors.firstName = "First name must be 30 characters or less.";
    }

    if (!lastName.trim()) {
      newErrors.lastName = "Last name is required.";
    } else if (lastName.trim().length > 30) {
      newErrors.lastName = "Last name must be 30 characters or less.";
    }

    if (!email.trim()) {
      newErrors.email = "Email is required.";
    } else if (!emailRegex.test(email)) {
      newErrors.email = "Please enter a valid email address.";
    } else if (email.length > 255) {
      newErrors.email = "Email must be 255 characters or less.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Handle Update Form Submission:
  const handleSave = async () => {
    if (!validate()) {
      return;
    }

    try {
      setIsSaving(true);
      setErrors({});
      setSuccessMsg("");

      await updateUser(user.id, {
        id: user.id,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        roleId: user.roleId,
        active: user.active ?? true,
      });

      // Refresh the stored user in AuthContext so the name updates everywhere:
      const updatedUser = { ...user, firstName: firstName.trim(), lastName: lastName.trim(), email: email.trim() };
      await refreshAuth(updatedUser, token);
      setSuccessMsg("Profile updated successfully.");
    } catch (err) {
      console.error("Failed to update profile:", err);
      setErrors({ submit: err.message || "Failed to save changes." });
    } finally {
      setIsSaving(false);
    }
  };

  const roleName = user?.roleId === 1 ? "Administrator" : "User";

  // Return Custom Screen:
  return (
    <CustomScreen>
      <BackButton />

      <ScrollView contentContainerStyle={styles.container}>
        <CustomText title>Account Settings</CustomText>

        {/* Profile picture placeholder */}
        <View style={styles.avatarCircle}>
          <Ionicons name="person" size={52} color={Colors.primary} />
        </View>

        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>{roleName}</Text>
        </View>

        {/* Validation Submit Errors */}
        {errors.submit ? <Text style={Validation.errorText}>{errors.submit}</Text> : null}
        {/* Validation Submit Success */}
        {successMsg ? <Text style={Validation.successText}>{successMsg}</Text> : null}

        <CustomText label>First Name</CustomText>
        <TextInput
          style={Input.input}
          value={firstName}
          onChangeText={setFirstName}
          placeholder="First name"
          placeholderTextColor={Colors.text + "55"}
          maxLength={30}
        />

        {/* Validation First Name Errors */}
        {errors.firstName ? <Text style={Validation.errorText}>{errors.firstName}</Text> : null}

        <CustomText label>Last Name</CustomText>
        <TextInput
          style={Input.input}
          value={lastName}
          onChangeText={setLastName}
          placeholder="Last name"
          placeholderTextColor={Colors.text + "55"}
          maxLength={30}
        />
        {/* Validation Last Name Errors */}
        {errors.lastName ? <Text style={Validation.errorText}>{errors.lastName}</Text> : null}

        <CustomText label>Email</CustomText>
        <TextInput
          style={Input.input}
          value={email}
          onChangeText={setEmail}
          placeholder="Email address"
          placeholderTextColor={Colors.text + "55"}
          keyboardType="email-address"
          autoCapitalize="none"
          maxLength={255}
        />

        {/* Validation Email Errors */}
        {errors.email ? <Text style={Validation.errorText}>{errors.email}</Text> : null}

        <SubmitButton label="Save Changes" onPress={handleSave} loading={isSaving} />
      </ScrollView>
    </CustomScreen>
  );
};

export default Profile;

// ================================================================= //

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingTop: 70,
    alignItems: "center",
  },
  avatarCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.accentThree,
    borderWidth: 2,
    borderColor: Colors.secondary,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 16,
    marginBottom: 12,
  },
  roleBadge: {
    backgroundColor: Colors.secondary,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 4,
    marginBottom: 24,
  },
  roleText: {
    color: Colors.text,
    fontSize: Fonts.regular,
    fontWeight: "bold",
  },

});

// ================================================================= //