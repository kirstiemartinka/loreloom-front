// Imports:
import { useState } from "react";
import { View, Text, StyleSheet, Modal, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
// Import Auth:
import { useAuth } from "../contexts/AuthContext";
// Import Theme:
import { Colors, Spacing, Fonts } from "../Theme";

// ================================================================= //

// Settings Button Component
// Used to access account settings, about us, contact us, subscription, and logout
const SettingsButton = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const { logout, user } = useAuth();
  const router = useRouter();

  const isAdmin = user?.roleId === 1;

  // Handle Logout:
  const handleLogout = async () => {
    setModalVisible(false);
    await logout();
  };

  // Handle Navigation:
  const handleNavigation = (route) => {
    setModalVisible(false);
    router.push(route);
  };

  // Menu Options:
  const menuOptions = [
    {
      label: "Account Settings",
      icon: "person",
      onPress: () => handleNavigation("/profile"),
    },
    // About Us, Contact Us, and Subscription are hidden for admin accounts:
    ...(!isAdmin
      ? [
          {
            label: "About Us",
            icon: "book",
            onPress: () => handleNavigation("/about"),
          },
          {
            label: "Contact Us",
            icon: "mail",
            onPress: () => handleNavigation("/contact"),
          },
          {
            label: "Subscription",
            icon: "star",
            onPress: () => handleNavigation("/subscription"),
          },
        ]
      : []),
    {
      label: "Logout",
      icon: "log-out",
      onPress: handleLogout,
      danger: true,
    },
  ];

  return (
    <>
      <Pressable
        style={styles.settingsButton}
        onPress={() => setModalVisible(true)}
      >
        <Ionicons name="settings" size={28} color={Colors.text} />
      </Pressable>

      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <Pressable
          style={styles.overlay}
          onPress={() => setModalVisible(false)}
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Settings</Text>
                <Pressable onPress={() => setModalVisible(false)}>
                  <Ionicons name="close" size={28} color={Colors.text} />
                </Pressable>
              </View>

              {menuOptions.map((option, index) => (
                <Pressable
                  key={index}
                  style={styles.menuOption}
                  onPress={option.onPress}
                >
                  <Ionicons
                    name={option.icon}
                    size={24}
                    color={option.danger ? Colors.error : Colors.accentThree}
                  />
                  <Text
                    style={[
                      styles.menuText,
                      option.danger && styles.dangerText,
                    ]}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </Pressable>
      </Modal>
    </>
  );
};

export default SettingsButton;

// ================================================================= //

const styles = StyleSheet.create({
  settingsButton: {
    position: "absolute",
    top: 50,
    right: 20,
    zIndex: 10,
    padding: 10,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: "85%",
    maxWidth: 400,
  },
  modalContent: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.secondary,
    padding: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: Colors.secondary,
  },
  modalTitle: {
    fontSize: Fonts.large,
    fontWeight: "bold",
    color: Colors.text,
  },
  menuOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginVertical: 5,
  },
  menuText: {
    fontSize: Fonts.medium,
    color: Colors.text,
    marginLeft: 15,
    fontWeight: "500",
  },
  dangerText: {
    color: Colors.error,
  },
});

// ================================================================= //