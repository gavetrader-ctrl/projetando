import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Note, NoteConnection, NoteFolder } from '@/types/note';
import { toast } from '@/hooks/use-toast';

function mapNoteFromDb(row: any): Note {
  return {
    id: row.id,
    folderId: row.folder_id ?? null,
    title: row.title,
    content: row.content,
    positionX: row.position_x,
    positionY: row.position_y,
    width: row.width,
    height: row.height,
    theme: row.theme,
    emojiTag: row.emoji_tag,
    fontSize: row.font_size,
    fontColor: row.font_color,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    linkedType: row.linked_type || null,
    linkedId: row.linked_id || null,
    links: Array.isArray(row.links) ? row.links : [],
  };
}

function mapConnectionFromDb(row: any): NoteConnection {
  return {
    id: row.id,
    sourceNoteId: row.source_note_id,
    targetNoteId: row.target_note_id,
  };
}

export function useNotes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [folders, setFolders] = useState<NoteFolder[]>([]);
  const [connections, setConnections] = useState<NoteConnection[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) { setNotes([]); setFolders([]); setConnections([]); setLoading(false); return; }
    setLoading(true);
    Promise.all([
      supabase.from('notes').select('*').eq('user_id', user.id).order('created_at', { ascending: true }),
      supabase.from('note_connections').select('*').eq('user_id', user.id),
      supabase.from('note_folders').select('id,name').eq('user_id', user.id).order('created_at'),
    ]).then(([notesRes, connsRes, foldersRes]) => {
      if (!notesRes.error && notesRes.data) setNotes(notesRes.data.map(mapNoteFromDb));
      if (!connsRes.error && connsRes.data) setConnections(connsRes.data.map(mapConnectionFromDb));
      if (!foldersRes.error && foldersRes.data) setFolders(foldersRes.data);
      if (foldersRes.error) toast({ title: 'Não foi possível carregar as pastas', variant: 'destructive' });
      setLoading(false);
    });
  }, [user]);

  const addNote = useCallback(async (note: Partial<Note>) => {
    if (!user) return null;
    const { data, error } = await supabase.from('notes').insert({
      user_id: user.id,
      folder_id: note.folderId ?? null,
      title: note.title || '',
      content: note.content || '',
      position_x: note.positionX ?? 100,
      position_y: note.positionY ?? 100,
      width: note.width ?? 280,
      height: note.height ?? 200,
      theme: note.theme || 'default',
      emoji_tag: note.emojiTag || '',
      font_size: note.fontSize ?? 14,
      font_color: note.fontColor || '',
      links: (note.links ?? []) as any,
    }).select().single();
    if (!error && data) {
      const mapped = mapNoteFromDb(data);
      setNotes(prev => [...prev, mapped]);
      return mapped;
    }
    return null;
  }, [user]);

  const updateNote = useCallback(async (id: string, updates: Partial<Note>) => {
    if (!user) return;
    const dbUpdates: any = {};
    if (updates.folderId !== undefined) dbUpdates.folder_id = updates.folderId;
    if (updates.title !== undefined) dbUpdates.title = updates.title;
    if (updates.content !== undefined) dbUpdates.content = updates.content;
    if (updates.positionX !== undefined) dbUpdates.position_x = updates.positionX;
    if (updates.positionY !== undefined) dbUpdates.position_y = updates.positionY;
    if (updates.width !== undefined) dbUpdates.width = updates.width;
    if (updates.height !== undefined) dbUpdates.height = updates.height;
    if (updates.theme !== undefined) dbUpdates.theme = updates.theme;
    if (updates.emojiTag !== undefined) dbUpdates.emoji_tag = updates.emojiTag;
    if (updates.fontSize !== undefined) dbUpdates.font_size = updates.fontSize;
    if (updates.fontColor !== undefined) dbUpdates.font_color = updates.fontColor;
    if (updates.linkedType !== undefined) dbUpdates.linked_type = updates.linkedType;
    if (updates.linkedId !== undefined) dbUpdates.linked_id = updates.linkedId;
    if (updates.links !== undefined) dbUpdates.links = updates.links;

    const { data, error } = await supabase.from('notes').update(dbUpdates).eq('id', id).eq('user_id', user.id).select().single();
    if (!error && data) setNotes(prev => prev.map(n => n.id === id ? mapNoteFromDb(data) : n));
    if (error) toast({ title: 'Não foi possível salvar a nota', variant: 'destructive' });
  }, [user]);

  const deleteNote = useCallback(async (id: string) => {
    if (!user) return;
    const { error } = await supabase.from('notes').delete().eq('id', id).eq('user_id', user.id);
    if (!error) {
      setNotes(prev => prev.filter(n => n.id !== id));
      setConnections(prev => prev.filter(c => c.sourceNoteId !== id && c.targetNoteId !== id));
    }
  }, [user]);

  const addConnection = useCallback(async (sourceId: string, targetId: string) => {
    if (!user) return;
    const exists = connections.find(c =>
      (c.sourceNoteId === sourceId && c.targetNoteId === targetId) ||
      (c.sourceNoteId === targetId && c.targetNoteId === sourceId)
    );
    if (exists) return;
    const { data, error } = await supabase.from('note_connections').insert({
      user_id: user.id,
      source_note_id: sourceId,
      target_note_id: targetId,
    }).select().single();
    if (!error && data) setConnections(prev => [...prev, mapConnectionFromDb(data)]);
  }, [user, connections]);

  const deleteConnection = useCallback(async (id: string) => {
    if (!user) return;
    const { error } = await supabase.from('note_connections').delete().eq('id', id).eq('user_id', user.id);
    if (!error) setConnections(prev => prev.filter(c => c.id !== id));
  }, [user]);

  const saveFolder = useCallback(async (name: string, id?: string) => {
    if (!user || !name.trim()) return null;
    const query = id
      ? supabase.from('note_folders').update({ name: name.trim() }).eq('id', id).eq('user_id', user.id)
      : supabase.from('note_folders').insert({ name: name.trim(), user_id: user.id });
    const { data, error } = await query.select('id,name').single();
    if (error) { toast({ title: 'Não foi possível salvar a pasta', variant: 'destructive' }); return null; }
    setFolders(prev => id ? prev.map(f => f.id === id ? data : f) : [...prev, data]);
    return data;
  }, [user]);

  const deleteFolder = useCallback(async (id: string) => {
    if (!user) return false;
    const { error } = await supabase.from('note_folders').delete().eq('id', id).eq('user_id', user.id);
    if (error) { toast({ title: 'Não foi possível excluir a pasta', variant: 'destructive' }); return false; }
    setFolders(prev => prev.filter(f => f.id !== id));
    setNotes(prev => prev.map(n => n.folderId === id ? { ...n, folderId: null } : n));
    return true;
  }, [user]);

  return { notes, folders, connections, loading, addNote, updateNote, deleteNote, addConnection, deleteConnection, saveFolder, deleteFolder };
}
