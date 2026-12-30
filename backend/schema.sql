-- Let's Make Music Together: D1 schema
CREATE TABLE IF NOT EXISTS lights (
  id           TEXT PRIMARY KEY,
  name         TEXT NOT NULL,
  nick         TEXT NOT NULL DEFAULT '',
  bk           TEXT NOT NULL DEFAULT 'night', -- backing: night|neon|lofi|desert
  inst         TEXT NOT NULL,
  oct          INTEGER NOT NULL DEFAULT 0,
  vol          REAL NOT NULL DEFAULT 0.8,
  notes        TEXT NOT NULL,              -- JSON: [[step,row,len], ...] of the main layer
  tracks       TEXT,                       -- JSON: [{inst,oct,vol,notes}, ...] every layer (NULL = single layer)
  created      TEXT NOT NULL,              -- YYYY-MM-DD
  plays        INTEGER NOT NULL DEFAULT 0,
  hidden       INTEGER NOT NULL DEFAULT 0,
  voice_status TEXT NOT NULL DEFAULT 'none', -- none | pending | ok | rejected
  voice_off    REAL,                        -- seconds of count-in before bar 1
  voice_type   TEXT,                        -- audio MIME type
  ip_hash      TEXT NOT NULL DEFAULT '',
  ts           INTEGER NOT NULL             -- unix ms
);
CREATE INDEX IF NOT EXISTS idx_lights_visible ON lights (hidden, ts);
CREATE INDEX IF NOT EXISTS idx_lights_ip ON lights (ip_hash, ts);
CREATE INDEX IF NOT EXISTS idx_lights_voice ON lights (voice_status, ts);

-- Recorded voices (kept apart so listing lights stays fast). ~65 KB each.
CREATE TABLE IF NOT EXISTS voices (
  id   TEXT PRIMARY KEY,   -- same id as the light
  type TEXT NOT NULL,      -- audio MIME type
  data BLOB NOT NULL
);
