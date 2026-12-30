-- Local review workspace. No public projection selects from this schema.
CREATE SCHEMA catalog_intake;
CREATE TABLE catalog_intake.job (
  id text PRIMARY KEY,
  release_id text NOT NULL,
  configuration text NOT NULL,
  source_kind text NOT NULL CHECK (source_kind IN ('manual','catalog','photos')),
  edition text NOT NULL,
  source_digest text NOT NULL,
  extractor text NOT NULL,
  permission text NOT NULL CHECK (permission='private-review'),
  imported_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (release_id,configuration,source_kind,edition,source_digest,extractor),
  UNIQUE (id,release_id),
  FOREIGN KEY (release_id,configuration) REFERENCES catalog.configuration
);

-- Each page, callout or photograph keeps its own locator and source payload.
-- Suggestions can refer to existing aliases. No new alias is implicit.
CREATE TABLE catalog_intake.observation (
  job text NOT NULL,
  release_id text NOT NULL,
  locator text NOT NULL,
  alias text,
  state text NOT NULL CHECK (state IN ('candidate','unresolved','conflict','skipped')),
  reason text NOT NULL,
  payload jsonb NOT NULL,
  PRIMARY KEY (job,locator),
  FOREIGN KEY (job,release_id) REFERENCES catalog_intake.job(id,release_id),
  FOREIGN KEY (release_id,alias) REFERENCES catalog.node,
  CHECK (state <> 'candidate' OR alias IS NOT NULL)
);
CREATE TABLE catalog_intake.review (
  job text NOT NULL,
  locator text NOT NULL,
  reviewer text NOT NULL CHECK (length(trim(reviewer)) > 0),
  verdict text NOT NULL CHECK (verdict IN ('link','reject')),
  reviewed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (job,locator),
  FOREIGN KEY (job,locator) REFERENCES catalog_intake.observation
);
CREATE VIEW catalog_intake.queue AS
  SELECT j.id,j.release_id,j.configuration,j.source_kind,j.edition,
    o.locator,o.alias,o.state,o.reason
  FROM catalog_intake.job j JOIN catalog_intake.observation o ON o.job=j.id
  WHERE NOT EXISTS (SELECT FROM catalog_intake.review r
       WHERE r.job=j.id AND r.locator=o.locator);
