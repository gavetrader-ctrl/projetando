import { describe, expect, it } from 'vitest';
import { filterFolderNotes, filterFolderConnections } from '@/lib/note-folders';
import type { Note } from '@/types/note';

const notes = [
  { id: 'a', folderId: 'work' },
  { id: 'b', folderId: 'work' },
  { id: 'c', folderId: null },
  { id: 'd', folderId: 'study' },
] as Note[];
describe('folder visibility', () => {
  it('shows only notes inside the selected folder', () => {
    expect(filterFolderNotes(notes, 'work').map(n => n.id)).toEqual(['a', 'b']);
  });
  it('shows unassigned notes in Sem pasta', () => {
    expect(filterFolderNotes(notes, 'none').map(n => n.id)).toEqual(['c']);
  });
  it('keeps all notes available in Todas as notas', () => {
    expect(filterFolderNotes(notes, 'all')).toHaveLength(4);
  });
  it('only shows connections whose two endpoints are visible', () => {
    const connections = [{ id: 'inside', sourceNoteId: 'a', targetNoteId: 'b' }, { id: 'outside', sourceNoteId: 'a', targetNoteId: 'd' }];
    expect(filterFolderConnections(connections, filterFolderNotes(notes, 'work')).map(c => c.id)).toEqual(['inside']);
    expect(filterFolderConnections(connections, notes)).toHaveLength(2);
  });
});