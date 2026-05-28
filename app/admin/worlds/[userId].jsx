// Imports:
import { View, Text, StyleSheet, FlatList, Pressable, RefreshControl } from "react-native";
import { useState, useCallback } from "react";
import { useRouter, useLocalSearchParams, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
// Import Components:
import CustomScreen from "../../../components/CustomScreen";
import CustomText from "../../../components/CustomText";
import BackButton from "../../../components/BackButton";
import LoadingState from "../../../components/LoadingState";
import ErrorRetry from "../../../components/ErrorRetry";
import EmptyState from "../../../components/EmptyState";
// Import Theme:
import { Colors, Fonts, ListStyles } from "../../../Theme";
// Import API:
import { getWorldsAdmin, updateWorld, deleteWorld } from "../../../api/worlds";
import { showConfirm, showAlert } from "../../../alerts";

// ================================================================= //

// Admin World List Component:
const AdminWorldList = () => {
  const router = useRouter();
  const { userId, userName } = useLocalSearchParams();

  // State - Worlds / Loading / Error:
  const [worlds, setWorlds] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState("active"); // "active" | "archived"

  // useFocusEffect - Fetch/refresh worlds when screen comes into focus (initial load + returning from create):
  // Was using useEffect, but because userId would have stayed the same, another fetch wouldn't have happened, and the newly created world would not appear.
  useFocusEffect(
    useCallback(() => {
      if (userId) fetchWorlds();
    }, [userId])
  );

  // Fetch Worlds:
  const fetchWorlds = async () => {
    try {
      setError("");
      const data = await getWorldsAdmin(userId);
      setWorlds(data);
    } catch (err) {
      console.error("Failed to fetch worlds:", err);
      setError(err.message || "Failed to load worlds");
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  // Handle Restore World:
  const handleRestore = async (world) => {
    const confirmed = await showConfirm(
      "Restore World",
      `Restore "${world.name}" for ${userName}?`,
      { okText: "Restore", cancelText: "Cancel" }
    );
    if (!confirmed) return;
    try {
      await updateWorld(userId, world.id, {
        id: world.id,
        name: world.name,
        summary: world.summary || "",
        isDeleted: false,
        deletedAt: null,
      });
      fetchWorlds();
    } catch (err) {
      showAlert("Error", err.message || "Failed to restore world");
    }
  };

  // Handle Archive World:
  const handleArchive = async (world) => {
    const confirmed = await showConfirm(
      "Archive World",
      `Archive "${world.name}"? It can be restored later.`,
      { okText: "Archive", cancelText: "Cancel" }
    );
    if (!confirmed) return;
    try {
      await deleteWorld(userId, world.id);
      fetchWorlds();
    } catch (err) {
      showAlert("Error", err.message || "Failed to archive world");
    }
  };

  // Handle Permanent Delete World:
  const handleHardDelete = async (world) => {
    const confirmed = await showConfirm(
      "Permanently Delete World",
      `This will permanently remove "${world.name}" and all its data. This cannot be undone.`,
      { okText: "Delete Permanently", cancelText: "Cancel" }
    );
    if (!confirmed) return;
    try {
      await deleteWorld(userId, world.id);
      fetchWorlds();
    } catch (err) {
      showAlert("Error", err.message || "Failed to delete world");
    }
  };

  // Render World Item:
  const renderWorldItem = ({ item }) => (
    <View
      style={[
        styles.worldCard,
        item.isDeleted && styles.worldCardDeleted,
      ]}
    >
      <Pressable
        style={({ pressed }) => [
          styles.worldInfo,
          pressed && !item.isDeleted && { opacity: 0.7 },
        ]}
        onPress={() => {
          if (!item.isDeleted) {
            router.push({
              pathname: "/world-objects",
              params: {
                worldId: item.id,
                worldName: item.name,
                ownerId: userId,
                fromAdmin: "true",
              },
            });
          }
        }}
      >
        <View style={styles.worldHeaderRow}>
          <Text style={styles.worldName}>{item.name}</Text>
          {item.isDeleted && (
            <View style={styles.deletedBadge}>
              <Text style={styles.deletedBadgeText}>Archived</Text>
            </View>
          )}
        </View>
        {item.summary ? (
          <Text style={styles.worldSummary} numberOfLines={2}>
            {item.summary}
          </Text>
        ) : null}
        <Text style={styles.worldDate}>
          Created: {new Date(item.createdAt).toLocaleDateString()}
        </Text>
      </Pressable>

      {/* Action buttons */}
      <View style={styles.actionButtons}>
        {item.isDeleted ? (
          <>
            <Pressable
              style={({ pressed }) => [
                styles.restoreButton,
                pressed && { opacity: 0.6 },
              ]}
              onPress={() => handleRestore(item)}
            >
              <Ionicons name="refresh-circle-outline" size={20} color={Colors.accentTwo} />
              <Text style={styles.restoreButtonText}>Restore</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                styles.hardDeleteButton,
                pressed && { opacity: 0.6 },
              ]}
              onPress={() => handleHardDelete(item)}
            >
              <Ionicons name="close-circle-outline" size={20} color={Colors.error} />
              <Text style={styles.hardDeleteButtonText}>Delete</Text>
            </Pressable>
          </>
        ) : (
          <Pressable
            style={({ pressed }) => [
              styles.archiveButton,
              pressed && { opacity: 0.5 },
            ]}
            onPress={() => handleArchive(item)}
            hitSlop={8}
          >
            <Ionicons name="trash-outline" size={20} color={Colors.error} />
          </Pressable>
        )}
      </View>
    </View>
  );

  // Return Custom Screen:
  return (
    <CustomScreen>
      {/* Back button */}
      <BackButton onPress={() => router.replace("/admin/worlds")} />

      <View style={styles.container}>
        <CustomText title>Worlds</CustomText>
        <CustomText subtitle style={{ marginBottom: 4 }}>
          {userName ? `Viewing worlds for ${userName}` : `User ID: ${userId}`}
        </CustomText>
        {worlds.length > 0 && (
          <Text style={styles.count}>
            {worlds.filter(w => !w.isDeleted).length} active ·{" "}
            {worlds.filter(w => w.isDeleted).length} archived
          </Text>
        )}

        {/* Create World button */}
        <Pressable
          style={({ pressed }) => [styles.createButton, pressed && { opacity: 0.7 }]}
          onPress={() =>
            router.push({
              pathname: "/admin/worlds/create",
              params: { userId, userName },
            })
          }
        >
          <Ionicons name="earth-outline" size={28} color={Colors.accentTwo} />
          <Text style={styles.createButtonText}>Create New Loom / World</Text>
        </Pressable>

        {/* Filter toggle */}
        <View style={styles.filterRow}>
          <Pressable
            style={[styles.filterButton, filter === "active" && styles.filterButtonActive]}
            onPress={() => setFilter("active")}
          >
            <Text style={[styles.filterButtonText, filter === "active" && styles.filterButtonTextActive]}>Active</Text>
          </Pressable>
          <Pressable
            style={[styles.filterButton, filter === "archived" && styles.filterButtonActive]}
            onPress={() => setFilter("archived")}
          >
            <Ionicons name="archive-outline" size={14} color={filter === "archived" ? Colors.accentTwo : Colors.text} style={{ marginRight: 4 }} />
            <Text style={[styles.filterButtonText, filter === "archived" && styles.filterButtonTextActive]}>Archived</Text>
          </Pressable>
        </View>

        {error ? (
          <ErrorRetry message={error} onRetry={fetchWorlds} />
        ) : isLoading ? (
          <LoadingState message="Loading worlds..." />
        ) : (
          <FlatList
            style={ListStyles.flatList}
            data={worlds.filter(w => filter === "archived" ? w.isDeleted : !w.isDeleted)}
            renderItem={renderWorldItem}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={ListStyles.listContainer}
            ListEmptyComponent={<EmptyState message="This user has no worlds." />}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => { setRefreshing(true); fetchWorlds(); }}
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

export default AdminWorldList;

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
    marginBottom: 20,
  },
  worldCard: {
    backgroundColor: Colors.accentThree,
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.secondary,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  worldCardDeleted: {
    opacity: 0.6,
    borderColor: Colors.error,
  },
  worldInfo: {
    flex: 1,
  },
  worldHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
    flexWrap: "wrap",
  },
  worldName: {
    color: Colors.text,
    fontSize: Fonts.medium,
    fontWeight: "bold",
  },
  deletedBadge: {
    backgroundColor: Colors.error,
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  deletedBadgeText: {
    color: Colors.text,
    fontSize: 10,
    fontWeight: "bold",
  },
  worldSummary: {
    color: Colors.text,
    fontSize: Fonts.regular,
    opacity: 0.7,
    marginBottom: 6,
  },
  worldDate: {
    color: Colors.text,
    fontSize: 11,
    opacity: 0.5,
  },
  restoreButton: {
    backgroundColor: Colors.primary,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  restoreButtonText: {
    color: Colors.accentTwo,
    fontWeight: "bold",
    fontSize: Fonts.regular,
  },
  actionButtons: {
    alignItems: "center",
    gap: 8,
  },
  hardDeleteButton: {
    backgroundColor: Colors.error,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  hardDeleteButtonText: {
    color: Colors.text,
    fontWeight: "bold",
    fontSize: Fonts.regular,
  },
  archiveButton: {
    padding: 4,
  },
  createButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    width: "80%",
    backgroundColor: Colors.primary,
    borderRadius: 10,
    paddingVertical: 14,
    marginBottom: 16,
  },
  createButtonText: {
    color: Colors.accentTwo,
    fontWeight: "bold",
    fontSize: 16,
  },
  filterRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.secondary,
  },
  filterButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterButtonText: {
    color: Colors.text,
    fontSize: Fonts.regular,
    fontWeight: "bold",
  },
  filterButtonTextActive: {
    color: Colors.accentTwo,
  },
});

// ================================================================= //
