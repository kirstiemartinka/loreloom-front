// Imports:
import { StyleSheet, View, Text, FlatList, Pressable, ActivityIndicator } from "react-native";
import { useState, useEffect } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
// Import API:
import { getTemplates, deleteTemplate } from "../../api/templates"
import { getTemplateObjects, deleteTemplateObject } from "../../api/template-objects";
// Import Contexts:
import { useAuth } from "../../contexts/AuthContext";
// Import Components:
import CustomScreen from "../../components/CustomScreen";
import CustomText from "../../components/CustomText";
import BackButton from "../../components/BackButton";
import SettingsButton from "../../components/SettingsButton";
import LoadingState from "../../components/LoadingState";
import ErrorRetry from "../../components/ErrorRetry";
import EmptyState from "../../components/EmptyState";
// Import Theme:
import { Colors, ListStyles } from "../../Theme";
import { showConfirm, showAlert } from "../../alerts";

// ================================================================= //

// THREADS - World Objects Screen:
const WorldObjects = () => {
  // Params & Context:
  const { worldId, worldName, ownerId, fromAdmin } = useLocalSearchParams();
  const { user } = useAuth();
  const router = useRouter();
  // The effective userId for API calls — ownerId when admin is viewing another user's world:
  const effectiveUserId = ownerId ?? user?.id;
  // State - Templates & Objects:
  const [templates, setTemplates] = useState([]);
  const [expandedTemplates, setExpandedTemplates] = useState({});
  const [templateObjects, setTemplateObjects] = useState({});
  // State - Loading & Error:
  const [isLoading, setIsLoading] = useState(true);
  const [loadingObjects, setLoadingObjects] = useState({});
  const [error, setError] = useState("");

  // useEffect:
  useEffect(() => {
    if (effectiveUserId && worldId) {
      fetchTemplates(); // Fetch templates for the current world when user or worldId changes
    }
  }, [effectiveUserId, worldId]); // Run when user or worldId changes


  // Fetch Templates for Current World:
  const fetchTemplates = async () => {
    try {
      setError("");
      const data = await getTemplates(effectiveUserId, worldId);
      setTemplates(data);
    } catch (err) {
      console.error("Failed to fetch templates:", err);
      setError(err.message || "Failed to load templates");
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch Objects for a Template:
  const fetchObjectsForTemplate = async (templateId) => {
    if (templateObjects[templateId]) {
      return; // Already fetched, just toggle the expansion
    }

    // Set Loading State for Template:
    setLoadingObjects(prev => ({ ...prev, [templateId]: true }));
    try {
      const objects = await getTemplateObjects(effectiveUserId, worldId, templateId);
      setTemplateObjects(prev => ({ ...prev, [templateId]: objects }));
    } catch (err) {
      console.error("Failed to fetch template objects:", err);
    } finally {
      setLoadingObjects(prev => ({ ...prev, [templateId]: false }));
    }
  };

  // Toggle Template Expansion:
  const toggleTemplate = async (templateId) => {
    const isExpanded = expandedTemplates[templateId];
    
    if (!isExpanded) {
      await fetchObjectsForTemplate(templateId); // Expanding - fetch objects if not already loaded
    }
    
    setExpandedTemplates(prev => ({
      ...prev,
      [templateId]: !isExpanded
    }));
  };

  // Delete (archive) a template:
  const handleDeleteTemplate = async (template) => {
    const confirmed = await showConfirm(
      "Archive Template",
      `Are you sure you want to archive "${template.name}"? All objects inside will become inaccessible.`,
      { okText: "Archive", cancelText: "Cancel" }
    );
    if (!confirmed) return;
    try {
      await deleteTemplate(effectiveUserId, worldId, template.id);
      fetchTemplates();
    } catch (err) {
      showAlert("Error", err.message || "Failed to archive template.");
    }
  };

  // Delete (archive) an object:
  const handleDeleteObject = async (object, templateId) => {
    const confirmed = await showConfirm(
      "Archive Thread",
      `Are you sure you want to archive "${object.object_name}"?`,
      { okText: "Archive", cancelText: "Cancel" }
    );
    if (!confirmed) return;
    try {
      await deleteTemplateObject(effectiveUserId, worldId, templateId, object.object_id);
      // Remove from local state immediately:
      setTemplateObjects(prev => ({
        ...prev,
        [templateId]: prev[templateId].filter(o => o.object_id !== object.object_id),
      }));
    } catch (err) {
      showAlert("Error", err.message || "Failed to archive thread.");
    }
  };

  // Render the Object Item:
  const renderObjectItem = (object, templateId, templateName) => (
    <View
      key={object.object_id}
      style={styles.objectItem}
    >
      <Pressable
        style={({ pressed }) => [
          styles.objectItemContent,
          pressed && styles.objectItemPressed
        ]}
        onPress={() =>
          router.push({
            pathname: `/world-objects/${object.object_id}`,
            params: {
              objectId: object.object_id,
              objectName: object.object_name,
              templateId,
              templateName,
              worldId,
              worldName,
              ownerId: effectiveUserId,
              fromAdmin,
            },
          })
        }
      >
        <Text style={styles.objectName}>{object.object_name}</Text>
        <Ionicons name="chevron-forward" size={16} color={Colors.text} style={{ opacity: 0.5 }} />
      </Pressable>
      <Pressable
        style={({ pressed }) => [
          styles.deleteIconButton,
          pressed && { opacity: 0.5 },
        ]}
        onPress={() => handleDeleteObject(object, templateId)}
        hitSlop={8}
      >
        <Ionicons name="trash-outline" size={16} color={Colors.error} />
      </Pressable>
    </View>
  );

  // Render the Template Item:
  const renderTemplateItem = ({ item }) => {
    const isExpanded = expandedTemplates[item.id];
    const objects = templateObjects[item.id] || [];
    const isLoadingObjects = loadingObjects[item.id];

    return (
      <View style={styles.templateCard}>
        <View style={styles.templateHeaderRow}>
          <Pressable
            style={({ pressed }) => [
              styles.templateHeader,
              pressed && styles.templateHeaderPressed
            ]}
            onPress={() => toggleTemplate(item.id)}
          >
            <View style={styles.templateInfo}>
              <Text style={styles.templateName}>{item.name}</Text>
              {item.summary ? (
                <Text style={styles.templateSummary} numberOfLines={isExpanded ? undefined : 1}>
                  {item.summary}
                </Text>
              ) : null}
            </View>
            <Ionicons
              name={isExpanded ? "chevron-up" : "chevron-down"}
              size={24}
              color={Colors.text}
            />
          </Pressable>
          <Pressable
            style={({ pressed }) => [
              styles.viewIconButton,
              pressed && { opacity: 0.5 },
            ]}
            onPress={() =>
              router.push({
                pathname: "/world-objects/view-template",
                params: {
                  templateId: item.id,
                  templateName: item.name,
                  worldId,
                  worldName,
                  ownerId: effectiveUserId,
                },
              })
            }
            hitSlop={8}
          >
            <Ionicons name="eye-outline" size={18} color={Colors.primary} />
          </Pressable>
          <Pressable
            style={({ pressed }) => [
              styles.deleteIconButton,
              pressed && { opacity: 0.5 },
            ]}
            onPress={() => handleDeleteTemplate(item)}
            hitSlop={8}
          >
            <Ionicons name="trash-outline" size={18} color={Colors.error} />
          </Pressable>
        </View>

        {isExpanded && (
          <View style={styles.objectsContainer}>
            {isLoadingObjects ? (
              <View style={styles.loadingObjects}>
                <ActivityIndicator size="small" color={Colors.primary} />
                <Text style={styles.loadingText}>Loading objects...</Text>
              </View>
            ) : objects.length > 0 ? (
              objects.map(obj => renderObjectItem(obj, item.id, item.name))
            ) : (
              <Text style={styles.emptyObjects}>No objects in this template.</Text>
            )}
          </View>
        )}
      </View>
    );
  };

  // Render Empty State:
  const renderEmptyState = () => (
    <EmptyState message="No templates yet. Create your first template!" />
  );

  // Return Custom Screen:
  return (
    <CustomScreen>
      <BackButton onPress={() =>
        fromAdmin === "true"
          ? router.replace({ pathname: `/admin/worlds/${ownerId}`, params: { userId: ownerId } })
          : router.replace("/worlds")
      } />
      <SettingsButton />
      <View style={styles.container}>
        <CustomText title>{worldName}</CustomText>
        <Text style={styles.subtitle}>Threads</Text>

        <View style={styles.createButtonsRow}>
          <Pressable
            style={({ pressed }) => [
              styles.createButton,
              pressed && styles.createButtonPressed
            ]}
            onPress={() =>
              router.push({
                pathname: "/world-objects/create-template",
                params: { worldId, worldName, ownerId: effectiveUserId, fromAdmin },
              })
            }
          >
            <Text style={styles.createButtonText}>Create New Template</Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => [
              styles.createButton,
              pressed && styles.createButtonPressed
            ]}
            onPress={() =>
              router.push({
                pathname: "/world-objects/create-thread",
                params: { worldId, worldName, ownerId: effectiveUserId, fromAdmin },
              })
            }
          >
            <Text style={styles.createButtonText}>Create New Thread from Existing Templates</Text>
          </Pressable>
        </View>

        {/* Archived Items button — visible to admins */}
        {fromAdmin === "true" && (
          <Pressable
            style={({ pressed }) => [
              styles.archivedButton,
              pressed && { opacity: 0.6 },
            ]}
            onPress={() =>
              router.push({
                pathname: "/world-objects/archived",
                params: { worldId, worldName, ownerId: effectiveUserId, fromAdmin },
              })
            }
          >
            <Ionicons name="archive-outline" size={16} color={Colors.accentTwo} />
            <Text style={styles.archivedButtonText}>View Archived Items</Text>
          </Pressable>
        )}

        {error ? (
          <ErrorRetry message={error} onRetry={fetchTemplates} />
        ) : null}

        {isLoading ? (
          <LoadingState message="Loading templates..." />
        ) : (

          <FlatList
            style={ListStyles.flatList}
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

export default WorldObjects;

// ================================================================= //

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 90,
    alignItems: "center",
  },
  subtitle: {
    color: Colors.text,
    fontSize: 16,
    marginTop: 10,
    marginBottom: 20,
    opacity: 0.8,
  },
  flatList: {
    alignSelf: "stretch",
  },
  listContainer: {
    width: "100%",
    alignSelf: "stretch",
    paddingBottom: 20,
  },
  templateCard: {
    backgroundColor: Colors.accentThree,
    marginVertical: 8,
    borderRadius: 10,
    width: "100%",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.secondary,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  templateHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  templateHeader: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 15,
  },
  templateHeaderPressed: {
    opacity: 0.7,
  },
  templateInfo: {
    flex: 1,
    marginRight: 10,
  },
  templateName: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 5,
  },
  templateSummary: {
    color: Colors.text,
    fontSize: 14,
    opacity: 0.8,
    lineHeight: 20,
  },
  objectsContainer: {
    borderTopWidth: 1,
    borderTopColor: Colors.text + "20",
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  objectItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.secondary + "40",
    marginVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: Colors.secondary,
  },
  objectItemContent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  objectItemPressed: {
    opacity: 0.6,
  },
  deleteIconButton: {
    padding: 8,
  },
  viewIconButton: {
    padding: 8,
  },
  objectName: {
    color: Colors.text,
    fontSize: 16,
  },
  loadingObjects: {
    paddingVertical: 20,
    alignItems: "center",
  },
  emptyObjects: {
    color: Colors.text,
    fontSize: 14,
    opacity: 0.6,
    textAlign: "center",
    paddingVertical: 15,
  },
  createButtonsRow: {
    width: "100%",
    alignSelf: "stretch",
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
  },
  createButton: {
    flex: 1,
    backgroundColor: Colors.primary,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  createButtonPressed: {
    opacity: 0.6,
  },
  createButtonText: {
    color: Colors.accentTwo,
    fontSize: 12,
    fontWeight: "bold",
    textAlign: "center",
  },
  archivedButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.accentThree,
    borderWidth: 1,
    borderColor: Colors.secondary,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  archivedButtonText: {
    color: Colors.primary,
    fontSize: 13,
    fontWeight: "bold",
  },
});