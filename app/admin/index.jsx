// Imports:
import { View, Text, StyleSheet, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
// Import Auth:
import { useAuth } from "../../contexts/AuthContext";
// Import Components:
import CustomScreen from "../../components/CustomScreen";
import CustomText from "../../components/CustomText";
import SettingsButton from "../../components/SettingsButton";
// Import Theme:
import { Colors, Fonts, Spacing } from "../../Theme";

// ================================================================= //

// Admin Home Component:
const AdminHome = () => {
  const { user } = useAuth();
  const router = useRouter();

  // Admin Navigation Buttons:
  const buttons = [
    {
      label: "User Management",
      description: "View and edit all user accounts",
      icon: "people",
      route: "/admin/users",
    },
    {
      label: "World Management",
      description: "Browse and manage all users' worlds",
      icon: "earth",
      route: "/admin/worlds",
    },
    {
      label: "World Testing",
      description: "Use the standard world view to create and test worlds",
      icon: "flask",
      route: "/worlds",
    },
  ];

  // Return Custom Screen:
  return (
    <CustomScreen>
      <SettingsButton />
      <View style={styles.container}>
        <CustomText title>Admin Panel</CustomText>
        <Text style={styles.welcomeText}>
          Welcome, {user?.firstName} {user?.lastName}!
        </Text>

        {buttons.map((btn, index) => (
          <Pressable
            key={index}
            style={({ pressed }) => [
              styles.navButton,
              pressed && { opacity: 0.7 },
            ]}
            onPress={() => router.push(btn.route)}
          >
            <Ionicons name={btn.icon} size={32} color={Colors.accentTwo} />
            <View style={styles.buttonTextContainer}>
              <Text style={styles.buttonLabel}>{btn.label}</Text>
              <Text style={styles.buttonDescription}>{btn.description}</Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color={Colors.accentTwo} />
          </Pressable>
        ))}
      </View>
    </CustomScreen>
  );
};

export default AdminHome;

// ================================================================= //

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  welcomeText: {
    color: Colors.text,
    fontSize: Fonts.medium,
    marginTop: 8,
    marginBottom: 40,
    opacity: 0.8,
  },
  navButton: {
    width: "100%",
    backgroundColor: Colors.accentThree,
    borderRadius: 12,
    paddingVertical: 20,
    paddingHorizontal: 20,
    marginBottom: 16,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.secondary,
    gap: 16,
  },
  buttonTextContainer: {
    flex: 1,
  },
  buttonLabel: {
    color: Colors.text,
    fontSize: Fonts.medium,
    fontWeight: "bold",
    marginBottom: 4,
  },
  buttonDescription: {
    color: Colors.text,
    fontSize: Fonts.regular,
    opacity: 0.65,
  },
});

// ================================================================= //
