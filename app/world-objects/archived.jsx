// Archived Templates & Objects Screen:
// Shows soft-deleted templates and their archived objects for a world.
// Admin can restore templates from this screen. Objects are shown read-only.

// Imports:
import { StyleSheet, View, Text, FlatList, Pressable, ActivityIndicator, RefreshControl } from "react-native";
import { useState, useEffect } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
// Import API:
import { getArchivedTemplates, updateTemplate } from "../../api/templates";
import { getArchivedTemplateObjects } from "../../api/template-objects";
// Import Components:
import CustomScreen from "../../components/CustomScreen";
import CustomText from "../../components/CustomText";
import BackButton from "../../components/BackButton";
import LoadingState from "../../components/LoadingState";
import ErrorRetry from "../../components/ErrorRetry";
import EmptyState from "../../components/EmptyState";
// Import Theme:
import { Colors, Fonts, ListStyles } from "../../Theme";
import { showConfirm, showAlert } from "../../alerts";

// ================================================================= //

// Archived Items Component:
const ArchivedItems = () => {
  const { worldId, worldName, ownerId, fromAdmin } = useLocalSearchParams();
  const router = useRouter();
  // The effective userId for API calls:
  const effectiveUserId = ownerId;

  // State - Templates & Objects:
  const [templates, setTemplates] = useState([]);
  const [expandedTemplates, setExpandedTemplates] = useState({});
  const [templateObjects, setTemplateObjects] = useState({});
  // State - Loading & Error:
  const [isLoading, setIsLoading] = useState(true);
  const [loadingObjects, setLoadingObjects] = useState({});
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // useEffect - Fetch Archived Templates on Mount:
  useEffect(() => {
    if (effectiveUserId && worldId) fetchArchivedTemplates();
  }, [effectiveUserId, worldId]);

  // Fetch Archived Templates:
  const fetchArchivedTemplates = async () => {
    try {
      setError("");
      const data = await getArchivedTemplates(effectiveUserId, worldId);
      setTemplates(data);
    } catch (err) {
      console.error("Failed to fetch archived templates:", err);
      setError(err.message || "Failed to load archived templates");
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  // Fetch Archived Objects for a Template:
  const fetchArchivedObjects = async (templateId) => {
    if (templateObjects[templateId]) return;
    setLoadingObjects(prev => ({ ...prev, [templateId]: true }));
    try {
      const objects = await getArchivedTemplateObjects(effectiveUserId, worldId, templateId);
      setTemplateObjects(prev => ({ ...prev, [templateId]: objects }));
    } catch (err) {
      console.error("Failed to fetch archived objects:", err);
    } finally {
      setLoadingObjects(prev => ({ ...prev, [templateId]: false }));
    }
  };

  // Toggle Template Expansion:
  const toggleTemplate = async (templateId) => {
    const isExpanded = expandedTemplates[templateId];
    if (!isExpanded) await fetchArchivedObjects(templateId);
    setExpandedTemplates(prev => ({ ...prev, [templateId]: !isExpanded }));
  };

  // Restore a Template (uses Existing PUT Endpoint — Admin-Only):
  const handleRestoreTemplate = async (template) => {
    const confirmed = await showConfirm(
      "Restore Template",
      `Restore "${template.name}" and all its contents?`,
      { okText: "Restore", cancelText: "Cancel" }
    );
    if (!confirmed) return;
    try {
      await updateTemplate(effectiveUserId, worldId, template.id, {
        id: template.id,
        name: template.name,
        summary: template.summary,
        isDeleted: false,
        deletedAt: null,
      });
      // Remove from local archived list:
      setTemplates(prev => prev.filter(t => t.id !== template.id));
      showAlert("Restored", `"${template.name}" has been restored.`);
    } catch (err) {
      showAlert("Error", err.message || "Failed to restore template.");
    }
  };

  // Render Archived Object Row (Read-Only — No Restore for Objects):
  const renderObjectItem = (object, templateId) => (
    <View key={object.object_id} style={styles.objectItem}>
      <View style={styles.objectInfo}>
        <Text style={styles.objectName}>{object.object_name}</Text>
        {object.deleted_at && (
          <Text style={styles.dateText}>
            Archived: {new Date(object.deleted_at).toLocaleDateString()}
          </Text>
        )}
      </View>
    </View>
  );

  // Render Template Card:
  const renderTemplateItem = ({ item }) => {
    const isExpanded = expandedTemplates[item.id];
    const objects = templateObjects[item.id] || [];
    const isLoadingObjs = loadingObjects[item.id];

    return (
      <View style={styles.templateCard}>
        <View style={styles.templateHeaderRow}>
          <Pressable
            style={({ pressed }) => [styles.templateHeader, pressed && { opacity: 0.7 }]}
            onPress={() => toggleTemplate(item.id)}
          >
            <View style={styles.templateInfo}>
              <Text style={styles.templateName}>{item.name}</Text>
              {item.summary ? (
                <Text style={styles.templateSummary} numberOfLines={isExpanded ? undefined : 1}>
                  {item.summary}
                </Text>
              ) : null}
              {item.deletedAt && (
                <Text style={styles.dateText}>
                  Archived: {new Date(item.deletedAt).toLocaleDateString()}
                </Text>
              )}
            </View>
            <Ionicons
              name={isExpanded ? "chevron-up" : "chevron-down"}
              size={24}
              color={Colors.text}
            />
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.restoreButton, pressed && { opacity: 0.6 }]}
            onPress={() => handleRestoreTemplate(item)}
          >
            <Ionicons name="refresh-circle-outline" size={18} color={Colors.accentTwo} />
            <Text style={styles.restoreButtonText}>Restore</Text>
          </Pressable>
        </View>

        {isExpanded && (
          <View style={styles.objectsContainer}>
            {isLoadingObjs ? (
              <View style={styles.loadingObjects}>
                <ActivityIndicator size="small" color={Colors.primary} />
                <Text style={styles.loadingText}>Loading archived objects...</Text>
              </View>
            ) : objects.length > 0 ? (
              objects.map(obj => renderObjectItem(obj, item.id))
            ) : (
              <Text style={styles.emptyObjects}>No archived objects in this template.</Text>
            )}
          </View>
        )}
      </View>
    );
  };

  // Return Custom Screen:
  return (
    <CustomScreen>
      <BackButton />
      <View style={styles.container}>
        <CustomText title>Archived Items</CustomText>
        <CustomText subtitle style={{ marginBottom: 4 }}>
          {worldName}
        </CustomText>
        {templates.length > 0 && (
          <Text style={styles.count}>
            {templates.length} archived template{templates.length !== 1 ? "s" : ""}
          </Text>
        )}

        {error ? (
          <ErrorRetry message={error} onRetry={fetchArchivedTemplates} />
        ) : isLoading ? (
          <LoadingState message="Loading archived items..." />
        ) : (
          <FlatList
            style={ListStyles.flatList}
            data={templates}
            renderItem={renderTemplateItem}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={ListStyles.listContainer}
            ListEmptyComponent={<EmptyState message="No archived templates or objects." />}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => { setRefreshing(true); fetchArchivedTemplates(); }}
                colors={[Colors.primary]}
                tintColor={Colors.primary}
              />
            }
          />
        )}
      </View>
    </CustomScreen>
  );
};

