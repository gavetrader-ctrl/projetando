import { useState, useEffect, useRef } from 'react';
import { Note, NoteConnection, NoteLink, NoteFolder, NOTE_THEMES, EMOJI_TAGS } from '@/types/note';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X, Trash2, Calendar, Clock, Unlink, Lightbulb, FolderPlus, Link2, Link2Off, ExternalLink, Copy, Plus } from 'lucide-react';
import { Project, Idea } from '@/types/project';

interface NoteEditPanelProps {
  note: Note;
  folders?: NoteFolder[];
  onMoveFolder?: (id: string | null) => void;
  onUpdate: (id: string, updates: Partial<Note>) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
  connections?: NoteConnection[];
  notes?: Note[];
  onDeleteConnection?: (id: string) => void;
  projects?: Project[];
  ideas?: Idea[];
  onConvertToIdea?: (note: Note) => void;
  onConvertToProject?: (note: Note) => void;
  onLinkTarget?: (noteId: string, type: 'project' | 'idea', targetId: string) => void;
  onUnlinkTarget?: (noteId: string) => void;
}

const FONT_SIZES = [10, 12, 14, 16, 18, 20, 24];
const FONT_COLORS = [
  { value: '', label: 'Padrão' },
  { value: 'hsl(0 0% 100%)', label: '⬜ Branco' },
  { value: 'hsl(0 70% 60%)', label: '🟥 Vermelho' },
  { value: 'hsl(40 90% 55%)', label: '🟨 Amarelo' },
  { value: 'hsl(120 60% 50%)', label: '🟩 Verde' },
  { value: 'hsl(200 80% 55%)', label: '🟦 Azul' },
  { value: 'hsl(280 70% 60%)', label: '🟪 Roxo' },
  { value: 'hsl(30 80% 55%)', label: '🟧 Laranja' },
];

