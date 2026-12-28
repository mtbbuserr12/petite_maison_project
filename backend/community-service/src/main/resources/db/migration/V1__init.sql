CREATE TABLE listings (
    id uuid PRIMARY KEY,
    owner_id text NOT NULL CHECK (btrim(owner_id) <> ''),
    title text NOT NULL CHECK (title ~ '[^[:space:]]'),
    description text,
    type text NOT NULL CHECK (type IN ('DON', 'ECHANGE')),
    status text NOT NULL CHECK (status IN ('PUBLISHED', 'WITHDRAWN', 'HIDDEN')),
    created_at timestamptz NOT NULL,
    version bigint NOT NULL DEFAULT 0
);

CREATE INDEX listings_public ON listings (created_at DESC, id DESC) WHERE status = 'PUBLISHED';
CREATE INDEX listings_owner ON listings (owner_id, created_at DESC, id DESC);