export default ArchivedItems;

// ================================================================= //

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 60,
    alignItems: "center",
  },
  count: {
    color: Colors.text,
    fontSize: Fonts.regular,
    opacity: 0.5,
    marginBottom: 16,
  },
  templateCard: {
    backgroundColor: Colors.accentThree,
    marginVertical: 8,
    borderRadius: 10,
    width: "100%",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.error,
    opacity: 0.85,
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
  templateInfo: {
    flex: 1,
    marginRight: 10,
  },
  templateName: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 4,
  },
  templateSummary: {
    color: Colors.text,
    fontSize: 14,
    opacity: 0.8,
    lineHeight: 20,
  },
  dateText: {
    color: Colors.text,
    fontSize: 11,
    opacity: 0.5,
    marginTop: 4,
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
    paddingVertical: 10,
    paddingHorizontal: 12,
    justifyContent: "space-between",
  },
  objectInfo: {
    flex: 1,
    marginRight: 10,
  },
  objectName: {
    color: Colors.text,
    fontSize: 16,
  },
  loadingObjects: {
    paddingVertical: 20,
    alignItems: "center",
  },
  loadingText: {
    color: Colors.text,
    fontSize: 12,
    marginTop: 8,
    opacity: 0.6,
  },
  emptyObjects: {
    color: Colors.text,
    fontSize: 14,
    opacity: 0.6,
    textAlign: "center",
    paddingVertical: 15,
  },
  restoreButton: {
    backgroundColor: Colors.primary,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginRight: 8,
  },
  restoreButtonText: {
    color: Colors.accentTwo,
    fontWeight: "bold",
    fontSize: Fonts.regular,
  },
});

// ================================================================= //