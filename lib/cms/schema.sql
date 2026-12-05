CREATE TABLE IF NOT EXISTS portfolio_entry (
  kind text NOT NULL CHECK (kind IN ('project', 'gallery')),
  slug text NOT NULL CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(slug) <= 80),
  position integer NOT NULL DEFAULT 0 CHECK (position BETWEEN 0 AND 9999),
  published_position integer,
  revision integer NOT NULL DEFAULT 1 CHECK (revision > 0),
  draft jsonb NOT NULL,
  published jsonb,
  PRIMARY KEY (kind, slug)
);

CREATE TABLE IF NOT EXISTS portfolio_media (
  id uuid PRIMARY KEY,
  kind text NOT NULL,
  slug text NOT NULL,
  object_key text NOT NULL UNIQUE,
  FOREIGN KEY (kind, slug) REFERENCES portfolio_entry (kind, slug)
);

ALTER TABLE portfolio_media ADD COLUMN IF NOT EXISTS provider text NOT NULL DEFAULT 's3'
  CHECK (provider IN ('s3', 'database', 'cloudinary'));
ALTER TABLE portfolio_media ADD COLUMN IF NOT EXISTS image_bytes bytea;

CREATE TABLE IF NOT EXISTS portfolio_settings (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  github_repository text NOT NULL
);
