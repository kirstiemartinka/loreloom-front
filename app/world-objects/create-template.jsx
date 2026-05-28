// Imports:
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
} from "react-native";
import { useState } from "react";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
// Import API:
import { createTemplate } from "../../api/templates";
import { createTemplateField } from "../../api/template-fields";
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

// CREATE TEMPLATE Screen:
const CreateTemplate = () => {
  const { user } = useAuth();
  const router = useRouter();
  const { worldId, worldName, ownerId, fromAdmin } = useLocalSearchParams();

  // Use ownerId when admin is creating a template in another user's world:
  const effectiveUserId = ownerId ?? user?.id;

  const [templateName, setTemplateName] = useState("");
  const [templateSummary, setTemplateSummary] = useState("");
  const [fields, setFields] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Add a Blank Field Slot:
  const addField = () => {
    setFields(prev => [...prev, { key: Date.now().toString(), name: "" }]);
  };

  // Update Field Name at a Given Index:
  const updateField = (key, name) => {
    setFields(prev =>
      prev.map(f => (f.key === key ? { ...f, name } : f))
    );
  };

  // Remove a Field:
  const removeField = (key) => {
    setFields(prev => prev.filter(f => f.key !== key));
  };

  // Validation Matching Backend template.model.js + template.field.model.js:
  const validate = () => {
    if (!templateName.trim()) {
      setError("Template name is required.");
      return false;
    }
    if (templateName.trim().length > 100) {
      setError("Template name must be 100 characters or less.");
      return false;
    }
    if (templateSummary.trim().length > 5000) {
      setError("Summary must be 5000 characters or less.");
      return false;
    }
    for (const field of fields) {
      if (!field.name.trim()) {
        setError("All field names are required. Please fill in or remove any empty fields.");
        return false;
      }
      if (field.name.trim().length > 100) {
        setError(`Field name "${field.name.trim().slice(0, 20)}..." must be 100 characters or less.`);
        return false;
      }
    }
    return true;
  };

  // Handle Create - Submit Template then Create Each Field:
  const handleCreate = async () => {
    if (!validate()) return;
    try {
      setError("");
      setIsLoading(true);

      // Create the template first:
      const newTemplate = await createTemplate(effectiveUserId, worldId, {
        name: templateName.trim(),
        summary: templateSummary.trim(),
      });

      // Create each field:
      for (const field of fields) {
        await createTemplateField(effectiveUserId, worldId, newTemplate.id, {
          templateId: newTemplate.id,
          name: field.name.trim(),
        });
      }

      router.back();
    } catch (err) {
      console.error("Create template error:", err);
      setError(err.message || "Failed to create template.");
    } finally {
      setIsLoading(false);
    }
  };

  // Return Custom Screen:
  return (
    <CustomScreen>
      <BackButton />

      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <CustomText title>{worldName}</CustomText>
        <Text style={styles.screenLabel}>New Template</Text>

        {/* User Validation Error */}
        {error ? <Text style={Validation.errorText}>{error}</Text> : null}

        {/* Template Name Input */}
        <TextInput
          style={styles.templateNameInput}
          placeholder="Template Name"
          placeholderTextColor={Colors.text + "80"}
          value={templateName}
          onChangeText={setTemplateName}
          maxLength={100}
        />

        {/* Template Summary Input */}
        <TextInput
          style={styles.templateSummaryInput}
          placeholder="Summary (optional)"
          placeholderTextColor={Colors.text + "60"}
          value={templateSummary}
          onChangeText={setTemplateSummary}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
        />

        {/* Fields Grid */}
        {fields.length > 0 && (
          <View style={styles.fieldsGrid}>
            {fields.map((field) => (
              <View key={field.key} style={styles.fieldCell}>
                <TextInput
                  style={styles.fieldInput}
                  placeholder="Field Name"
                  placeholderTextColor={Colors.text + "60"}
                  value={field.name}
                  onChangeText={(text) => updateField(field.key, text)}
                  maxLength={100}
                />
                <Pressable
                  style={styles.removeFieldButton}
                  onPress={() => removeField(field.key)}
                >
                  <Ionicons name="close-circle" size={18} color={Colors.error} />
                </Pressable>
              </View>
            ))}
          </View>
        )}

        {/* Add Field Button */}
        <Pressable
          style={({ pressed }) => [
            styles.addFieldButton,
            pressed && styles.addFieldButtonPressed,
          ]}
          onPress={addField}
        >
          <Ionicons name="add-circle-outline" size={20} color={Colors.accentTwo} />
          <Text style={styles.addFieldButtonText}>Add New Field</Text>
        </Pressable>

        {/* Submit Button */}
        <SubmitButton
          label="Create Template"
          onPress={handleCreate}
          loading={isLoading}
          style={{ width: '100%', borderRadius: 8, paddingVertical: 16, marginTop: 0, marginBottom: 0 }}
        />
      </ScrollView>
    </CustomScreen>
  );
};

export default CreateTemplate;

// ================================================================= //

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 90,
    alignItems: "center",
    justifyContent: "center",
  },
  screenLabel: {
    color: Colors.text,
    fontSize: 16,
    marginTop: 4,
    marginBottom: 20,
    opacity: 0.8,
  },
  templateNameInput: {
    width: "100%",
    backgroundColor: Colors.accentThree,
    color: Colors.text,
    borderRadius: 8,
    padding: 14,
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.secondary,
    textAlign: "center",
  },
  templateSummaryInput: {
    width: "100%",
    backgroundColor: Colors.accentThree,
    color: Colors.text,
    borderRadius: 8,
    padding: 14,
    fontSize: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.secondary,
    minHeight: 80,
  },
  fieldsGrid: {
    width: "100%",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 16,
  },
  fieldCell: {
    width: "47%",
    backgroundColor: Colors.accentThree,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.secondary,
    padding: 8,
    position: "relative",
  },
  fieldInput: {
    color: Colors.text,
    fontSize: 14,
    paddingRight: 22,
    paddingBottom: 2,
  },
  removeFieldButton: {
    position: "absolute",
    top: 6,
    right: 6,
  },
  addFieldButton: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.secondary,
    borderRadius: 8,
    paddingVertical: 12,
    marginBottom: 20,
  },
  addFieldButtonPressed: {
    opacity: 0.6,
  },
  addFieldButtonText: {
    color: Colors.accentTwo,
    fontSize: 15,
    fontWeight: "bold",
  },

});

// ================================================================= //