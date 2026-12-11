CREATE TABLE experience_sessions (
    session_id TEXT PRIMARY KEY NOT NULL,

    experience_id TEXT NOT NULL,
    experience_version TEXT NOT NULL,

    status TEXT NOT NULL DEFAULT 'created'
        CHECK (
            status IN (
                'created',
                'running',
                'completed',
                'abandoned'
            )
        ),

    state_json TEXT NOT NULL DEFAULT '{}',

    current_step_index INTEGER NOT NULL DEFAULT 0
        CHECK (current_step_index >= 0),

    completed_steps INTEGER NOT NULL DEFAULT 0
        CHECK (completed_steps >= 0),

    total_steps INTEGER NOT NULL
        CHECK (total_steps > 0),

    score INTEGER NOT NULL DEFAULT 0
        CHECK (score >= 0),

    created_at_ms INTEGER NOT NULL,
    updated_at_ms INTEGER NOT NULL,
    last_activity_at_ms INTEGER NOT NULL,

    started_at_ms INTEGER,
    completed_at_ms INTEGER,
    abandoned_at_ms INTEGER,

    CHECK (completed_steps <= total_steps),
    CHECK (current_step_index <= total_steps),

    CHECK (
        status != 'completed'
        OR completed_at_ms IS NOT NULL
    ),

    CHECK (
        status != 'abandoned'
        OR abandoned_at_ms IS NOT NULL
    )
);

CREATE INDEX idx_experience_sessions_experience_activity
    ON experience_sessions (
        experience_id,
        last_activity_at_ms DESC
    );

CREATE INDEX idx_experience_sessions_status_activity
    ON experience_sessions (
        status,
        last_activity_at_ms DESC
    );


CREATE TABLE experience_events (
    event_id TEXT PRIMARY KEY NOT NULL,

    session_id TEXT NOT NULL,

    sequence INTEGER NOT NULL
        CHECK (sequence > 0),

    event_type TEXT NOT NULL,

    payload_json TEXT NOT NULL DEFAULT '{}',

    occurred_at_ms INTEGER NOT NULL,

    CONSTRAINT fk_experience_events_session
        FOREIGN KEY (session_id)
        REFERENCES experience_sessions(session_id)
        ON DELETE CASCADE,

    CONSTRAINT uq_experience_event_sequence
        UNIQUE (session_id, sequence)
);

CREATE INDEX idx_experience_events_session
    ON experience_events (
        session_id,
        sequence
    );