import api from "./axios-config";

// ==================== TEMPLATE OBJECTS API ==================== //
//
// Each object belongs to a template and contains entries for each field.
// Example: the "Character" template can create objects like "Gandalf" or "Frodo"
// 
// user > world > template > object
// Base path: /users/:userId/worlds/:worldId/templates/:templateId/objects

// ================================================================= //

export async function getTemplateObjects(userId, worldId, templateId) {
  try {
    // GET Template Objects - API HTTP Request:
    const response = await api.get(`/users/${userId}/worlds/${worldId}/templates/${templateId}/objects`);
    // Filter out deleted objects - only return active ones
    const activeObjects = response.data.filter(obj => !obj.is_deleted);
    // Return the active template objects:
    return activeObjects;
  } catch (error) {
    console.error("GET template objects error:", error);
    throw error;
  }
}

// ================================================================= //

export async function getArchivedTemplateObjects(userId, worldId, templateId) {
  try {
    // GET all objects (including deleted) then filter to only archived/deleted:
    const response = await api.get(`/users/${userId}/worlds/${worldId}/templates/${templateId}/objects?includeDeleted=true`);
    return response.data.filter(obj => obj.is_deleted);
  } catch (error) {
    console.error("GET archived template objects error:", error);
    throw error;
  }
}

// ================================================================= //

export async function getTemplateObjectById(userId, worldId, templateId, objectId) {
  try {
    // GET a single template object by ID - API HTTP Request:
    const response = await api.get(`/users/${userId}/worlds/${worldId}/templates/${templateId}/objects/${objectId}`);
    return response.data;
  } catch (error) {
    console.error("GET template object by ID error:", error);
    throw error;
  }
}

// ================================================================= //

export async function createTemplateObject(userId, worldId, templateId, objectData) {
  try {
    // POST/CREATE Template Object - API HTTP Request:
    const response = await api.post(`/users/${userId}/worlds/${worldId}/templates/${templateId}/objects`, objectData);
    // Return the created template object data:
    return response.data;
  } catch (error) {
    console.error("CREATE template object error:", error);
    throw error;
  }
}

// ================================================================= //

export async function updateTemplateObject(userId, worldId, templateId, objectId, objectData) {
  try {
    // PUT/UPDATE Template Object - API HTTP Request:
    const response = await api.put(`/users/${userId}/worlds/${worldId}/templates/${templateId}/objects/${objectId}`, objectData);
    // Return the updated template object data:
    return response.data;
  } catch (error) {
    console.error("UPDATE template object error:", error);
    throw error;
  }
}

// ================================================================= //

export async function deleteTemplateObject(userId, worldId, templateId, objectId) {
  try {
    // DELETE Template Object - API HTTP Request:
    const response = await api.delete(`/users/${userId}/worlds/${worldId}/templates/${templateId}/objects/${objectId}`);
    // Return the deleted template object data:
    return response.data;
  } catch (error) {
    console.error("DELETE template object error:", error);
    throw error;
  }
}

// ================================================================= //