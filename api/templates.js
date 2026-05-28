import api from "./axios-config";

// ==================== TEMPLATES API ==================== //
// 
// Each template belongs to a world and defines a set of fields that objects of that template can have.
// Example: a "Character" template can be created to be reused for multiple characters, each with their own values for the defined fields.
// 
// user > world > template
// Base path: /users/:userId/worlds/:worldId/templates
// 
// ================================================================= //

export async function getTemplates(userId, worldId) {
  try {
    // GET Templates - API HTTP Request:
    const response = await api.get(`/users/${userId}/worlds/${worldId}/templates`);
    // Filter out deleted templates - only return active ones
    const activeTemplates = response.data.filter(template => !template.isDeleted);
    // Return the active templates:
    return activeTemplates;
  } catch (error) {
    console.error("GET templates error:", error);
    throw error;
  }
}

// ================================================================= //

export async function getArchivedTemplates(userId, worldId) {
  try {
    // GET all templates then filter to only archived/deleted:
    const response = await api.get(`/users/${userId}/worlds/${worldId}/templates`);
    return response.data.filter(template => template.isDeleted);
  } catch (error) {
    console.error("GET archived templates error:", error);
    throw error;
  }
}

// ================================================================= //

export async function getTemplateById(userId, worldId, templateId) {
  try {
    // GET a single template by ID - API HTTP Request:
    const response = await api.get(`/users/${userId}/worlds/${worldId}/templates/${templateId}`);
    return response.data;
  } catch (error) {
    console.error("GET template by ID error:", error);
    throw error;
  }
}

// ================================================================= //

export async function createTemplate(userId, worldId, templateData) {
  try {
    // POST/CREATE Template - API HTTP Request:
    const response = await api.post(`/users/${userId}/worlds/${worldId}/templates`, templateData);
    // Return the created template data:
    return response.data;
  } catch (error) {
    console.error("CREATE template error:", error);
    throw error;
  }
}

// ================================================================= //

export async function updateTemplate(userId, worldId, templateId, templateData) {
  try {
    // PUT/UPDATE Template - API HTTP Request:
    const response = await api.put(`/users/${userId}/worlds/${worldId}/templates/${templateId}`, templateData);
    // Return the updated template data:
    return response.data;
  } catch (error) {
    console.error("UPDATE template error:", error);
    throw error;
  }
}

// ================================================================= //

export async function deleteTemplate(userId, worldId, templateId) {
  try {
    // DELETE Template - API HTTP Request:
    const response = await api.delete(`/users/${userId}/worlds/${worldId}/templates/${templateId}`);
    // Return the deleted template data:
    return response.data;
  } catch (error) {
    console.error("DELETE template error:", error);
    throw error;
  }
}

// ================================================================= //