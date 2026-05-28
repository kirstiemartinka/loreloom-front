// Imports:
import { View, Text, StyleSheet, FlatList, Pressable, RefreshControl } from "react-native";
import { useState, useEffect, useCallback } from "react";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
// Import Components:
import CustomScreen from "../../../components/CustomScreen";
import CustomText from "../../../components/CustomText";
import BackButton from "../../../components/BackButton";
import LoadingState from "../../../components/LoadingState";
import ErrorRetry from "../../../components/ErrorRetry";
import EmptyState from "../../../components/EmptyState";
// Import Theme:
import { Colors, Fonts, ListStyles, CardStyles, Validation } from "../../../Theme";
// Import API:
import { getUsers } from "../../../api/users";

// ================================================================= //

// Admin User List Component:
const AdminUserList = () => {
  const router = useRouter();
  const { success } = useLocalSearchParams();

  // State - Users / Loading / Error:
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [filter, setFilter] = useState("active"); // "active" | "inactive"

  // useEffect - Fetch Users on Mount:
  useEffect(() => {
    fetchUsers();
  }, []);

  // Show the success banner when arriving from the create screen:
  useEffect(() => {
    if (success) {
      setSuccessMsg(success);
      // Clear the param so it doesn't reappear on re-render:
      router.setParams({ success: undefined });
    }
  }, [success]);

  // Fetch Users:
  const fetchUsers = async () => {
    try {
      setError("");
      const data = await getUsers();
      setUsers(data);
    } catch (err) {
      console.error("Failed to fetch users:", err);
      setError(err.message || "Failed to load users");
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  // Handle Refresh:
  const handleRefresh = () => {
    setRefreshing(true);
    fetchUsers();
  };

  // Handle User Press - Navigate to Edit Screen:
  const handleUserPress = (user) => {
    router.push({
      pathname: "/admin/users/[userId]",
      params: { userId: user.id },
    });
  };

  // Render User Item:
  const renderUserItem = ({ item }) => (
    <Pressable
      style={({ pressed }) => [styles.userCard, pressed && CardStyles.cardPressed]}
      onPress={() => handleUserPress(item)}
    >
      <View style={styles.userCardContent}>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>
            {item.firstName} {item.lastName}
          </Text>
          <Text style={styles.userEmail}>{item.email}</Text>
          <View style={styles.badgeRow}>
            <View style={[styles.badge, item.roleId === 1 ? styles.adminBadge : styles.userBadge]}>
              <Text style={styles.badgeText}>
                {item.roleId === 1 ? "Admin" : "User"}
              </Text>
            </View>
            {!item.active && (
              <View style={[styles.badge, styles.inactiveBadge]}>
                <Text style={styles.badgeText}>Inactive</Text>
              </View>
            )}
          </View>
        </View>
        <Ionicons name="chevron-forward" size={20} color={Colors.primary} />
      </View>
    </Pressable>
  );

  // Return Custom Screen:
  return (
    <CustomScreen>
      {/* Back button */}
      <BackButton />

      <View style={styles.container}>
        <CustomText title>User Management</CustomText>
        <CustomText subtitle style={{ marginBottom: 12 }}>
          {users.length > 0 ? `${users.length} accounts registered` : ""}
        </CustomText>

        {successMsg ? <Text style={Validation.successText}>{successMsg}</Text> : null}

        {/* Create New User shortcut */}
        <Pressable
          style={({ pressed }) => [
            styles.createUserButton,
            pressed && { opacity: 0.6 },
          ]}
          onPress={() => router.push("/admin/users/create")}
        >
          <Ionicons name="add-circle-outline" size={20} color={Colors.accentTwo} />
          <Text style={styles.createUserButtonText}>Create New User</Text>
        </Pressable>

        {/* Active / Inactive filter tabs */}
        <View style={styles.filterRow}>
          <Pressable
            style={[styles.filterButton, filter === "active" && styles.filterButtonActive]}
            onPress={() => setFilter("active")}
          >
            <Text style={[styles.filterButtonText, filter === "active" && styles.filterButtonTextActive]}>Active</Text>
          </Pressable>
          <Pressable
            style={[styles.filterButton, filter === "inactive" && styles.filterButtonActive]}
            onPress={() => setFilter("inactive")}
          >
            <Text style={[styles.filterButtonText, filter === "inactive" && styles.filterButtonTextActive]}>Inactive</Text>
          </Pressable>
        </View>

        {error ? (
          <ErrorRetry message={error} onRetry={fetchUsers} />
        ) : isLoading ? (
          <LoadingState message="Loading users..." />
        ) : (
          <FlatList
            style={ListStyles.flatList}
            data={users.filter(u => filter === "inactive" ? !u.active : u.active)}
            renderItem={renderUserItem}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={ListStyles.listContainer}
            ListEmptyComponent={<EmptyState message="No users found." />}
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

export default AdminUserList;

// ================================================================= //

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 60,
    alignItems: "center",
  },

  createUserButton: {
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
  createUserButtonText: {
    color: Colors.accentTwo,
    fontSize: 15,
    fontWeight: "bold",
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
  userCard: {
    backgroundColor: Colors.accentThree,
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.secondary,
  },
  userCardContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    color: Colors.text,
    fontSize: Fonts.medium,
    fontWeight: "bold",
    marginBottom: 4,
  },
  userEmail: {
    color: Colors.text,
    fontSize: Fonts.regular,
    opacity: 0.7,
    marginBottom: 8,
  },
  badgeRow: {
    flexDirection: "row",
    gap: 8,
  },
  badge: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  adminBadge: {
    backgroundColor: Colors.primary,
  },
  userBadge: {
    backgroundColor: Colors.secondary,
  },
  inactiveBadge: {
    backgroundColor: Colors.error,
  },
  badgeText: {
    color: Colors.accentTwo,
    fontSize: 10,
    fontWeight: "bold",
  },
});

// ================================================================= //
