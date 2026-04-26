CREATE TABLE steps (
  id           SERIAL PRIMARY KEY,
  key          VARCHAR(100) UNIQUE NOT NULL,
  label        VARCHAR(255) NOT NULL,
  order_index  INT NOT NULL,
  created_at   TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE releases (
  id              SERIAL PRIMARY KEY,
  name            VARCHAR(255) NOT NULL,
  release_date    TIMESTAMPTZ NOT NULL,
  additional_info TEXT,
  created_at      TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE release_steps (
  id          SERIAL PRIMARY KEY,
  release_id  INT NOT NULL REFERENCES releases(id) ON DELETE CASCADE,
  step_id     INT NOT NULL REFERENCES steps(id) ON DELETE CASCADE,
  completed   BOOLEAN DEFAULT false,
  UNIQUE(release_id, step_id)
);

INSERT INTO steps (key, label, order_index) VALUES
  ('code_freeze',       'Code freeze',               1),
  ('tests_passing',     'All tests passing',          2),
  ('staging_deploy',    'Deploy to staging',          3),
  ('qa_sign_off',       'QA sign-off',                4),
  ('changelog_updated', 'Changelog updated',          5),
  ('db_migrations',     'DB migrations reviewed',     6),
  ('prod_deploy',       'Deploy to production',       7),
  ('smoke_test',        'Smoke test in prod',         8),
  ('team_notified',     'Team notified',              9);
