
CREATE TABLE spaces (
                        id TEXT NOT NULL PRIMARY KEY,
                        name TEXT NOT NULL,
                        description TEXT NOT NULL DEFAULT '',
                        status TEXT NOT NULL DEFAULT 'ACTIVE'
                            CHECK (status IN ('ACTIVE', 'ARCHIVED')),
                        created_at TEXT NOT NULL,
                        updated_at TEXT NOT NULL,

                        CHECK (length(trim(name)) BETWEEN 1 AND 80),
                        CHECK (length(description) <= 500)
);

CREATE INDEX idx_spaces_status_updated_at
    ON spaces (status, updated_at DESC);

CREATE INDEX idx_spaces_updated_at
    ON spaces (updated_at DESC);
