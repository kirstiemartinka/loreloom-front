// Imports:
import { View, Text, StyleSheet, FlatList, Pressable, RefreshControl } from "react-native";
import { useState, useEffect } from "react";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
// Import Components:
import CustomScreen from "../../../components/CustomScreen";
import CustomText from "../../../components/CustomText";
import BackButton from "../../../components/BackButton";
import LoadingState from "../../../components/LoadingState";
import ErrorRetry from "../../../components/ErrorRetry";
import EmptyState from "../../../components/EmptyState";
// Import Theme:
import { Colors, Fonts, ListStyles, CardStyles } from "../../../Theme";
// Import API:
import { getUsers } from "../../../api/users";

// ================================================================= //

// Admin World User Picker Component:
const AdminWorldUserPicker = () => {
  const router = useRouter();

  // State - Users / Loading / Error:
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  // useEffect - Fetch Users on Mount:
  useEffect(() => {
    fetchUsers();
  }, []);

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

  // Handle User Press - Navigate to World List:
  const handleUserPress = (user) => {
    router.push({
      pathname: "/admin/worlds/[userId]",
      params: {
        userId: user.id,
        userName: `${user.firstName} ${user.lastName}`,
      },
    });
  };

  // Render User Item:
  const renderUserItem = ({ item }) => (
    <Pressable
      style={({ pressed }) => [styles.userCard, pressed && CardStyles.cardPressed]}
      onPress={() => handleUserPress(item)}
    >
      <View style={styles.userCardContent}>
        <Ionicons name="person-circle-outline" size={36} color={Colors.primary} />
        <View style={styles.userInfo}>
          <Text style={styles.userName}>
            {item.firstName} {item.lastName}
          </Text>
          <Text style={styles.userEmail}>{item.email}</Text>
        </View>
        <Ionicons name="earth-outline" size={20} color={Colors.primary} />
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
        <CustomText title>World Management</CustomText>
        <CustomText subtitle style={{ marginBottom: 20 }}>Select a user to view their worlds</CustomText>

        {error ? (
          <ErrorRetry message={error} onRetry={fetchUsers} />
        ) : isLoading ? (
          <LoadingState message="Loading users..." />
        ) : (
          <FlatList
            style={ListStyles.flatList}
            data={users}
            renderItem={renderUserItem}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={ListStyles.listContainer}
            ListEmptyComponent={<EmptyState message="No users found." />}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={fetchUsers}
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

export default AdminWorldUserPicker;

// ================================================================= //

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 60,
    alignItems: "center",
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
    gap: 12,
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
    opacity: 0.65,
  },
});

// ================================================================= //
