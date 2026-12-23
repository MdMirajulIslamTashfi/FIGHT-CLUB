-- FIGHT CLUB playtest survey
-- The server runs this on every start, so it is safe to run again.
-- Answers are anonymous: no IP address, email or account is stored.

CREATE TABLE IF NOT EXISTS survey_responses (
  id          BIGSERIAL PRIMARY KEY,
  survey_id   TEXT        NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  answers     JSONB       NOT NULL
);

CREATE INDEX IF NOT EXISTS survey_responses_created_at_idx ON survey_responses (created_at);
CREATE INDEX IF NOT EXISTS survey_responses_survey_id_idx  ON survey_responses (survey_id);
