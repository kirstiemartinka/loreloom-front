// Imports:
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
// Import Theme:
import { Colors } from "../../Theme";

// ================================================================= //

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.text,
        tabBarInactiveTintColor: Colors.primary,
        tabBarStyle: {
          backgroundColor: Colors.accentThree,
          borderTopColor: Colors.accentThree,
        },
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="login"
        options={{
          title: "Login",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="log-in" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="about"
        options={{
          title: "About Us",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="book" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="contact"
        options={{
          title: "Contact Us",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="mail" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="register"
        options={{
          // Hide from tab bar — accessed via the login page link only
          tabBarItemStyle: { display: "none" },
          title: "Register",
        }}
      />
    </Tabs>
  );
};

// ================================================================= //