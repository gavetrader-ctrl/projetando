# Technical rules

- Select notes using the record returned by successful creation, and focus the editor title when the selected note ID changes; this supports immediate typing even when the editor is already open.
- Store note folders as user-owned records with an optional folder reference on notes; owner validation prevents cross-account moves and ON DELETE SET NULL preserves notes when a folder is deleted.
- Filter the notes canvas and both connection endpoints by the active folder; hidden connections remain stored for the all-notes view.
- Render shared mobile navigation inside the protected layout and reserve its safe-area-aware height in pages and full-height canvases; this avoids duplicated menus and covered controls.
- Keep planning date ranges and ordering in a pure calendar helper and reuse existing daily activity records; this provides consistent day/week/month views without duplicating stored activities.