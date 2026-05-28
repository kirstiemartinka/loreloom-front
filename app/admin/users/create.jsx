// Imports:
import { View, Text, StyleSheet, TextInput, ScrollView, Pressable } from "react-native";
import { useState } from "react";
import { useRouter } from "expo-router";
// Import Components:
import CustomScreen from "../../../components/CustomScreen";
import CustomText from "../../../components/CustomText";
import BackButton from "../../../components/BackButton";
import SubmitButton from "../../../components/SubmitButton";
// Import Theme:
import { Colors, Fonts, Input, Validation } from "../../../Theme";
// Import API:
import { createUser } from "../../../api/users";

// ================================================================= //

// Admin User Create Component:
const AdminUserCreate = () => {
  const router = useRouter();

  // State - Loading / Error:
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});

  // State - Editable Fields:
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [active, setActive] = useState(true);
  const [roleId, setRoleId] = useState(2);

  // Matches backend regex in utils.js:
  const emailRegex = /^([a-zA-Z0-9_\.\-])+\@(([a-zA-Z0-9\-])+\.)+([a-zA-Z0-9]{2,4})+$/;

  // Validation matching backend user.model.js:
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

    if (!password) {
      newErrors.password = "Password is required.";
    } else if (password.length < 8) {
      newErrors.password = "Password must be at least 8 characters.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Handle Create - Create New User:
  const handleCreate = async () => {
    if (!validate()) return;
    try {
      setIsSaving(true);
      setError("");
      setErrors({});
      await createUser(null, {
        id: 0,         // 0 = new user (required by user.model.js)
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        password,
        roleId,
        active,
      });
      // Navigate back to User Management with a success message:
      router.replace({
        pathname: "/admin/users",
        params: { success: "User created successfully." },
      });
    } catch (err) {
      console.error("Failed to create user:", err);
      setError(err.message || "Failed to create user.");
    } finally {
      setIsSaving(false);
    }
  };

  // Return Custom Screen:
  return (
    <CustomScreen>
      <BackButton />

      <ScrollView contentContainerStyle={styles.container}>
        <CustomText title>Create User</CustomText>
        <CustomText subtitle style={{ marginBottom: 20, width: '80%' }}>
          Create a new account and provide the user with their temporary password.
        </CustomText>

        {/* User Validation Error */}
        {error ? <Text style={Validation.errorText}>{error}</Text> : null}

        <CustomText label>First Name</CustomText>
        <TextInput
          style={Input.input}
          value={firstName}
          onChangeText={setFirstName}
          placeholder="First name"
          placeholderTextColor={Colors.text + "55"}
          maxLength={30}
        />

        {/* First Name Validation Error */}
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

        {/* Last Name Validation Error */}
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

        {/* Email Validation Error */}
        {errors.email ? <Text style={Validation.errorText}>{errors.email}</Text> : null}

        <CustomText label>Temporary Password</CustomText>
        <TextInput
          style={Input.input}
          value={password}
          onChangeText={setPassword}
          placeholder="Min. 8 characters"
          placeholderTextColor={Colors.text + "55"}
        />

        {/* Password Validation Error */}
        {errors.password ? <Text style={Validation.errorText}>{errors.password}</Text> : null}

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

        <SubmitButton label="Create Account" onPress={handleCreate} loading={isSaving} />
      </ScrollView>
    </CustomScreen>
  );
};

export default AdminUserCreate;

// ================================================================= //

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingTop: 70,
    alignItems: "center",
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