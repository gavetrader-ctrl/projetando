import type { Note, NoteConnection } from '@/types/note';

export function filterFolderNotes(notes: Note[], folder: string) {
  return notes.filter(note => folder === 'all' || (folder === 'none' ? !note.folderId : note.folderId === folder));
}

export function filterFolderConnections(connections: NoteConnection[], notes: Note[]) {
  const ids = new Set(notes.map(note => note.id));
  return connections.filter(connection => ids.has(connection.sourceNoteId) && ids.has(connection.targetNoteId));
}