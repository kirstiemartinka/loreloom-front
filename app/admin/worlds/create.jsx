// Imports:
import { StyleSheet, View, Text, TextInput, ScrollView } from "react-native";
import { useState } from "react";
import { useRouter, useLocalSearchParams } from "expo-router";
// Import API:
import { createWorld } from "../../../api/worlds";
// Import Components:
import CustomScreen from "../../../components/CustomScreen";
import CustomText from "../../../components/CustomText";
import BackButton from "../../../components/BackButton";
import SubmitButton from "../../../components/SubmitButton";
// Import Theme:
import { Colors, Validation } from "../../../Theme";

// ================================================================= //

// Admin Create World Component:
const AdminCreateWorld = () => {
  const router = useRouter();
  const { userId, userName } = useLocalSearchParams();

  const [worldName, setWorldName] = useState("");
  const [worldSummary, setWorldSummary] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");

  // Validation matching backend world.model.js:
  const validate = () => {
    const newErrors = {};

    if (!worldName.trim()) newErrors.worldName = "World name is required.";
    else if (worldName.trim().length > 100) newErrors.worldName = "World name must be 100 characters or less.";

    if (worldSummary.trim().length > 5000) newErrors.worldSummary = "Summary must be 5000 characters or less.";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle Create World Submission:
  const handleCreate = async () => {
    if (!validate()) return;
    try {
      setError("");
      setErrors({});
      setIsLoading(true);
      await createWorld(userId, {
        name: worldName.trim(),
        summary: worldSummary.trim(),
      });
      router.back();
    } catch (err) {
      console.error("Admin create world error:", err);
      setError(err.message || "Failed to create world.");
    } finally {
      setIsLoading(false);
    }
  };

  // Return Custom Screen:
  return (
    <CustomScreen>
      <BackButton />

      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <CustomText title>Create World</CustomText>
        <CustomText subtitle style={{ marginBottom: 20, width: "100%" }}>
          {userName ? `Creating a world for ${userName}` : `User ID: ${userId}`}
        </CustomText>

        {/* Server-level error */}
        {error ? <Text style={Validation.errorText}>{error}</Text> : null}

        <CustomText label style={{ width: "100%" }}>World Name</CustomText>
        <TextInput
          style={styles.input}
          placeholder="World Name"
          placeholderTextColor={Colors.text + "80"}
          value={worldName}
          onChangeText={setWorldName}
          maxLength={100}
        />
        {errors.worldName ? <Text style={[Validation.errorText, { width: "100%", marginTop: -10, marginBottom: 10 }]}>{errors.worldName}</Text> : null}

        <CustomText label style={{ width: "100%" }}>World Summary (Optional)</CustomText>
        <TextInput
          style={[styles.input, styles.inputMultiline]}
          placeholder="Summary (optional)"
          placeholderTextColor={Colors.text + "80"}
          value={worldSummary}
          onChangeText={setWorldSummary}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />
        {errors.worldSummary ? <Text style={[Validation.errorText, { width: "100%", marginTop: -10, marginBottom: 10 }]}>{errors.worldSummary}</Text> : null}

        <SubmitButton
          label="Create World"
          onPress={handleCreate}
          loading={isLoading}
          style={{ width: "100%", borderRadius: 8, paddingVertical: 16, marginTop: 8, marginBottom: 0 }}
        />
      </ScrollView>
    </CustomScreen>
  );
};

export default AdminCreateWorld;

// ================================================================= //

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  input: {
    width: "100%",
    backgroundColor: Colors.accentThree,
    color: Colors.text,
    borderRadius: 8,
    padding: 14,
    fontSize: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.secondary,
  },
  inputMultiline: {
    height: 100,
    paddingTop: 12,
  },
});

// ================================================================= //
