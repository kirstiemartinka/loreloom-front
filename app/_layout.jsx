// Imports:
import { useEffect } from "react";
import { StyleSheet } from "react-native";
import { Slot, useRouter, useSegments } from "expo-router";
// Import Auth:
import { AuthProvider, useAuth } from "../contexts/AuthContext";

// ================================================================= //

// The Root Navigation Component (for the entire application):
function RootLayoutNav() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  const isAdmin = user?.roleId === 1;

  // Render each time isAuthenticated, isLoading, segments, or isAdmin changes:
  useEffect(() => {
    // Wait for auth check to complete - return if still loading:
    if (isLoading) {
      return; 
    }

    // Determine if the current segment is within the tabs group:
    const inTabsGroup = segments[0] === "(tabs)";

    if (!isAuthenticated && !inTabsGroup) {
      // Redirect to login if not authenticated:
      router.replace("/(tabs)/login");
    } else if (isAuthenticated && inTabsGroup) {
      // Redirect admin to admin panel, standard users to worlds:
      router.replace(isAdmin ? "/admin" : "/worlds");
    }
  }, [isAuthenticated, isLoading, segments, isAdmin]);

  // Return the current slot (child route):
  return <Slot />;
}

// ================================================================= //

// The Root Layout Component (for the entire application):
// Returns the RootLayoutNav component wrapped with AuthProvider
const RootLayout = () => {
  return (
    <AuthProvider>
      <RootLayoutNav />
    </AuthProvider>
  );
};

export default RootLayout;

// ================================================================= //

const styles = StyleSheet.create({});

// ================================================================= //