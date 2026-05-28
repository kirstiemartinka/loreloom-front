import api from "./axios-config";

// ==================== TEMPLATE ENTRIES API ==================== //
// 
// Each entry is a single field value that belongs to one specific object.
// Example: the "Character" template has fields "Name" and "Age";
//          the "Gandalf" object has entries: Name = "Gandalf the Grey", Age = "Unknown";
// 
// user > world > template > object > entries
// Base path: /users/:userId/worlds/:worldId/templates/:templateId/objects/:objectId/entries
// 
// ================================================================= //

export async function getTemplateEntries(userId, worldId, templateId, objectId) {
  try {
    // GET all entries for a specific object - API HTTP Request:
    const response = await api.get(
      `/users/${userId}/worlds/${worldId}/templates/${templateId}/objects/${objectId}/entries`
    );
    // Filter out soft-deleted entries - only return active ones:
    const activeEntries = response.data.filter(entry => !entry.is_deleted);
    return activeEntries;
  } catch (error) {
    console.error("GET template entries error:", error);
    throw error;
  }
}

// ================================================================= //

export async function getTemplateEntryById(userId, worldId, templateId, objectId, entryId) {
  try {
    // GET a single entry by ID - API HTTP Request:
    const response = await api.get(
      `/users/${userId}/worlds/${worldId}/templates/${templateId}/objects/${objectId}/entries/${entryId}`
    );
    return response.data;
  } catch (error) {
    console.error("GET template entry by ID error:", error);
    throw error;
  }
}

// ================================================================= //

export async function createTemplateEntry(userId, worldId, templateId, objectId, entryData) {
  try {
    // POST/CREATE a new entry - body requires: { field_id, entry_value }
    // field_id ties this entry to a specific template field (e.g. "Name", "Age")
    const response = await api.post(
      `/users/${userId}/worlds/${worldId}/templates/${templateId}/objects/${objectId}/entries`,
      entryData
    );
    return response.data;
  } catch (error) {
    console.error("CREATE template entry error:", error);
    throw error;
  }
}

// ================================================================= //

export async function updateTemplateEntry(userId, worldId, templateId, objectId, entryId, entryData) {
  try {
    // PUT/UPDATE an existing entry - body requires: { entry_value }
    // field_id and object ownership cannot be changed after creation
    const response = await api.put(
      `/users/${userId}/worlds/${worldId}/templates/${templateId}/objects/${objectId}/entries/${entryId}`,
      entryData
    );
    return response.data;
  } catch (error) {
    console.error("UPDATE template entry error:", error);
    throw error;
  }
}

// ================================================================= //

export async function deleteTemplateEntry(userId, worldId, templateId, objectId, entryId) {
  try {
    // DELETE (soft-delete) an entry - API HTTP Request:
    const response = await api.delete(
      `/users/${userId}/worlds/${worldId}/templates/${templateId}/objects/${objectId}/entries/${entryId}`
    );
    return response.data;
  } catch (error) {
    console.error("DELETE template entry error:", error);
    throw error;
  }
}

// ================================================================= //