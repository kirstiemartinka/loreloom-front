// Imports:
import { useState } from "react";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, TextInput, Image } from "react-native";
import { useRouter } from "expo-router";
// Import Auth:
import { useAuth } from "../../contexts/AuthContext";
// Import API:
import { login as apiLogin } from "../../api/auth";
// Import Images:
import Logo from "../../assets/loreloom-logo.png"
// Import Custom Components:
import { Validation, Input, Colors } from "../../Theme";
import CustomScreen from "../../components/CustomScreen";
import CustomText from "../../components/CustomText";
import Spacer from "../../components/Spacer";
import SubmitButton from "../../components/SubmitButton";

// ================================================================= //

// Login Component:
const login = () => {
  const { login: authLogin } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  // LOGIN VALIDATION:
  const validate = (email, password) => {
    let isValid = true;
    setErrors({});

    // EMAIL VALIDATION - matches backend regex in utils.js:
    const emailRegex = /^([a-zA-Z0-9_\.\-])+\@(([a-zA-Z0-9\-])+\.)+([a-zA-Z0-9]{2,4})+$/;
    if (email === "") {
      setErrors(prev => ({...prev, email: "Email is required."}))
      isValid = false;
    } else if (!emailRegex.test(email)) {
      setErrors(prev => ({...prev, email: "Please enter a valid email address."}))
      isValid = false;
    }

    // PASSWORD VALIDATION:
    if(password === ""){
      setErrors(prev => ({...prev, password:"Password is required."}))
      isValid = false;
    }

    return isValid;
  };

  // LOGIN HANDLE (if validated):
  const handleLogin = async () => {
    if(validate(email, password)){
      setIsLoading(true);
      try {
        const { user, token } = await apiLogin(email, password);
        // Store auth data - navigation handled automatically by _layout:
        await authLogin(user, token);
      } catch (error) {
        setErrors(prev => ({...prev, invalidLogin: error.message}));
        setPassword(""); // Clear password on error for security
      } finally {
        setIsLoading(false);
      };
    };
  };

  // Return Custom Screen:
  return (
    <CustomScreen style={{ alignItems: "center" }}>

      <Image source={Logo} style={{ width: 100, height: 100, marginBottom: 20 }} />
      <CustomText title>LoreLoom</CustomText>

      <CustomText subtitle>
        Weave threads to create your stories, and bring your worlds to life.
      </CustomText>
      <Spacer height={40} />

      {/* Login Validation Errors */}
      {errors.invalidLogin && <Text style={Validation.errorText}>{errors.invalidLogin}</Text>}

      <CustomText label>Email</CustomText>
      <TextInput 
        placeholder="Enter your email"
        placeholderTextColor={Colors.text + "55"}
        style={Input.input}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        editable={!isLoading}
      />

      {/* Email Validation Errors */}
      {errors.email && <Text style={Validation.errorText}>{errors.email}</Text>}

      <CustomText label>Password</CustomText>
      <TextInput 
        placeholder="Enter your password" 
        placeholderTextColor={Colors.text + "55"}
        style={Input.input} 
        value={password}
        onChangeText={setPassword}
        autoCapitalize="none"
        secureTextEntry
        editable={!isLoading}
      />

      {/* Password Validation Errors */}
      {errors.password && <Text style={Validation.errorText}>{errors.password}</Text>}

      <SubmitButton
        label="Login"
        onPress={handleLogin}
        loading={isLoading}
        disabled={isLoading}
      />

      <Text style={{ color: '#ffffff', fontSize: 14, opacity: 0.75, marginTop: 4 }}>
        New to LoreLoom?{' '}
        <Text
          style={{ color: '#f2a900', fontWeight: 'bold', opacity: 1 }}
          onPress={() => router.push('/(tabs)/register')}
        >
          Request an Account
        </Text>
      </Text>
      
      <StatusBar style="light" />

    </CustomScreen>
  );
};

export default login;

// ================================================================= //

const styles = StyleSheet.create({});

// ================================================================= //