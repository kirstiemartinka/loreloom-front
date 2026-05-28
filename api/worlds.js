import api from "./axios-config";

// ==================== WORLDS API ==================== //
// 
// Each world belongs to a user and can contain multiple templates and objects.
// Example: the user can create a world called "Middle-earth" with templates for "Characters" and "Locations".
// 
// user > world
// Base path: /users/:userId/worlds
//
// ================================================================= //

export async function getWorlds(userId) {
  try {
    // GET User Worlds - API HTTP Request:
    const response = await api.get(`/users/${userId}/worlds`);
    // Filter out deleted/archived worlds (only return active ones):
    const activeWorlds = response.data.filter(world => !world.isDeleted);
    // Return the active worlds:
    return activeWorlds;
  } catch (error) {
    console.error("GET worlds error:", error);
    throw error;
  }
}

// ================================================================= //

export async function getWorldsAdmin(userId) {
  try {
    // GET all worlds for a user (admin only) - no isDeleted filter, returns everything:
    const response = await api.get(`/users/${userId}/worlds`);
    return response.data;
  } catch (error) {
    console.error("GET worlds (admin) error:", error);
    throw error;
  }
}

// ================================================================= //

export async function getWorldById(userId, worldId) {
  try {
    // GET a single world by ID - API HTTP Request:
    const response = await api.get(`/users/${userId}/worlds/${worldId}`);
    return response.data;
  } catch (error) {
    console.error("GET world by ID error:", error);
    throw error;
  }
}

// ================================================================= //

export async function createWorld(userId, worldData) {
  try {
    // POST/CREATE World - API HTTP Request:
    const response = await api.post(`/users/${userId}/worlds`, worldData);
    // Return the created world data:
    return response.data;
  } catch (error) {
    console.error("CREATE world error:", error);
    throw error;
  }
}

// ================================================================= //

export async function updateWorld(userId, worldId, worldData) {
  try {
    // PUT/UPDATE World - API HTTP Request:
    const response = await api.put(`/users/${userId}/worlds/${worldId}`, worldData);
    // Return the updated world data:
    return response.data;
  } catch (error) {
    console.error("UPDATE world error:", error);
    throw error;
  }
}

// ================================================================= //

export async function deleteWorld(userId, worldId) {
  try {
    // DELETE World - API HTTP Request:
    const response = await api.delete(`/users/${userId}/worlds/${worldId}`);
    // Return the deleted world data:
    return response.data;
  } catch (error) {
    console.error("DELETE world error:", error);
    throw error;
  }
}

// ================================================================= //