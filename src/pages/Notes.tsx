import { useMemo, useEffect, useState, useCallback } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Node,
  Edge,
  useNodesState,
  useEdgesState,
  ConnectionMode,
  Panel,
  Connection,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Plus, ArrowLeft, PanelLeftOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { NoteBlock } from '@/components/notes/NoteBlock';
import { NoteEditPanel } from '@/components/notes/NoteEditPanel';
import { useNotes } from '@/hooks/useNotes';
import { Note, NOTE_THEMES } from '@/types/note';
import { useProjects, useIdeas } from '@/store/useStore';
import { Project, Idea } from '@/types/project';
import { toast } from '@/hooks/use-toast';
import { NoteFoldersSidebar } from '@/components/notes/NoteFoldersSidebar';
import { filterFolderNotes, filterFolderConnections } from '@/lib/note-folders';

const nodeTypes = { noteBlock: NoteBlock };

export default function Notes() {
  const { notes, folders = [], connections, loading, addNote, updateNote, deleteNote, addConnection, deleteConnection, saveFolder, deleteFolder } = useNotes();
  const { projects, addProject } = useProjects();
  const { ideas, addIdea } = useIdeas();
  const navigate = useNavigate();
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [selectedFolder, setSelectedFolder] = useState('all');
  const [foldersOpen, setFoldersOpen] = useState(() => window.innerWidth >= 768);
  const visibleNotes = useMemo(() => filterFolderNotes(notes, selectedFolder), [notes, selectedFolder]);
  const visibleConnections = useMemo(() => filterFolderConnections(connections, visibleNotes), [connections, visibleNotes]);
  const selectFolder = (id: string) => {
    setSelectedFolder(id);
    setSelectedNote(null);
    if (window.innerWidth < 768) setFoldersOpen(false);
  };

  const computedNodes: Node[] = useMemo(() =>
    visibleNotes.map(note => ({
      id: note.id,
      type: 'noteBlock',
      position: { x: note.positionX, y: note.positionY },
      data: {
        label: note.title,
        content: note.content,
        theme: note.theme,
        emojiTag: note.emojiTag,
        fontSize: note.fontSize,
        fontColor: note.fontColor,
        createdAt: note.createdAt,
        noteId: note.id,
        links: note.links ?? [],
      },
    })),
  [visibleNotes]);

  const computedEdges: Edge[] = useMemo(() =>
    visibleConnections.map(conn => {
      const sourceNote = notes.find(n => n.id === conn.sourceNoteId);
      const theme = NOTE_THEMES[sourceNote?.theme || 'default'] || NOTE_THEMES.default;
      return {
        id: conn.id,
        source: conn.sourceNoteId,
        target: conn.targetNoteId,
        style: { stroke: theme.border, strokeWidth: 2 },
        type: 'smoothstep',
        animated: true,
      };
    }),
  [visibleConnections, notes]);

  const [nodes, setNodes, onNodesChange] = useNodesState(computedNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(computedEdges);

  useEffect(() => {
    setNodes(prev => {
      const posMap = new Map(prev.map(n => [n.id, n.position]));
      return computedNodes.map(n => ({
        ...n,
        position: posMap.get(n.id) || n.position,
      }));
    });
    setEdges(computedEdges);
  }, [computedNodes, computedEdges, setNodes, setEdges]);

  const handleNodeDragStop = useCallback((_: any, node: Node) => {
    updateNote(node.id, { positionX: node.position.x, positionY: node.position.y });
  }, [updateNote]);

  const handleNodeClick = useCallback((_: any, node: Node) => {
    const note = notes.find(n => n.id === node.id);
    if (note) setSelectedNote(note);
  }, [notes]);

  const handleConnect = useCallback((params: Connection) => {
    if (params.source && params.target && params.source !== params.target) {
      addConnection(params.source, params.target);
    }
  }, [addConnection]);

  const handleAddNote = useCallback(async () => {
    const offset = (visibleNotes.length % 10) * 30;
    const createdNote = await addNote({
      title: '',
      content: '',
      positionX: 200 + offset,
      positionY: 200 + offset,
      theme: 'default',
      folderId: selectedFolder === 'all' || selectedFolder === 'none' ? null : selectedFolder,
    });
    if (createdNote) setSelectedNote(createdNote);
  }, [addNote, visibleNotes.length, selectedFolder]);

  useEffect(() => {
    if (selectedNote) {
      const updated = notes.find(n => n.id === selectedNote.id);
      if (updated) setSelectedNote(updated);
      else setSelectedNote(null);
    }
  }, [notes, selectedNote?.id]);

  const handleConvertToIdea = useCallback(async (note: Note) => {
    const newIdea: Idea = {
      id: crypto.randomUUID(),
      title: note.title || 'Nova ideia',
      description: note.content || '',
      observation: '',
      attachments: [],
      createdAt: new Date().toISOString(),
      importance: 'medium',
    };
    await addIdea(newIdea);
    await updateNote(note.id, { linkedType: 'idea', linkedId: newIdea.id });
    toast({ title: 'Ideia criada', description: 'A nota foi enviada para Ideias e vinculada.' });
  }, [addIdea, updateNote]);

  const handleConvertToProject = useCallback(async (note: Note) => {
    const newProject: Project = {
      id: crypto.randomUUID(),
      name: note.title || 'Novo projeto',
      description: note.content || '',
      startDate: '',
      endDate: '',
      type: 'other',
      status: 'planning',
      priority: 'medium',
      progress: 0,
      hasParticipants: false,
      participants: [],
      studyAttachments: [],
      projectAttachments: [],
      financial: { totalBudget: 0, fixedCosts: [], variableCosts: [], reserve: [], unexpected: [], goal: '' },
      returnTimeline: 'short',
      returnFrequency: 'once',
      observations: '',
      activities: [],
      pauseReason: '',
      finalRemarks: '',
      createdAt: new Date().toISOString(),
      infrastructure: {},
    };
    await addProject(newProject);
    await updateNote(note.id, { linkedType: 'project', linkedId: newProject.id });
    toast({ title: 'Projeto criado', description: 'A nota foi enviada para Projetos (em Planejamento) e vinculada.' });
  }, [addProject, updateNote]);

  const handleLinkTarget = useCallback((noteId: string, type: 'project' | 'idea', targetId: string) => {
    updateNote(noteId, { linkedType: type, linkedId: targetId });
    toast({ title: 'Vinculado', description: `Nota vinculada a ${type === 'project' ? 'projeto' : 'ideia'}.` });
  }, [updateNote]);

  const handleUnlinkTarget = useCallback((noteId: string) => {
    updateNote(noteId, { linkedType: null, linkedId: null });
  }, [updateNote]);

  if (loading) {
    return (
      <div className="mobile-canvas w-full bg-background flex items-center justify-center">
        <span className="text-primary animate-pulse text-lg font-display">Carregando notas...</span>
      </div>
    );
  }

  return (
    <div className="mobile-canvas relative w-full bg-background flex overflow-hidden">
      {foldersOpen && <>
        <div className="absolute inset-0 z-20 bg-background/80 md:hidden" onClick={() => setFoldersOpen(false)} />
        <NoteFoldersSidebar folders={folders} notes={notes} selected={selectedFolder} onSelect={selectFolder} onClose={() => setFoldersOpen(false)} onSave={saveFolder} onDelete={deleteFolder} />
      </>}
      <div className="flex-1 min-w-0 relative flex flex-col">
        <header className="flex min-h-16 flex-wrap items-center gap-2 border-b border-border bg-card/80 px-3 py-2">
          {!foldersOpen && <Button variant="ghost" size="icon" title="Abrir pastas" aria-label="Abrir pastas" onClick={() => setFoldersOpen(true)}><PanelLeftOpen className="h-4 w-4" /></Button>}
          <Button variant="outline" size="icon" title="Dashboard" aria-label="Dashboard" onClick={() => navigate('/')}><ArrowLeft className="h-4 w-4" /></Button>
          <div className="min-w-0 flex-1"><h1 className="text-sm sm:text-lg font-bold text-primary">Bloco de Notas</h1><p className="truncate text-xs text-muted-foreground">{selectedFolder === 'all' ? 'Todas as notas' : selectedFolder === 'none' ? 'Sem pasta' : folders.find(f => f.id === selectedFolder)?.name}</p></div>
          <Button size="sm" onClick={handleAddNote} className="gap-1"><Plus className="h-4 w-4" />Nova Nota</Button>
        </header>
        <div className="min-h-0 flex-1 relative">
        <ReactFlow
          key={selectedFolder}
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={handleNodeClick}
          onNodeDragStop={handleNodeDragStop}
          onConnect={handleConnect}
          nodeTypes={nodeTypes}
          connectionMode={ConnectionMode.Loose}
          fitView
          fitViewOptions={{ padding: 0.4 }}
          minZoom={0.1}
          maxZoom={2}
          proOptions={{ hideAttribution: true }}
        >
          <Background color="hsl(200 15% 18%)" gap={24} size={1} />
          <Controls className="!bg-card !border-border !rounded-lg !shadow-lg [&>button]:!bg-card [&>button]:!border-border [&>button]:!text-foreground [&>button:hover]:!bg-secondary" />
          <MiniMap
            nodeColor={() => 'hsl(175 80% 50%)'}
            maskColor="hsl(220 20% 7% / 0.8)"
            className="hidden md:block !bg-card !border-border !rounded-lg"
          />
          <Panel position="bottom-left" className="hidden md:block text-xs text-muted-foreground glass px-3 py-1.5 rounded-lg">
            Clique para editar • Arraste para mover • Conecte arrastando dos pontos
          </Panel>
        </ReactFlow>
        </div>
      </div>

      {selectedNote && (
        <NoteEditPanel
          note={selectedNote}
          folders={folders}
          onMoveFolder={(folderId) => setSelectedFolder(folderId ?? 'none')}
          onUpdate={updateNote}
          onDelete={deleteNote}
          onClose={() => setSelectedNote(null)}
          connections={connections.filter(c => c.sourceNoteId === selectedNote.id || c.targetNoteId === selectedNote.id)}
          notes={notes}
          onDeleteConnection={deleteConnection}
          projects={projects}
          ideas={ideas}
          onConvertToIdea={handleConvertToIdea}
          onConvertToProject={handleConvertToProject}
          onLinkTarget={handleLinkTarget}
          onUnlinkTarget={handleUnlinkTarget}
        />
      )}
    </div>
  );
}
