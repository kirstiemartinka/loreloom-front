// Imports:
import { StyleSheet, View, Text, TextInput, ScrollView,
} from "react-native";
import { useState } from "react";
import { useRouter } from "expo-router";
// Import API:
import { createWorld } from "../../api/worlds";
// Import Contexts:
import { useAuth } from "../../contexts/AuthContext";
// Import Components:
import CustomScreen from "../../components/CustomScreen";
import CustomText from "../../components/CustomText";
import BackButton from "../../components/BackButton";
import SubmitButton from "../../components/SubmitButton";
// Import Theme:
import { Colors, Validation } from "../../Theme";

// ================================================================= //

// Create World Component:
const CreateWorld = () => {
  const { user } = useAuth();
  const router = useRouter();

  const [worldName, setWorldName] = useState("");
  const [worldSummary, setWorldSummary] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Validation matching backend world.model.js:
  const validate = () => {
    if (!worldName.trim()) {
      setError("World name is required.");
      return false;
    }
    if (worldName.trim().length > 100) {
      setError("World name must be 100 characters or less.");
      return false;
    }
    if (worldSummary.trim().length > 5000) {
      setError("Summary must be 5000 characters or less.");
      return false;
    }
    return true;
  };

  // Handle Create World Submission:
  const handleCreate = async () => {
    if (!validate()) return;
    try {
      setError("");
      setIsLoading(true);
      await createWorld(user.id, {
        name: worldName.trim(),
        summary: worldSummary.trim(),
      });
      router.back();
    } catch (err) {
      console.error("Create world error:", err);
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
        <CustomText title>New Loom / World</CustomText>

        <View style={{ height: 20 }} />

        {/* User Validation Error */}
        {error ? <Text style={Validation.errorText}>{error}</Text> : null}

        <CustomText label style={{ width: '100%' }}>World Name</CustomText>
        <TextInput
          style={styles.input}
          placeholder="World Name"
          placeholderTextColor={Colors.text + "80"}
          value={worldName}
          onChangeText={setWorldName}
          maxLength={100}
        />

        <CustomText label style={{ width: '100%' }}>World Summary (Optional)</CustomText>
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

        <SubmitButton
          label="Create World"
          onPress={handleCreate}
          loading={isLoading}
          style={{ width: '100%', borderRadius: 8, paddingVertical: 16, marginTop: 8, marginBottom: 0 }}
        />
      </ScrollView>
    </CustomScreen>
  );
};

export default CreateWorld;

// ================================================================= //

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 90,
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