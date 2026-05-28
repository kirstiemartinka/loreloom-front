import api from "./axios-config";

// ==================== AUTH API ==================== //

export async function login (email, password) {
  
  try {

    // Make the API request to "login" endpoint:
    const response = await api.post("/auth/login", { email, password });
    
    // Extract token from Authorization header (matching the response):
    const authHeader = response.headers.authorization || response.headers.Authorization;
    
    // *Debugging* - NO AUTHHEADER PRESENT - throw an error:
    if (!authHeader) {
      throw new Error("No authorization token received");
    }
    
    // Extract the token from the Authorization header and replace "Bearer " with empty string:
    const token = authHeader.replace("Bearer ", "");
    // Extract the user data from response body:
    const user = response.data;
    // Return the "token" and "user":
    return { user, token };

  } catch (error) {
    // *Debugging* - Log the response error:
    console.error("Login error:", error);
    
    // Handle specific error cases:
    if (error.response?.status === 401) {
      throw new Error("Invalid email or password."); // Overrides 401 error.userMessage in axios-config.js
    }

    // Handle other error cases:
    throw new Error(error.userMessage || "Login failed. Please try again.");
  };
};

// ================================================================= //

// NOT CURRENTLY IN USE - 
// Note: This endpoint currently requires isAdmin on the backend - 
// Admin must approve user registration request and create the user profile.
export async function register (firstName, lastName, email, password) {
  try {
    // POST to /users
    const response = await api.post("/users", {
      id: 0, // 0 = new user (required by user.model.js)
      firstName,
      lastName,
      email,
      password,
      roleId: 2, // 2 = standard user
      active: true,
    });
    return response.data;
  } catch (error) {
    // *Debugging* - Log the response error:
    console.error("Register error:", error);

    // Handle specific error cases:
    if (error.response?.status === 400) {
      // Server-side validation errors from user.model.js:
      const serverErrors = error.response.data?.errors;
      if (serverErrors) { 
        throw { validationErrors: serverErrors };
      }
    }

    // Handle other error cases:
    throw new Error(error.userMessage || "Registration failed. Please try again.");
  }
}

// ================================================================= //