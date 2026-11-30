import { useState } from 'react';
import { Folder, FolderOpen, FolderPlus, Layers, PanelLeftClose, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import type { Note, NoteFolder } from '@/types/note';

interface Props {
  folders: NoteFolder[];
  notes: Note[];
  selected: string;
  onSelect: (id: string) => void;
  onClose: () => void;
  onSave: (name: string, id?: string) => Promise<NoteFolder | null>;
  onDelete: (id: string) => Promise<boolean>;
}

export function NoteFoldersSidebar({ folders, notes, selected, onSelect, onClose, onSave, onDelete }: Props) {
  const [editing, setEditing] = useState<NoteFolder | 'new' | null>(null);
  const [removing, setRemoving] = useState<NoteFolder | null>(null);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const edit = (folder: NoteFolder | 'new') => { setName(folder === 'new' ? '' : folder.name); setEditing(folder); };
  return <>
    <aside aria-label="Pastas de notas" className="absolute inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-border bg-card shadow-lg md:relative md:shrink-0">
      <div className="flex h-16 items-center justify-between border-b border-border px-4">
        <h2 className="flex items-center gap-2 text-sm font-bold text-primary"><FolderOpen className="h-4 w-4" />Pastas</h2>
        <Button variant="ghost" size="icon" aria-label="Recolher pastas" title="Recolher pastas" onClick={onClose}><PanelLeftClose className="h-4 w-4" /></Button>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {([{ id: 'all', name: 'Todas as notas', count: notes.length }, { id: 'none', name: 'Sem pasta', count: notes.filter(n => !n.folderId).length }]).map(item =>
          <Button key={item.id} variant={selected === item.id ? 'secondary' : 'ghost'} onClick={() => onSelect(item.id)} aria-pressed={selected === item.id} className="w-full justify-start gap-2">
            {item.id === 'all' ? <Layers className="h-4 w-4" /> : <Folder className="h-4 w-4" />}<span className="flex-1 text-left">{item.name}</span><span className="text-xs text-muted-foreground">{item.count}</span>
          </Button>)}
        <div className="my-3 border-t border-border" />
        {folders.map(folder => <div key={folder.id} className="flex min-w-0 items-center">
          <Button variant={selected === folder.id ? 'secondary' : 'ghost'} onClick={() => onSelect(folder.id)} aria-pressed={selected === folder.id} title={folder.name} className="min-w-0 flex-1 justify-start gap-2 px-2">
            <Folder className="h-4 w-4 shrink-0" /><span className="truncate">{folder.name}</span><span className="ml-auto text-xs text-muted-foreground">{notes.filter(n => n.folderId === folder.id).length}</span>
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" title={`Renomear ${folder.name}`} aria-label={`Renomear ${folder.name}`} onClick={() => edit(folder)}><Pencil className="h-3.5 w-3.5" /></Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive" title={`Excluir ${folder.name}`} aria-label={`Excluir ${folder.name}`} onClick={() => setRemoving(folder)}><Trash2 className="h-3.5 w-3.5" /></Button>
        </div>)}
      </nav>
      <div className="border-t border-border p-3"><Button variant="outline" className="w-full gap-2" onClick={() => edit('new')}><FolderPlus className="h-4 w-4" />Nova Pasta</Button></div>
    </aside>
    <Dialog open={editing !== null} onOpenChange={open => { if (!open && !busy) setEditing(null); }}>
      <DialogContent><DialogHeader><DialogTitle>{editing === 'new' ? 'Nova Pasta' : 'Renomear pasta'}</DialogTitle><DialogDescription>Nome da pasta de notas</DialogDescription></DialogHeader>
        <form className="space-y-4" onSubmit={async event => { event.preventDefault(); if (!editing || busy) return; setBusy(true); try { const folder = await onSave(name, editing === 'new' ? undefined : editing.id); if (folder) { if (editing === 'new') onSelect(folder.id); setEditing(null); } } finally { setBusy(false); } }}>
          <Label htmlFor="folder-name">Nome da pasta</Label><Input id="folder-name" autoFocus maxLength={100} value={name} onChange={event => setName(event.target.value)} />
          <Button type="submit" disabled={busy || !name.trim()}>{busy ? 'Salvando...' : 'Salvar pasta'}</Button>
        </form>
      </DialogContent>
    </Dialog>
    <Dialog open={removing !== null} onOpenChange={open => { if (!open && !busy) setRemoving(null); }}>
      <DialogContent><DialogHeader><DialogTitle>Excluir pasta?</DialogTitle><DialogDescription>As notas de “{removing?.name}” serão mantidas em Sem pasta. Nenhuma nota ou conexão será excluída.</DialogDescription></DialogHeader>
        <div className="flex justify-end gap-2"><Button variant="outline" disabled={busy} onClick={() => setRemoving(null)}>Cancelar</Button><Button variant="destructive" disabled={busy} onClick={async () => { if (!removing) return; setBusy(true); try { if (await onDelete(removing.id)) { if (selected === removing.id) onSelect('none'); setRemoving(null); } } finally { setBusy(false); } }}>Excluir pasta</Button></div>
      </DialogContent>
    </Dialog>
  </>;
}