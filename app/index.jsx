// Imports:
import { useEffect } from "react";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
// Import Auth:
import { useAuth } from "../contexts/AuthContext";
// Import Theme:
import { Colors } from "../Theme";

// ================================================================= //

// Home Screen Component
const Home = () => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const router = useRouter();

  const isAdmin = user?.roleId === 1;

  // Redirect based on auth state and role:
  useEffect(() => {
    // Wait for auth check to complete - return if still loading:
    if (!isLoading) {
      if (isAuthenticated) {
        // Admins go to the admin panel; standard users go to their worlds:
        router.replace(isAdmin ? "/admin" : "/worlds");
      } else {
        // Redirect to login if not authenticated:
        router.replace("/(tabs)/login");
      }
    }
  }, [isAuthenticated, isLoading, isAdmin]);

  // Show loading while checking auth:
  return (
    <View style={styles.loading}>
      <ActivityIndicator size="large" color={Colors.accentThree} />
    </View>
  );
};

export default Home;

// ================================================================= //

const styles = StyleSheet.create({
  loading: {
    flex: 1, 
    justifyContent: "center", 
    alignItems: "center", 
    backgroundColor: Colors.screenBackground
  }
});

// ================================================================= //