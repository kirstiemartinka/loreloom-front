import api from "./axios-config";

// ==================== OBJECT NOTES API ==================== //
//
// Notes are free-form text attached to a template object.
// They live in the object_notes table.
//
// user > world > template > object > notes
// Base path: /users/:userId/worlds/:worldId/templates/:templateId/objects/:objectId/notes
//
// ================================================================= //

export async function getObjectNotes(userId, worldId, templateId, objectId) {
  try {
    const response = await api.get(
      `/users/${userId}/worlds/${worldId}/templates/${templateId}/objects/${objectId}/notes`
    );
    const activeNotes = response.data.filter(note => !note.is_deleted);
    return activeNotes;
  } catch (error) {
    console.error("GET object notes error:", error);
    throw error;
  }
}

// ================================================================= //

export async function createObjectNote(userId, worldId, templateId, objectId, noteData) {
  try {
    // POST - body requires: { note_content }
    const response = await api.post(
      `/users/${userId}/worlds/${worldId}/templates/${templateId}/objects/${objectId}/notes`,
      noteData
    );
    return response.data;
  } catch (error) {
    console.error("CREATE object note error:", error);
    throw error;
  }
}

// ================================================================= //

export async function updateObjectNote(userId, worldId, templateId, objectId, noteId, noteData) {
  try {
    const response = await api.put(
      `/users/${userId}/worlds/${worldId}/templates/${templateId}/objects/${objectId}/notes/${noteId}`,
      noteData
    );
    return response.data;
  } catch (error) {
    console.error("UPDATE object note error:", error);
    throw error;
  }
}

// ================================================================= //

export async function deleteObjectNote(userId, worldId, templateId, objectId, noteId) {
  try {
    const response = await api.delete(
      `/users/${userId}/worlds/${worldId}/templates/${templateId}/objects/${objectId}/notes/${noteId}`
    );
    return response.data;
  } catch (error) {
    console.error("DELETE object note error:", error);
    throw error;
  }
}

// ================================================================= //
