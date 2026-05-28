import api from "./axios-config";

// ==================== TEMPLATE FIELDS API ==================== //
// 
// Each field belongs to a template and defines a specific piece of data that objects of that template can have.
// Example: the "Character" template has fields "Name" and "Age";
// 
// user > world > template > fields
// Base path: /users/:userId/worlds/:worldId/templates/:templateId/fields

// ================================================================= //

export async function getTemplateFields(userId, worldId, templateId) {
  try {
    // GET Template Fields - API HTTP Request:
    const response = await api.get(`/users/${userId}/worlds/${worldId}/templates/${templateId}/fields`);
    // Filter out deleted templates fields - only return active ones
    const activeTemplateFields = response.data.filter(field => !field.isDeleted);
    // Return the active template fields:
    return activeTemplateFields;
  } catch (error) {
    console.error("GET template fields error:", error);
    throw error;
  }
}

// ================================================================= //

export async function getTemplateFieldById(userId, worldId, templateId, fieldId) {
  try {
    // GET a single template field by ID - API HTTP Request:
    const response = await api.get(`/users/${userId}/worlds/${worldId}/templates/${templateId}/fields/${fieldId}`);
    return response.data;
  } catch (error) {
    console.error("GET template field by ID error:", error);
    throw error;
  }
}

// ================================================================= //

export async function createTemplateField(userId, worldId, templateId, templateData) {
  try {
    // POST/CREATE Template Field - API HTTP Request:
    const response = await api.post(`/users/${userId}/worlds/${worldId}/templates/${templateId}/fields`, templateData);
    // Return the created template field data:
    return response.data;
  } catch (error) {
    console.error("CREATE template field error:", error);
    throw error;
  }
}

// ================================================================= //

export async function updateTemplateField(userId, worldId, templateId, fieldId, templateData) {
  try {
    // PUT/UPDATE Template Field - API HTTP Request:
    const response = await api.put(`/users/${userId}/worlds/${worldId}/templates/${templateId}/fields/${fieldId}`, templateData);
    // Return the updated template field data:
    return response.data;
  } catch (error) {
    console.error("UPDATE template field error:", error);
    throw error;
  }
}

// ================================================================= //

export async function deleteTemplateField(userId, worldId, templateId, fieldId) {
  try {
    // DELETE Template Field - API HTTP Request:
    const response = await api.delete(`/users/${userId}/worlds/${worldId}/templates/${templateId}/fields/${fieldId}`);
    // Return the deleted template field data:
    return response.data;
  } catch (error) {
    console.error("DELETE template error:", error);
    throw error;
  }
}

// ================================================================= //