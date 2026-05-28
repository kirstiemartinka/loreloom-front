import api from "./axios-config";

// ==================== USERS API ==================== //
// 
// Each user can have multiple worlds, and each world can contain multiple templates and objects.
// 
// user
// Base path: /users/
//
// ================================================================= //

export async function getUsers(userId) {
  try {
    // GET Users - API HTTP Request:
    const response = await api.get(`/users`);
    return response.data;
  } catch (error) {
    console.error("GET users error:", error);
    throw error;
  }
}

// ================================================================= //

export async function getUserById(userId) {
  try {
    // GET a single user by ID - API HTTP Request:
    const response = await api.get(`/users/${userId}`);
    return response.data;
  } catch (error) {
    console.error("GET user by ID error:", error);
    throw error;
  }
}

// ================================================================= //

export async function createUser(userId, userData) {
  try {
    // POST/CREATE User - API HTTP Request:
    const response = await api.post(`/users`, userData);
    // Return the created user data:
    return response.data;
  } catch (error) {
    console.error("CREATE user error:", error);
    throw error;
  }
}

// ================================================================= //

export async function updateUser(userId, userData) {
  try {
    // PUT/UPDATE User - API HTTP Request:
    const response = await api.put(`/users/${userId}`, userData);
    // Return the updated user data:
    return response.data;
  } catch (error) {
    console.error("UPDATE user error:", error);
    throw error;
  }
}

// ================================================================= //

export async function deleteUser(userId) {
  try {
    // DELETE User - API HTTP Request:
    const response = await api.delete(`/users/${userId}`);
    // Return the deleted user data:
    return response.data;
  } catch (error) {
    console.error("DELETE user error:", error);
    throw error;
  }
}

// ================================================================= //