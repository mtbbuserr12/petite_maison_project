CREATE TABLE reports (
    id UUID PRIMARY KEY,
    listing_id UUID NOT NULL,
    reporter TEXT NOT NULL CHECK (btrim(reporter) <> ''),
    reason TEXT NOT NULL CHECK (btrim(reason) <> ''),
    created_at TIMESTAMPTZ NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('PENDING','DISMISSED','HIDE_PENDING','HIDE_FAILED','HIDDEN')),
    decision_id UUID UNIQUE,
    moderator TEXT,
    decided_at TIMESTAMPTZ,
    CHECK (
        (status = 'PENDING' AND decision_id IS NULL AND moderator IS NULL AND decided_at IS NULL)
        OR
        (status <> 'PENDING' AND decision_id IS NOT NULL AND moderator IS NOT NULL
            AND btrim(moderator) <> '' AND decided_at IS NOT NULL)
    )
);

-- Le signalement et sa décision unique évoluent dans la même transaction.
CREATE UNIQUE INDEX one_active_report ON reports (listing_id, reporter)
    WHERE status IN ('PENDING','HIDE_PENDING','HIDE_FAILED');
CREATE INDEX report_queue ON reports (created_at, id)
    WHERE status IN ('PENDING','HIDE_PENDING','HIDE_FAILED');
