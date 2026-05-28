// Imports:
import { View, Text, StyleSheet, TextInput, ScrollView, Pressable } from "react-native";
import { useState, useEffect } from "react";
import { useRouter, useLocalSearchParams } from "expo-router";
// Import Components:
import CustomScreen from "../../../components/CustomScreen";
import CustomText from "../../../components/CustomText";
import BackButton from "../../../components/BackButton";
import LoadingState from "../../../components/LoadingState";
import SubmitButton from "../../../components/SubmitButton";
// Import Theme:
import { Colors, Fonts, Input, Validation } from "../../../Theme";
// Import API:
import { getUserById, updateUser } from "../../../api/users";

// ================================================================= //

// Admin User Edit Component:
const AdminUserEdit = () => {
  const router = useRouter();
  const { userId } = useLocalSearchParams();

  // State - Loading / Saving / Error:
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState("");

  // State - Editable Fields:
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [active, setActive] = useState(true);
  const [roleId, setRoleId] = useState(2);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // useEffect - Fetch User (called when userId is changed):
  useEffect(() => {
    fetchUser();
  }, [userId]);

  // Fetch User:
  const fetchUser = async () => {
    try {
      setError("");
      const data = await getUserById(userId);
      setFirstName(data.firstName || "");
      setLastName(data.lastName || "");
      setEmail(data.email || "");
      setActive(data.active ?? true);
      setRoleId(data.roleId ?? 2);
    } catch (err) {
      console.error("Failed to fetch user:", err);
      setError(err.message || "Failed to load user");
    } finally {
      setIsLoading(false);
    }
  };

  // Matches backend regex in utils.js:
  const emailRegex = /^([a-zA-Z0-9_\.\-])+\@(([a-zA-Z0-9\-])+\.)+([a-zA-Z0-9]{2,4})+$/;

  // Validation matching backend user.model.js:
  const validate = () => {
    const newErrors = {};

    if (!firstName.trim()) newErrors.firstName = "First name is required.";
    else if (firstName.trim().length > 30) newErrors.firstName = "First name must be 30 characters or less.";

    if (!lastName.trim()) newErrors.lastName = "Last name is required.";
    else if (lastName.trim().length > 30) newErrors.lastName = "Last name must be 30 characters or less.";

    if (!email.trim()) newErrors.email = "Email is required.";
    else if (!emailRegex.test(email)) newErrors.email = "Please enter a valid email address.";
    else if (email.length > 255) newErrors.email = "Email must be 255 characters or less.";

    if (password || confirmPassword) {
      if (password !== confirmPassword) newErrors.password = "Passwords do not match.";
      else if (password.length < 8) newErrors.password = "Password must be at least 8 characters.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle Save - Update User:
  const handleSave = async () => {
    if (!validate()) return;
    try {
      setIsSaving(true);
      setError("");
      setErrors({});
      setSuccessMsg("");
      const payload = {
        id: Number(userId),
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        active,
        roleId,
      };
      if (password) payload.password = password;
      await updateUser(userId, payload);
      setPassword("");
      setConfirmPassword("");
      setSuccessMsg("User updated successfully.");
    } catch (err) {
      console.error("Failed to update user:", err);
      setError(err.message || "Failed to update user");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <CustomScreen>
        <LoadingState message="Loading user..." />
      </CustomScreen>
    );
  }

  // Return Custom Screen:
  return (
    <CustomScreen>
      {/* Back button */}
      <BackButton />

      <ScrollView contentContainerStyle={styles.container}>
        <CustomText title>Edit User</CustomText>
        <Text style={styles.userId}>ID: {userId}</Text>

        {error ? <Text style={Validation.errorText}>{error}</Text> : null}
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
        />
        {errors.email ? <Text style={Validation.errorText}>{errors.email}</Text> : null}

        {/* Active toggle */}
        <CustomText label>Account Status</CustomText>
        <View style={styles.toggleRow}>
          <Pressable
            style={[styles.toggleButton, active && styles.toggleButtonActive]}
            onPress={() => setActive(true)}
          >
            <Text style={[styles.toggleText, active && styles.toggleTextActive]}>Active</Text>
          </Pressable>
          <Pressable
            style={[styles.toggleButton, !active && styles.toggleButtonInactive]}
            onPress={() => setActive(false)}
          >
            <Text style={[styles.toggleText, !active && styles.toggleTextInactive]}>Inactive</Text>
          </Pressable>
        </View>

        {/* Role toggle */}
        <CustomText label>Role</CustomText>
        <View style={styles.toggleRow}>
          <Pressable
            style={[styles.toggleButton, roleId === 2 && styles.toggleButtonActive]}
            onPress={() => setRoleId(2)}
          >
            <Text style={[styles.toggleText, roleId === 2 && styles.toggleTextActive]}>User</Text>
          </Pressable>
          <Pressable
            style={[styles.toggleButton, roleId === 1 && styles.toggleButtonActive]}
            onPress={() => setRoleId(1)}
          >
            <Text style={[styles.toggleText, roleId === 1 && styles.toggleTextActive]}>Admin</Text>
          </Pressable>
        </View>

        {/* Password change (optional) */}
        <CustomText label>New Password (optional)</CustomText>
        <TextInput
          style={Input.input}
          value={password}
          onChangeText={setPassword}
          placeholder="New password"
          placeholderTextColor={Colors.text + "55"}
          secureTextEntry
        />

        <CustomText label>Confirm Password</CustomText>
        <TextInput
          style={Input.input}
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          placeholder="Confirm new password"
          placeholderTextColor={Colors.text + "55"}
          secureTextEntry
        />
        {errors.password ? <Text style={Validation.errorText}>{errors.password}</Text> : null}

        <SubmitButton label="Save Changes" onPress={handleSave} loading={isSaving} />
      </ScrollView>
    </CustomScreen>
  );
};

export default AdminUserEdit;

// ================================================================= //

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingTop: 70,
    alignItems: "center",
  },
  userId: {
    color: Colors.text,
    fontSize: Fonts.regular,
    opacity: 0.5,
    marginBottom: 20,
  },
  toggleRow: {
    flexDirection: "row",
    width: "80%",
    marginBottom: 10,
    gap: 10,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
    backgroundColor: Colors.accentThree,
    borderWidth: 1,
    borderColor: Colors.secondary,
  },
  toggleButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  toggleButtonInactive: {
    backgroundColor: Colors.error,
    borderColor: Colors.error,
  },
  toggleText: {
    color: Colors.text,
    fontWeight: "bold",
    fontSize: Fonts.regular,
  },
  toggleTextActive: {
    color: Colors.accentTwo,
  },
  toggleTextInactive: {
    color: Colors.text,
  },

});

// ================================================================= //
