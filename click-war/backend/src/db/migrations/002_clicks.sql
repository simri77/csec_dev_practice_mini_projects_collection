
-- Store every click made by an authenticated user.
CREATE TABLE IF NOT EXISTS clicks (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Speed up leaderboard queries.
CREATE INDEX IF NOT EXISTS idx_clicks_user_id
ON clicks(user_id);

-- Speed up time-based click statistics.
CREATE INDEX IF NOT EXISTS idx_clicks_created_at
ON clicks(created_at);
