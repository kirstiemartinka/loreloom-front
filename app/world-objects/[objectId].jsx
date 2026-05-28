// Imports:
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  ScrollView,
  ActivityIndicator,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { useState, useEffect } from "react";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
// Import API:
import { getTemplateFields } from "../../api/template-fields";
import { getTemplateEntries, createTemplateEntry, updateTemplateEntry } from "../../api/template-entries";
import { createTemplateObject, deleteTemplateObject } from "../../api/template-objects";
import { getObjectNotes, createObjectNote, updateObjectNote, deleteObjectNote } from "../../api/object-notes";
import { showConfirm, showAlert } from "../../alerts";
// Import Contexts:
import { useAuth } from "../../contexts/AuthContext";
// Import Components:
import CustomScreen from "../../components/CustomScreen";
import CustomText from "../../components/CustomText";
import BackButton from "../../components/BackButton";
import LoadingState from "../../components/LoadingState";
import ErrorRetry from "../../components/ErrorRetry";
// Import Theme:
import { Colors, Validation } from "../../Theme";

// ================================================================= //

// OBJECT DETAIL / CREATE THREAD Screen:
const ObjectDetail = () => {
  const { user } = useAuth();
  const router = useRouter();
  const { objectId, objectName, templateId, templateName, worldId, worldName, ownerId, fromAdmin } = useLocalSearchParams();

  // The effective userId for API calls — ownerId when admin is viewing another user's world:
  const effectiveUserId = ownerId ?? user?.id;

  const isCreateMode = objectId === "new";

  // State - Thread Name (when creating):
  const [threadName, setThreadName] = useState("");

  // State - Field Entries: [ { field_id, field_name, entry_id?, entry_value } ]
  const [fieldEntries, setFieldEntries] = useState([]);

  // State - Notes:
  const [notes, setNotes] = useState([]);
  const [newNoteText, setNewNoteText] = useState("");
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editingNoteText, setEditingNoteText] = useState("");

  // State - Loading / Saving:
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isAddingNoteLoading, setIsAddingNoteLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [threadNameError, setThreadNameError] = useState("");

  // ─── Data Loading ──────────────────────────────────────────────────

  // useEffect - Load Data on Mount:

  useEffect(() => {
    if (effectiveUserId && templateId && worldId) {
      loadData();
    }
  }, [effectiveUserId, templateId, worldId, objectId]);

  // Load Object Data (Fields, Entries, Notes):
  const loadData = async () => {
    try {
      setError("");
      setIsLoading(true);

      // Always fetch fields for this template:
      const fields = await getTemplateFields(effectiveUserId, worldId, templateId);

      if (isCreateMode) {
        // Create mode - just build blank field entry slots:
        setFieldEntries(
          fields.map(f => ({ field_id: f.id, field_name: f.name, entry_id: null, entry_value: "" }))
        );
      } else {
        // View/edit mode - fetch existing entries and notes in parallel:
        const [entries, fetchedNotes] = await Promise.all([
          getTemplateEntries(effectiveUserId, worldId, templateId, objectId),
          getObjectNotes(effectiveUserId, worldId, templateId, objectId),
        ]);

        // Map entries by field_id for quick lookup:
        const entryMap = {};
        entries.forEach(e => {
          entryMap[e.field_id] = e;
        });

        setFieldEntries(
          fields.map(f => {
            const fieldId = f.id;
            const fieldName = f.name;
            const entry = entryMap[fieldId];
            return {
              field_id: fieldId,
              field_name: fieldName,
              entry_id: entry ? entry.entry_id : null,
              entry_value: entry ? (entry.entry_value ?? "") : "",
            };
          })
        );

        setNotes(fetchedNotes);
      }
    } catch (err) {
      console.error("Load object data error:", err);
      setError(err.message || "Failed to load data.");
    } finally {
      setIsLoading(false);
    }
  };

  // ─── Field Value Editing ───────────────────────────────────────────

  // Update Field Value:

  const updateFieldValue = (field_id, value) => {
    setFieldEntries(prev =>
      prev.map(f => (f.field_id === field_id ? { ...f, entry_value: value } : f))
    );
  };

  // ─── Create Mode Submit ────────────────────────────────────────────

  // Handle Create - Create New Thread with Fields:

  const handleCreate = async () => {
    // Validation matching backend template.object.model.js:
    let valid = true;
    if (!threadName.trim()) {
      setThreadNameError("Thread name is required.");
      valid = false;
    } else if (threadName.trim().length > 100) {
      setThreadNameError("Thread name must be 100 characters or less.");
      valid = false;
    } else {
      setThreadNameError("");
    }
    if (!valid) return;
    try {
      setError("");
      setIsSaving(true);

      // 1. Create the template object (the "thread"):
      const newObject = await createTemplateObject(effectiveUserId, worldId, templateId, {
        object_name: threadName.trim(),
      });

      const newObjectId = newObject.id ?? newObject.object_id;

      // 2. Create entries for each filled field:
      for (const fe of fieldEntries) {
        if (fe.entry_value.trim()) {
          await createTemplateEntry(effectiveUserId, worldId, templateId, newObjectId, {
            field_id: fe.field_id,
            entry_value: fe.entry_value.trim(),
          });
        }
      }

      // Go back to the threads/templates screen:
      router.replace({
        pathname: "/world-objects",
        params: { worldId, worldName, ownerId: effectiveUserId, fromAdmin },
      });
    } catch (err) {
      console.error("Create thread error:", err);
      setError(err.message || "Failed to create thread.");
    } finally {
      setIsSaving(false);
    }
  };

  // ─── Edit Mode Save ───────────────────────────────────────────────

  // Handle Save - Update Existing Entries:

  const handleSave = async () => {
    try {
      setError("");
      setIsSaving(true);

      for (const fe of fieldEntries) {
        if (fe.entry_id) {
          // Update existing entry:
          await updateTemplateEntry(effectiveUserId, worldId, templateId, objectId, fe.entry_id, {
            entry_value: fe.entry_value,
          });
        } else if (fe.entry_value.trim()) {
          // Create new entry for this field (it didn't exist before):
          await createTemplateEntry(effectiveUserId, worldId, templateId, objectId, {
            field_id: fe.field_id,
            entry_value: fe.entry_value.trim(),
          });
        }
      }

      // Reload data to get updated entry IDs:
      await loadData();
      setSuccessMsg("Updated successfully!");
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      console.error("Save entries error:", err);
      setError(err.message || "Failed to save.");
    } finally {
      setIsSaving(false);
    }
  };

  // ─── Add Note ────────────────────────────────────────────────────

  // Handle Add Note - Create New Object Note:

  const handleAddNote = async () => {
    if (!newNoteText.trim()) return;
    try {
      setIsAddingNoteLoading(true);
      const note = await createObjectNote(effectiveUserId, worldId, templateId, objectId, {
        note_content: newNoteText.trim(),
      });
      setNotes(prev => [...prev, note]);
      setNewNoteText("");
      setIsAddingNote(false);
    } catch (err) {
      console.error("Add note error:", err);
      setError(err.message || "Failed to add note.");
    } finally {
      setIsAddingNoteLoading(false);
    }
  };

  // ─── Edit a Note ──────────────────────────────────────────────────

  // Handle Update Note - Edit an Existing Object Note:

  const handleUpdateNote = async (noteId) => {
    if (!editingNoteText.trim()) return;
    try {
      await updateObjectNote(effectiveUserId, worldId, templateId, objectId, noteId, {
        note_content: editingNoteText.trim(),
      });
      setNotes(prev =>
        prev.map(n =>
          (n.note_id ?? n.id) === noteId
            ? { ...n, note_content: editingNoteText.trim(), noteContent: editingNoteText.trim() }
            : n
        )
      );
      setEditingNoteId(null);
      setEditingNoteText("");
    } catch (err) {
      showAlert("Error", err.message || "Failed to update note.");
    }
  };

  // ─── Delete (Archive) a Note ──────────────────────────────────────

  // Handle Delete Note - Soft-Delete an Object Note:

  const handleDeleteNote = async (note) => {
    const noteId = note.note_id ?? note.id;
    const confirmed = await showConfirm(
      "Delete Note",
      "Are you sure you want to delete this note?",
      { okText: "Delete", cancelText: "Cancel" }
    );
    if (!confirmed) return;
    try {
      await deleteObjectNote(effectiveUserId, worldId, templateId, objectId, noteId);
      setNotes(prev => prev.filter(n => (n.note_id ?? n.id) !== noteId));
    } catch (err) {
      showAlert("Error", err.message || "Failed to delete note.");
    }
  };

  // ─── Delete (Archive) This Object ─────────────────────────────────

  // Handle Delete Object - Soft-Delete this Thread:

  const handleDeleteObject = async () => {
    const confirmed = await showConfirm(
      "Archive Thread",
      `Are you sure you want to archive "${objectName}"?`,
      { okText: "Archive", cancelText: "Cancel" }
    );
    if (!confirmed) return;
    try {
      await deleteTemplateObject(effectiveUserId, worldId, templateId, objectId);
      router.back();
    } catch (err) {
      showAlert("Error", err.message || "Failed to archive thread.");
    }
  };

  // ─── Render ─────────────────────────────────────────────────────

  // Loading State:──

  if (isLoading) {
    return (
      <CustomScreen>
        <BackButton />
        <LoadingState message="Loading..." />
      </CustomScreen>
    );
  }

  // Return Custom Screen:
  return (
    <CustomScreen>
      <BackButton />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <CustomText title>{worldName}</CustomText>
          <Text style={styles.templateLabel}>{templateName}</Text>

          {/* Error Retry */}
          {error ? (
            <ErrorRetry message={error} onRetry={loadData} />
          ) : null}

          {/* Thread / Object Name */}
          {isCreateMode ? (
            <>
              <TextInput
                style={[styles.threadNameInput, threadNameError ? { borderColor: Colors.error, borderWidth: 1 } : null]}
                placeholder="Thread Name"
                placeholderTextColor={Colors.text + "80"}
                value={threadName}
                onChangeText={(text) => { setThreadName(text); if (text.trim()) setThreadNameError(""); }}
                maxLength={100}
              />
              {threadNameError ? <Text style={[Validation.errorText, { alignSelf: "flex-start", marginTop: -4 }]}>{threadNameError}</Text> : null}
            </>
          ) : (
            <Text style={styles.objectNameDisplay}>{objectName}</Text>
          )}

          {/* ── Template Fields ── */}
          <View style={styles.fieldsSection}>
            {fieldEntries.map((fe) => (
              <View key={fe.field_id} style={styles.fieldRow}>
                <Text style={styles.fieldLabel}>{fe.field_name}</Text>
                <TextInput
                  style={styles.fieldValueInput}
                  placeholder={`Enter ${fe.field_name}...`}
                  placeholderTextColor={Colors.text + "60"}
                  value={fe.entry_value}
                  onChangeText={(text) => updateFieldValue(fe.field_id, text)}
                  multiline
                  textAlignVertical="top"
                />
              </View>
            ))}
          </View>

          {/* ── Save / Create Button ── */}
          <Pressable
            style={({ pressed }) => [
              styles.saveButton,
              pressed && styles.saveButtonPressed,
              isSaving && styles.saveButtonDisabled,
            ]}
            onPress={isCreateMode ? handleCreate : handleSave}
            disabled={isSaving}
          >
            {isSaving ? (
              <ActivityIndicator color={Colors.accentTwo} />
            ) : (
              <Text style={styles.saveButtonText}>
                {isCreateMode ? "Create Thread" : "Save Changes"}
              </Text>
            )}
          </Pressable>

          {/* ── Success Message ── */}
          {successMsg ? (
            <Text style={styles.successText}>{successMsg}</Text>
          ) : null}

          {/* ── Notes Section (edit mode only) ── */}
          {!isCreateMode && (
            <>
              <View style={styles.notesDivider} />
              <Text style={styles.notesSectionTitle}>Notes</Text>

              {notes.length === 0 && !isAddingNote ? (
                <Text style={styles.emptyNotesText}>No notes yet.</Text>
              ) : (
                notes.map((note) => {
                  const noteId = note.note_id ?? note.id;
                  const isEditing = editingNoteId === noteId;

                  if (isEditing) {
                    return (
                      <View key={noteId} style={styles.newNoteContainer}>
                        <TextInput
                          style={styles.newNoteInput}
                          value={editingNoteText}
                          onChangeText={setEditingNoteText}
                          multiline
                          textAlignVertical="top"
                          autoFocus
                        />
                        <View style={styles.newNoteActions}>
                          <Pressable
                            style={({ pressed }) => [
                              styles.noteActionButton,
                              styles.noteCancelButton,
                              pressed && { opacity: 0.6 },
                            ]}
                            onPress={() => {
                              setEditingNoteId(null);
                              setEditingNoteText("");
                            }}
                          >
                            <Text style={styles.noteActionText}>Cancel</Text>
                          </Pressable>
                          <Pressable
                            style={({ pressed }) => [
                              styles.noteActionButton,
                              styles.noteSaveButton,
                              pressed && { opacity: 0.6 },
                            ]}
                            onPress={() => handleUpdateNote(noteId)}
                          >
                            <Text style={[styles.noteActionText, { color: Colors.accentTwo }]}>
                              Save
                            </Text>
                          </Pressable>
                        </View>
                      </View>
                    );
                  }

                  return (
                    <Pressable
                      key={noteId}
                      style={({ pressed }) => [
                        styles.noteCard,
                        pressed && { opacity: 0.7 },
                      ]}
                      onPress={() => {
                        setEditingNoteId(noteId);
                        setEditingNoteText(note.note_content ?? note.noteContent ?? "");
                      }}
                    >
                      <View style={styles.noteCardContent}>
                        <Text style={styles.noteContent}>
                          {note.note_content ?? note.noteContent}
                        </Text>
                        <Text style={styles.noteDate}>
                          {new Date(note.created_at ?? note.createdAt).toLocaleDateString()}
                        </Text>
                      </View>
                      <Pressable
                        style={({ pressed }) => [
                          styles.noteDeleteButton,
                          pressed && { opacity: 0.5 },
                        ]}
                        onPress={() => handleDeleteNote(note)}
                        hitSlop={8}
                      >
                        <Ionicons name="trash-outline" size={16} color={Colors.error} />
                      </Pressable>
                    </Pressable>
                  );
                })
              )}

              {/* Inline new-note input */}
              {isAddingNote && (
                <View style={styles.newNoteContainer}>
                  <TextInput
                    style={styles.newNoteInput}
                    placeholder="Write a note..."
                    placeholderTextColor={Colors.text + "60"}
                    value={newNoteText}
                    onChangeText={setNewNoteText}
                    multiline
                    textAlignVertical="top"
                    autoFocus
                  />
                  <View style={styles.newNoteActions}>
                    <Pressable
                      style={({ pressed }) => [
                        styles.noteActionButton,
                        styles.noteCancelButton,
                        pressed && { opacity: 0.6 },
                      ]}
                      onPress={() => {
                        setIsAddingNote(false);
                        setNewNoteText("");
                      }}
                    >
                      <Text style={styles.noteActionText}>Cancel</Text>
                    </Pressable>
                    <Pressable
                      style={({ pressed }) => [
                        styles.noteActionButton,
                        styles.noteSaveButton,
                        pressed && { opacity: 0.6 },
                        isAddingNoteLoading && { opacity: 0.5 },
                      ]}
                      onPress={handleAddNote}
                      disabled={isAddingNoteLoading}
                    >
                      {isAddingNoteLoading ? (
                        <ActivityIndicator size="small" color={Colors.accentTwo} />
                      ) : (
                        <Text style={[styles.noteActionText, { color: Colors.accentTwo }]}>
                          Save Note
                        </Text>
                      )}
                    </Pressable>
                  </View>
                </View>
              )}

              {!isAddingNote && (
                <Pressable
                  style={({ pressed }) => [
                    styles.addNoteButton,
                    pressed && { opacity: 0.6 },
                  ]}
                  onPress={() => setIsAddingNote(true)}
                >
                  <Ionicons name="add-circle-outline" size={20} color={Colors.accentTwo} />
                  <Text style={styles.addNoteButtonText}>Add Note</Text>
                </Pressable>
              )}
            </>
          )}

          {/* ── Delete Object (edit mode only) ── */}
          {!isCreateMode && (
            <Pressable
              style={({ pressed }) => [
                styles.deleteObjectButton,
                pressed && { opacity: 0.6 },
              ]}
              onPress={handleDeleteObject}
            >
              <Ionicons name="trash-outline" size={18} color={Colors.error} />
              <Text style={styles.deleteObjectButtonText}>Archive this Thread</Text>
            </Pressable>
          )}

          {/* Bottom padding */}
          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </CustomScreen>
  );
};

