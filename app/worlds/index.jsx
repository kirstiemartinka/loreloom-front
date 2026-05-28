// Imports:
import { StyleSheet, Text, View, FlatList, RefreshControl, Pressable } from "react-native";
import { useState, useCallback } from "react";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
// Import Auth:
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
// Import API:
import { getWorlds, deleteWorld } from "../../api/worlds"
import { showConfirm, showAlert } from "../../alerts";

// ================================================================= //

// Worlds Component:
const Worlds = () => {
  const { user } = useAuth();
  const router = useRouter();
  const [worlds, setWorlds] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const isAdmin = user?.roleId === 1;

  // useFocusEffect - Fetch/refresh worlds when screen comes into focus (initial load + returning from create):
  // Was using useEffect, but because userId would have stayed the same, another fetch wouldn't have happened, and the newly created world would not appear.
  useFocusEffect(
    useCallback(() => {
      if (user?.id) fetchWorlds();
    }, [user])
  );

  // Fetch User's Worlds:
  const fetchWorlds = async () => {
    try {
      setError("");
      const data = await getWorlds(user.id);
      setWorlds(data);
    } catch (err) {
      console.error("Failed to fetch worlds:", err);
      setError(err.message || "Failed to load worlds");
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  // Handle Refresh:
  const handleRefresh = () => {
    setRefreshing(true);
    fetchWorlds();
  };

  // Handle Archival / Soft-Delete of World:
  const handleDelete = async (world) => {
    const confirmed = await showConfirm(
      "Archive World",
      `Are you sure you want to archive "${world.name}"? You can ask an admin to restore it later.`,
      { okText: "Archive", cancelText: "Cancel" }
    );

    if (!confirmed) {
      return
    };

    try {
      await deleteWorld(user.id, world.id);
      fetchWorlds();
    } catch (err) {
      showAlert("Error", err.message || "Failed to archive world.");
    }
  };

  // Handle World Press - Route to World Templates and Objects:
  const handleWorldPress = (world) => {
    router.push({
      pathname: "/world-objects",
      params: { 
        worldId: world.id,
        worldName: world.name 
      }
    });
  };

  // Render World Item - Renders a single world card in the list within the accordion:
  const renderWorldItem = ({ item }) => (
    <View style={styles.worldCard}>
      <Pressable 
        style={({ pressed }) => [
          styles.worldCardContent,
          pressed && { opacity: 0.7 }
        ]}
        onPress={() => handleWorldPress(item)}
      >
        <Text style={styles.worldName}>{item.name}</Text>
        {item.summary ? (
          <Text style={styles.worldSummary} numberOfLines={2}>
            {item.summary}
          </Text>
        ) : null}
        <Text style={styles.worldDate}>
          Created: {new Date(item.createdAt).toLocaleDateString()}
        </Text>
      </Pressable>
      <Pressable
        style={({ pressed }) => [
          styles.deleteButton,
          pressed && { opacity: 0.5 },
        ]}
        onPress={() => handleDelete(item)}
        hitSlop={8}
      >
        <Ionicons name="trash-outline" size={18} color={Colors.error} />
      </Pressable>
    </View>
  );

  // Rempty Empty State - No Worlds Available:
  const renderEmptyState = () => {
    if (isLoading) {
      return null;
    }
    return <EmptyState message="No worlds yet. Create your first world!" />;
  };

  // Return Custom Screen:
  return (
    <CustomScreen>
      <SettingsButton />
      {isAdmin && (
        <BackButton onPress={() => router.replace("/admin")} />
      )}
      <View style={styles.container}>
        <CustomText title>Looms</CustomText>
        <Text style={styles.welcomeText}>
          Welcome, {user?.firstName} {user?.lastName || "User"}!
        </Text>

        <Pressable
          style={({ pressed }) => [
            styles.createWorldButton,
            pressed && styles.createWorldButtonPressed
          ]}
          onPress={() => router.push("/worlds/create")}
        >
          <Ionicons name="earth-outline" size={28} color={Colors.accentTwo} />
          <Text style={styles.createWorldButtonText}>Create New Loom / World</Text>
        </Pressable>

        {/* Error Retry to Fetch Worlds */}
        {error ? (
          <ErrorRetry message={error} onRetry={fetchWorlds} />
        ) : null}

        {/* Loading State - If Loading, show loading indicator and message, otherwise, show list of worlds */}
        {isLoading ? (
          <LoadingState message="Loading worlds..." />
        ) : (
          <FlatList
            style={ListStyles.flatList}
            data={worlds}
            renderItem={renderWorldItem}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={ListStyles.listContainer}
            ListEmptyComponent={renderEmptyState}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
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

export default Worlds;

// ================================================================= //

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 90,
    alignItems: "center",
  },
  welcomeText: {
    color: Colors.text,
    fontSize: 16,
    marginTop: 10,
    marginBottom: 20,
  },
  worldCard: {
    backgroundColor: Colors.accentThree,
    padding: 15,
    marginVertical: 8,
    borderRadius: 10,
    width: "100%",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    flexDirection: "row",
    alignItems: "flex-start",
  },
  worldCardContent: {
    flex: 1,
  },
  deleteButton: {
    padding: 4,
    marginLeft: 10,
  },
  worldDate: {
    color: Colors.text,
    fontSize: 12,
    opacity: 0.6,
  },
  worldName: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: "bold",
  },
  worldSummary: {
    color: Colors.text,
    fontSize: 14,
    opacity: 0.8,
    marginBottom: 8,
    lineHeight: 20,
  },
  createWorldButton: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: Colors.primary,
    borderRadius: 10,
    paddingVertical: 14,
    marginBottom: 16,
  },
  createWorldButtonPressed: {
    opacity: 0.6,
  },
  createWorldButtonText: {
    color: Colors.accentTwo,
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
  },
});

// ================================================================= //