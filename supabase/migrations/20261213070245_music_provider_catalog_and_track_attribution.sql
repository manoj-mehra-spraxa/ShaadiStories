ALTER TABLE public.invitations
  ADD COLUMN IF NOT EXISTS music_track_provider text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS music_track_region text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS music_track_attribution text NOT NULL DEFAULT '';

CREATE TABLE IF NOT EXISTS public.music_catalog (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  artist text NOT NULL DEFAULT '',
  language text NOT NULL DEFAULT '',
  region text NOT NULL DEFAULT '',
  audio_url text NOT NULL,
  source_url text NOT NULL,
  provider text NOT NULL DEFAULT 'artist-approved',
  license_code text NOT NULL DEFAULT 'permission',
  license_url text NOT NULL DEFAULT '',
  attribution_text text NOT NULL DEFAULT '',
  rights_holder text NOT NULL,
  permission_evidence_url text NOT NULL,
  commercial_use boolean NOT NULL DEFAULT false,
  streaming_allowed boolean NOT NULL DEFAULT false,
  rights_status text NOT NULL DEFAULT 'pending' CHECK (rights_status IN ('pending','approved','rejected')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT music_catalog_https_audio CHECK (audio_url ~ '^https://'),
  CONSTRAINT music_catalog_https_source CHECK (source_url ~ '^https://'),
  CONSTRAINT music_catalog_https_evidence CHECK (permission_evidence_url ~ '^https://')
);

ALTER TABLE public.music_catalog ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.music_catalog FROM anon, authenticated;
GRANT SELECT ON public.music_catalog TO anon, authenticated;
DROP POLICY IF EXISTS "Public can read approved licensed music" ON public.music_catalog;
CREATE POLICY "Public can read approved licensed music"
  ON public.music_catalog FOR SELECT TO anon, authenticated
  USING (rights_status = 'approved' AND commercial_use = true AND streaming_allowed = true);