export default ObjectDetail;

// ================================================================= //

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 90,
    paddingBottom: 20,
    alignItems: "center",
  },
  templateLabel: {
    color: Colors.text,
    fontSize: 15,
    opacity: 0.7,
    marginTop: 4,
    marginBottom: 16,
  },
  threadNameInput: {
    width: "100%",
    backgroundColor: Colors.accentThree,
    color: Colors.text,
    borderRadius: 8,
    padding: 14,
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.secondary,
    textAlign: "center",
  },
  objectNameDisplay: {
    color: Colors.text,
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  fieldsSection: {
    width: "100%",
    marginBottom: 16,
  },
  fieldRow: {
    marginBottom: 14,
  },
  fieldLabel: {
    color: Colors.primary,
    fontSize: 13,
    fontWeight: "bold",
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  fieldValueInput: {
    backgroundColor: Colors.accentThree,
    color: Colors.text,
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    borderWidth: 1,
    borderColor: Colors.secondary,
    minHeight: 60,
  },
  saveButton: {
    width: "100%",
    backgroundColor: Colors.primary,
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: "center",
    marginBottom: 8,
  },
  saveButtonPressed: { opacity: 0.6 },
  saveButtonDisabled: { opacity: 0.5 },
  saveButtonText: {
    color: Colors.accentTwo,
    fontSize: 16,
    fontWeight: "bold",
  },
  successText: {
    color: Colors.success,
    fontSize: 14,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 8,
    marginBottom: 4,
  },
  notesDivider: {
    width: "100%",
    height: 1,
    backgroundColor: Colors.text + "30",
    marginVertical: 24,
  },
  notesSectionTitle: {
    color: Colors.text,
    fontSize: 17,
    fontWeight: "bold",
    marginBottom: 12,
    alignSelf: "flex-start",
    width: "100%",
  },
  emptyNotesText: {
    color: Colors.text,
    fontSize: 13,
    opacity: 0.5,
    marginBottom: 12,
    width: "100%",
  },
  noteCard: {
    width: "100%",
    backgroundColor: Colors.accentThree,
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.secondary + "60",
    flexDirection: "row",
    alignItems: "flex-start",
  },
  noteCardContent: {
    flex: 1,
  },
  noteDeleteButton: {
    padding: 4,
    marginLeft: 8,
  },
  noteContent: {
    color: Colors.text,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 6,
  },
  noteDate: {
    color: Colors.text,
    fontSize: 11,
    opacity: 0.5,
  },
  newNoteContainer: {
    width: "100%",
    backgroundColor: Colors.accentThree,
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.secondary,
  },
  newNoteInput: {
    color: Colors.text,
    fontSize: 14,
    minHeight: 80,
    marginBottom: 10,
    textAlignVertical: "top",
  },
  newNoteActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
  },
  noteActionButton: {
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  noteCancelButton: {
    backgroundColor: Colors.secondary + "60",
  },
  noteSaveButton: {
    backgroundColor: Colors.primary,
  },
  noteActionText: {
    color: Colors.text,
    fontSize: 13,
    fontWeight: "bold",
  },
  addNoteButton: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.secondary,
    borderRadius: 8,
    paddingVertical: 12,
    marginTop: 4,
  },
  addNoteButtonText: {
    color: Colors.accentTwo,
    fontSize: 15,
    fontWeight: "bold",
  },
  deleteObjectButton: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 8,
    paddingVertical: 12,
    marginTop: 30,
    borderWidth: 1,
    borderColor: Colors.error,
  },
  deleteObjectButtonText: {
    color: Colors.error,
    fontSize: 14,
    fontWeight: "bold",
  },
});

// ================================================================= //