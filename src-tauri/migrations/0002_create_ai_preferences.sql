CREATE TABLE ai_preferences (
    preference_id INTEGER NOT NULL PRIMARY KEY
        CHECK (preference_id = 1),

    preferred_provider_id TEXT,
    preferred_model_name TEXT,

    updated_at_ms INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT ck_ai_preferences_selection_pair
        CHECK (
            (
                preferred_provider_id IS NULL
                AND preferred_model_name IS NULL
            )
            OR
            (
                preferred_provider_id IS NOT NULL
                AND length(trim(preferred_provider_id)) > 0
                AND preferred_model_name IS NOT NULL
                AND length(trim(preferred_model_name)) > 0
            )
        )
);

INSERT INTO ai_preferences (
    preference_id,
    preferred_provider_id,
    preferred_model_name,
    updated_at_ms
)
VALUES (
    1,
    NULL,
    NULL,
    0
);