CREATE TABLE public.note_folders (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL,
 name text NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 100),
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE (id, user_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.note_folders TO authenticated;
GRANT ALL ON public.note_folders TO service_role;
ALTER TABLE public.note_folders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own note folders" ON public.note_folders FOR ALL TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE INDEX note_folders_user_created_idx ON public.note_folders(user_id, created_at);
ALTER TABLE public.notes ADD COLUMN folder_id uuid DEFAULT NULL REFERENCES public.note_folders(id) ON DELETE SET NULL;
CREATE INDEX notes_folder_id_idx ON public.notes(folder_id);
CREATE OR REPLACE FUNCTION public.validate_note_folder_owner() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 IF NEW.folder_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.note_folders WHERE id = NEW.folder_id AND user_id = NEW.user_id) THEN
 RAISE EXCEPTION 'Folder must belong to the note owner';
 END IF;
 RETURN NEW;
END;
$$;
CREATE TRIGGER validate_note_folder_owner BEFORE INSERT OR UPDATE OF folder_id, user_id ON public.notes FOR EACH ROW EXECUTE FUNCTION public.validate_note_folder_owner();