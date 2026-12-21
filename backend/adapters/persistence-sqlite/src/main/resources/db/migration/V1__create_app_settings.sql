
CREATE TABLE app_settings (
                              setting_key TEXT NOT NULL PRIMARY KEY,
                              setting_value TEXT NOT NULL,
                              created_at TEXT NOT NULL DEFAULT (
                                  strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
                                  ),
                              updated_at TEXT NOT NULL DEFAULT (
                                  strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
                                  )
);
