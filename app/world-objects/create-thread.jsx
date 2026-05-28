// Imports:
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  Pressable,
} from "react-native";
import { useState, useEffect } from "react";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
// Import API:
import { getTemplates } from "../../api/templates";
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
import { Colors, ListStyles, CardStyles } from "../../Theme";

// ================================================================= //

// CREATE THREAD - Choose Template Screen:
const CreateThread = () => {
  const { user } = useAuth();
  const router = useRouter();
  const { worldId, worldName, ownerId, fromAdmin } = useLocalSearchParams();
  const effectiveUserId = ownerId ?? user?.id;

  const [templates, setTemplates] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // useEffect - Fetch Templates for User's World:
  useEffect(() => {
    if (effectiveUserId && worldId) {
      fetchTemplates();
    }
  }, [effectiveUserId, worldId]);

  // Fetch Templates for Current World:
  const fetchTemplates = async () => {
    try {
      setError("");
      const data = await getTemplates(effectiveUserId, worldId);
      setTemplates(data);
    } catch (err) {
      console.error("Failed to fetch templates:", err);
      setError(err.message || "Failed to load templates.");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Select Template - Navigate to Object Detail in Create Mode:
  const handleSelectTemplate = (template) => {
    router.push({
      pathname: "/world-objects/new",
      params: {
        objectId: "new",
        templateId: template.id,
        templateName: template.name,
        worldId,
        worldName,
        ownerId: effectiveUserId,
        fromAdmin,
      },
    });
  };

  // Render Template Item:
  const renderTemplateItem = ({ item }) => (
    <Pressable
      style={({ pressed }) => [
        styles.templateCard,
        pressed && CardStyles.cardPressed,
      ]}
      onPress={() => handleSelectTemplate(item)}
    >
      <View style={styles.templateInfo}>
        <Text style={styles.templateName}>{item.name}</Text>
        {item.summary ? (
          <Text style={styles.templateSummary} numberOfLines={2}>{item.summary}</Text>
        ) : null}
      </View>
      <Ionicons name="chevron-forward" size={22} color={Colors.text} style={{ opacity: 0.6 }} />
    </Pressable>
  );

  // Render Empty State:
  const renderEmptyState = () => {
    if (isLoading) return null;
    return <EmptyState message="No templates yet. Create one first!" />;
  };

  // Return Custom Screen:
  return (
    <CustomScreen>
      <BackButton />

      <View style={styles.container}>
        <CustomText title>{worldName}</CustomText>
        <Text style={styles.screenLabel}>New Thread — Choose a Template</Text>

        {/* Create New Template shortcut */}
        <Pressable
          style={({ pressed }) => [
            styles.createTemplateButton,
            pressed && styles.createTemplateButtonPressed,
          ]}
          onPress={() =>
            router.push({
              pathname: "/world-objects/create-template",
              params: { worldId, worldName, ownerId: effectiveUserId, fromAdmin },
            })
          }
        >
          <Ionicons name="add-circle-outline" size={20} color={Colors.accentTwo} />
          <Text style={styles.createTemplateButtonText}>Create New Template</Text>
        </Pressable>

        {error ? (
          <ErrorRetry message={error} onRetry={fetchTemplates} />
        ) : null}

        {isLoading ? (
          <LoadingState message="Loading templates..." />
        ) : (
          <FlatList
            data={templates}
            renderItem={renderTemplateItem}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={ListStyles.listContainer}
            ListEmptyComponent={renderEmptyState}
          />
        )}
      </View>
    </CustomScreen>
  );
};

export default CreateThread;

// ================================================================= //

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 90,
    alignItems: "center",
  },
  screenLabel: {
    color: Colors.text,
    fontSize: 16,
    marginTop: 4,
    marginBottom: 16,
    opacity: 0.8,
  },
  createTemplateButton: {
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
  createTemplateButtonPressed: {
    opacity: 0.6,
  },
  createTemplateButtonText: {
    color: Colors.accentTwo,
    fontSize: 15,
    fontWeight: "bold",
  },
  templateCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.accentThree,
    padding: 16,
    marginVertical: 6,
    borderRadius: 10,
    width: "100%",
    borderWidth: 1,
    borderColor: Colors.secondary,
  },
  templateInfo: {
    flex: 1,
    marginRight: 10,
  },
  templateName: {
    color: Colors.text,
    fontSize: 17,
    fontWeight: "bold",
    marginBottom: 3,
  },
  templateSummary: {
    color: Colors.text,
    fontSize: 13,
    opacity: 0.7,
  },
});

// ================================================================= //