export function NoteEditPanel({ note, folders = [], onMoveFolder, onUpdate, onDelete, onClose, connections = [], notes = [], onDeleteConnection, projects = [], ideas = [], onConvertToIdea, onConvertToProject, onLinkTarget, onUnlinkTarget }: NoteEditPanelProps) {
  const titleInputRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const [theme, setTheme] = useState(note.theme);
  const [emojiTag, setEmojiTag] = useState(note.emojiTag);
  const [fontSize, setFontSize] = useState(note.fontSize);
  const [fontColor, setFontColor] = useState(note.fontColor);
  const [links, setLinks] = useState<NoteLink[]>(note.links ?? []);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkDesc, setLinkDesc] = useState('');
  const [folderId, setFolderId] = useState(note.folderId ?? 'none');

  useEffect(() => {
    setTitle(note.title);
    setContent(note.content);
    setTheme(note.theme);
    setEmojiTag(note.emojiTag);
    setFontSize(note.fontSize);
    setFontColor(note.fontColor);
    setLinks(note.links ?? []);
    setFolderId(note.folderId ?? 'none');
  }, [note]);

  useEffect(() => {
    titleInputRef.current?.focus();
  }, [note.id]);

  const handleSave = () => {
    const targetFolder = folderId === 'none' ? null : folderId;
    onUpdate(note.id, { title, content, theme, emojiTag, fontSize, fontColor, links, folderId: targetFolder });
    if (targetFolder !== (note.folderId ?? null)) onMoveFolder?.(targetFolder);
  };

  const createdDate = new Date(note.createdAt);
  const updatedDate = new Date(note.updatedAt);

  const linkedItem = note.linkedType === 'project'
    ? projects.find(p => p.id === note.linkedId)
    : note.linkedType === 'idea'
      ? ideas.find(i => i.id === note.linkedId)
      : null;

  const linkValue = note.linkedType && note.linkedId ? `${note.linkedType}:${note.linkedId}` : 'none';
  const handleLinkChange = (value: string) => {
    if (value === 'none') { onUnlinkTarget?.(note.id); return; }
    const [type, id] = value.split(':');
    onLinkTarget?.(note.id, type as 'project' | 'idea', id);
  };

  const handleAddLink = () => {
    const raw = linkUrl.trim();
    if (!raw) return;
    const url = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    const newLink: NoteLink = { id: crypto.randomUUID(), url, description: linkDesc.trim() };
    const next = [...links, newLink];
    setLinks(next);
    setLinkUrl('');
    setLinkDesc('');
    onUpdate(note.id, { links: next });
  };

  const handleRemoveLink = (linkId: string) => {
    const next = links.filter(l => l.id !== linkId);
    setLinks(next);
    onUpdate(note.id, { links: next });
  };

  const handleCopyLink = (url: string) => {
    navigator.clipboard?.writeText(url);
  };

  return (
    <div className="absolute right-0 inset-y-0 z-40 w-80 max-w-full md:relative md:shrink-0 bg-card border-l border-border h-full overflow-y-auto p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-primary">Editar Nota</h3>
        <Button variant="ghost" size="icon" aria-label="Fechar edição" onClick={onClose} className="h-7 w-7">
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Timestamps */}
      <div className="flex gap-4 text-[10px] text-muted-foreground">
        <span className="flex items-center gap-1">
          <Calendar className="h-3 w-3" />
          Criado: {createdDate.toLocaleDateString('pt-BR')} {createdDate.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
      <div className="text-[10px] text-muted-foreground flex items-center gap-1">
        <Clock className="h-3 w-3" />
        Atualizado: {updatedDate.toLocaleDateString('pt-BR')} {updatedDate.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
      </div>

      {/* Title */}
      <div className="space-y-1.5">
        <Label className="text-xs">Título</Label>
        <Input ref={titleInputRef} value={title} onChange={e => setTitle(e.target.value)} placeholder="Título da nota" className="h-8 text-sm" />
      </div>

      {/* Content */}
      <div className="space-y-1.5">
        <Label htmlFor="note-folder" className="text-xs">Pasta</Label>
        <Select value={folderId} onValueChange={setFolderId}>
          <SelectTrigger id="note-folder" className="h-8 text-xs"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="none">Sem pasta</SelectItem>
            {folders.map(folder => <SelectItem key={folder.id} value={folder.id}>{folder.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs">Conteúdo</Label>
        <Textarea value={content} onChange={e => setContent(e.target.value)} placeholder="Use **negrito**, | para tabelas..." className="min-h-[120px] text-sm" />
        <p className="text-[9px] text-muted-foreground">
          Dicas: **negrito**, | col1 | col2 | para tabelas
        </p>
      </div>

      {/* Theme */}
      <div className="space-y-1.5">
        <Label className="text-xs">Tema</Label>
        <Select value={theme} onValueChange={setTheme}>
          <SelectTrigger className="h-8 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(NOTE_THEMES).map(([key, t]) => (
              <SelectItem key={key} value={key} className="text-xs">
                <span className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full" style={{ background: t.border }} />
                  {t.label}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Emoji Tag */}
      <div className="space-y-1.5">
        <Label className="text-xs">Marcador Emoji</Label>
        <div className="flex flex-wrap gap-1.5">
          {EMOJI_TAGS.map(({ emoji, label }) => (
            <button
              key={label}
              onClick={() => setEmojiTag(emoji)}
              className={`px-2 py-1 rounded text-xs border transition-colors ${
                emojiTag === emoji
                  ? 'border-primary bg-primary/20 text-primary'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              {emoji || '∅'} {label}
            </button>
          ))}
        </div>
      </div>

      {/* Font Size */}
      <div className="space-y-1.5">
        <Label className="text-xs">Tamanho da Fonte</Label>
        <div className="flex gap-1">
          {FONT_SIZES.map(size => (
            <button
              key={size}
              onClick={() => setFontSize(size)}
              className={`px-2 py-1 rounded text-xs border transition-colors ${
                fontSize === size
                  ? 'border-primary bg-primary/20 text-primary'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      {/* Font Color */}
      <div className="space-y-1.5">
        <Label className="text-xs">Cor da Fonte</Label>
        <div className="flex flex-wrap gap-1.5">
          {FONT_COLORS.map(({ value, label }) => (
            <button
              key={label}
              onClick={() => setFontColor(value)}
              className={`px-2 py-1 rounded text-xs border transition-colors ${
                fontColor === value
                  ? 'border-primary bg-primary/20 text-primary'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Links */}
      <div className="space-y-2 rounded-lg border border-border bg-secondary/20 p-3">
        <Label className="text-xs flex items-center gap-1">
          <Link2 className="h-3 w-3" />
          Links
        </Label>

        {links.length > 0 && (
          <div className="space-y-1">
            {links.map(link => (
              <div key={link.id} className="rounded border border-border px-2 py-1.5">
                <div className="flex items-center justify-between gap-2">
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-primary hover:underline flex items-center gap-1 min-w-0"
                    title={link.url}
                  >
                    <ExternalLink className="h-3 w-3 shrink-0" />
                    <span className="truncate">{link.description || link.url}</span>
                  </a>
                  <div className="flex items-center shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-5 w-5 text-muted-foreground hover:text-primary"
                      title="Copiar link"
                      onClick={() => handleCopyLink(link.url)}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-5 w-5 text-destructive hover:text-destructive"
                      title="Remover link"
                      onClick={() => handleRemoveLink(link.id)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
                {link.description && (
                  <p className="text-[9px] text-muted-foreground truncate" title={link.url}>{link.url}</p>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="space-y-1.5">
          <Input
            value={linkUrl}
            onChange={e => setLinkUrl(e.target.value)}
            placeholder="https://link..."
            className="h-7 text-xs"
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddLink(); } }}
          />
          <Input
            value={linkDesc}
            onChange={e => setLinkDesc(e.target.value)}
            placeholder="Descrição do link"
            className="h-7 text-xs"
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddLink(); } }}
          />
          <Button
            size="sm"
            variant="outline"
            className="w-full text-xs gap-1 h-7"
            onClick={handleAddLink}
            disabled={!linkUrl.trim()}
          >
            <Plus className="h-3 w-3" />
            Adicionar link
          </Button>
        </div>
      </div>

      {/* Connections */}
      {connections.length > 0 && (
        <div className="space-y-1.5">
          <Label className="text-xs">Conexões</Label>
          <div className="space-y-1">
            {connections.map(conn => {
              const otherId = conn.sourceNoteId === note.id ? conn.targetNoteId : conn.sourceNoteId;
              const otherNote = notes.find(n => n.id === otherId);
              return (
                <div key={conn.id} className="flex items-center justify-between gap-2 px-2 py-1.5 rounded border border-border text-xs">
                  <span className="truncate text-muted-foreground">
                    {otherNote?.emojiTag && `${otherNote.emojiTag} `}
                    {otherNote?.title || 'Sem título'}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-5 w-5 text-destructive hover:text-destructive"
                    onClick={() => onDeleteConnection?.(conn.id)}
                  >
                    <Unlink className="h-3 w-3" />
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Convert / Link to Project or Idea */}
      <div className="space-y-2 rounded-lg border border-primary/30 bg-primary/5 p-3">
        <Label className="text-xs text-primary">Enviar / Vincular</Label>
        <div className="grid grid-cols-2 gap-2">
          <Button
            size="sm"
            variant="outline"
            className="text-xs gap-1"
            onClick={() => onConvertToIdea?.(note)}
            disabled={!note.title && !note.content}
          >
            <Lightbulb className="h-3.5 w-3.5" />
            Nova Ideia
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="text-xs gap-1"
            onClick={() => onConvertToProject?.(note)}
            disabled={!note.title && !note.content}
          >
            <FolderPlus className="h-3.5 w-3.5" />
            Novo Projeto
          </Button>
        </div>

        <div className="space-y-1.5">
          <Label className="text-[10px] text-muted-foreground flex items-center gap-1">
            <Link2 className="h-3 w-3" />
            Vincular a item existente
          </Label>
          <Select value={linkValue} onValueChange={handleLinkChange}>
            <SelectTrigger className="h-8 text-xs">
              <SelectValue placeholder="Nenhum" />
            </SelectTrigger>
            <SelectContent className="max-h-72">
              <SelectItem value="none" className="text-xs">— Nenhum —</SelectItem>
              {projects.length > 0 && (
                <>
                  <div className="px-2 py-1 text-[10px] uppercase text-muted-foreground">Projetos</div>
                  {projects.map(p => (
                    <SelectItem key={p.id} value={`project:${p.id}`} className="text-xs">
                      📁 {p.name || 'Sem nome'}
                    </SelectItem>
                  ))}
                </>
              )}
              {ideas.length > 0 && (
                <>
                  <div className="px-2 py-1 text-[10px] uppercase text-muted-foreground">Ideias</div>
                  {ideas.map(i => (
                    <SelectItem key={i.id} value={`idea:${i.id}`} className="text-xs">
                      💡 {i.title || 'Sem título'}
                    </SelectItem>
                  ))}
                </>
              )}
            </SelectContent>
          </Select>
          {linkedItem && (
            <div className="flex items-center justify-between gap-2 px-2 py-1.5 rounded border border-primary/40 bg-primary/10 text-xs">
              <span className="truncate text-primary">
                {note.linkedType === 'project' ? '📁' : '💡'} {(linkedItem as any).name || (linkedItem as any).title}
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="h-5 w-5 text-destructive hover:text-destructive"
                onClick={() => onUnlinkTarget?.(note.id)}
              >
                <Link2Off className="h-3 w-3" />
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2 pt-2">
        <Button onClick={handleSave} size="sm" className="flex-1">
          Salvar
        </Button>
        <Button
          variant="destructive"
          size="sm"
          onClick={() => { onDelete(note.id); onClose(); }}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
