// View Template Screen (Read-Only):
// Shows the template name, summary, and its fields.
// Fields are displayed but cannot be edited.

// Imports:
import { StyleSheet, View, Text, FlatList } from "react-native";
import { useState, useEffect } from "react";
import { useLocalSearchParams } from "expo-router";
// Import API:
import { getTemplateById } from "../../api/templates";
import { getTemplateFields } from "../../api/template-fields";
// Import Contexts:
import { useAuth } from "../../contexts/AuthContext";
// Import Components:
import CustomScreen from "../../components/CustomScreen";
import CustomText from "../../components/CustomText";
import BackButton from "../../components/BackButton";
import LoadingState from "../../components/LoadingState";
import ErrorRetry from "../../components/ErrorRetry";
import EmptyState from "../../components/EmptyState";
// Import Theme:
import { Colors } from "../../Theme";

// ================================================================= //

// View Template Component:
const ViewTemplate = () => {
  const { user } = useAuth();
  const { templateId, templateName, worldId, worldName, ownerId } = useLocalSearchParams();

  // The effective userId for API calls — ownerId when admin is viewing another user's world:
  const effectiveUserId = ownerId ?? user?.id;

  // State - Template & Fields:
  const [template, setTemplate] = useState(null);
  const [fields, setFields] = useState([]);
  // State - Loading & Error:
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // useEffect - Load Template Data on Mount:
  useEffect(() => {
    if (effectiveUserId && worldId && templateId) {
      loadTemplateData();
    }
  }, [effectiveUserId, worldId, templateId]);

// Load Template Data (Parallel Fetch):
  const loadTemplateData = async () => {
    try {
      setError("");
      setIsLoading(true);
      const [templateData, fieldsData] = await Promise.all([
        getTemplateById(effectiveUserId, worldId, templateId),
        getTemplateFields(effectiveUserId, worldId, templateId),
      ]);
      setTemplate(templateData);
      setFields(fieldsData);
    } catch (err) {
      console.error("Load template data error:", err);
      setError(err.message || "Failed to load template.");
    } finally {
      setIsLoading(false);
    }
  };

  // Render Field:
  const renderField = ({ item }) => (
    <View style={styles.fieldCard}>
      <Text style={styles.fieldName}>{item.name}</Text>
      <Text style={styles.fieldDate}>
        Added: {new Date(item.createdAt).toLocaleDateString()}
      </Text>
    </View>
  );

  // Loading State:
  if (isLoading) {
    return (
      <CustomScreen>
        <BackButton />
        <LoadingState message="Loading template..." />
      </CustomScreen>
    );
  }

  // Return Custom Screen:
  return (
    <CustomScreen>
      <BackButton />

      <View style={styles.container}>
        <CustomText title>{worldName}</CustomText>
        <Text style={styles.subtitle}>Template Details</Text>

        {/* Error Retry */}
        {error ? (
          <ErrorRetry message={error} onRetry={loadTemplateData} />
        ) : null}

        {/* Template Info */}
        <View style={styles.templateInfoCard}>
          <Text style={styles.templateName}>{template?.name ?? templateName}</Text>
          {template?.summary ? (
            <Text style={styles.templateSummary}>{template.summary}</Text>
          ) : (
            <Text style={styles.noSummary}>No summary provided.</Text>
          )}
          <Text style={styles.templateDate}>
            Created: {template?.createdAt ? new Date(template.createdAt).toLocaleDateString() : "—"}
          </Text>
        </View>

        {/* Fields List */}
        <Text style={styles.sectionTitle}>Fields ({fields.length})</Text>

        {fields.length === 0 ? (
          <EmptyState message="This template has no fields yet." />
        ) : (
          <FlatList
            style={{ alignSelf: "stretch" }}
            data={fields}
            renderItem={renderField}
            keyExtractor={(item) => (item.id ?? item.field_id).toString()}
            contentContainerStyle={styles.fieldsList}
            scrollEnabled={false}
          />
        )}
      </View>
    </CustomScreen>
  );
};

export default ViewTemplate;

// ================================================================= //

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 70,
    alignItems: "center",
  },
  subtitle: {
    color: Colors.text,
    fontSize: 14,
    opacity: 0.6,
    marginBottom: 20,
  },
  templateInfoCard: {
    width: "100%",
    backgroundColor: Colors.accentThree,
    borderRadius: 10,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.secondary + "60",
  },
  templateName: {
    color: Colors.text,
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 8,
  },
  templateSummary: {
    color: Colors.text,
    fontSize: 14,
    opacity: 0.8,
    lineHeight: 20,
    marginBottom: 8,
  },
  noSummary: {
    color: Colors.text,
    fontSize: 14,
    opacity: 0.4,
    fontStyle: "italic",
    marginBottom: 8,
  },
  templateDate: {
    color: Colors.text,
    fontSize: 11,
    opacity: 0.5,
  },
  sectionTitle: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: "bold",
    alignSelf: "flex-start",
    marginBottom: 12,
  },
  fieldsList: {
    width: "100%",
    alignSelf: "stretch",
    paddingHorizontal: 4,
  },
  fieldCard: {
    backgroundColor: Colors.secondary + "40",
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 8,
  },
  fieldName: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  fieldDate: {
    color: Colors.text,
    fontSize: 11,
    opacity: 0.5,
  },
});

// ================================================================= //