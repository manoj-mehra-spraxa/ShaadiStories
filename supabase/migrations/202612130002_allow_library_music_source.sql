-- Keep the music source constraint aligned with the editor's supported sources.
ALTER TABLE public.invitations
  DROP CONSTRAINT IF EXISTS invitations_music_source_check;

ALTER TABLE public.invitations
  ADD CONSTRAINT invitations_music_source_check
  CHECK (music_source IN ('youtube', 'upload', 'library'));
