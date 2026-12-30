-- Standalone PostgreSQL schema. No extensions or personal data in a release.
CREATE SCHEMA catalog;
CREATE TABLE catalog.release (
  id text PRIMARY KEY,
  family text NOT NULL,
  engine text NOT NULL,
  -- Preserve the public viewer contract including its key order. The relational
  -- systems, links and equipment options are removed before storing these.
  vehicle_header json NOT NULL,
  fuel_header json NOT NULL
);

-- The key identifies the design. Each distinct content revision is immutable.
CREATE TABLE catalog.design_revision (
  design text NOT NULL,
  revision text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('assembly','component')),
  name text NOT NULL,
  description text NOT NULL,
  PRIMARY KEY (design, revision)
);
-- Stable viewer and Garage aliases can refer to the same reusable design.
CREATE TABLE catalog.node (
  release_id text REFERENCES catalog.release NOT NULL,
  alias text NOT NULL,
  parent text,
  design text NOT NULL,
  revision text NOT NULL,
  ordinal integer NOT NULL CHECK (ordinal >= 0),
  PRIMARY KEY (release_id, alias),
  UNIQUE (release_id, ordinal),
  FOREIGN KEY (design, revision) REFERENCES catalog.design_revision,
  FOREIGN KEY (release_id, parent) REFERENCES catalog.node,
  CHECK ((parent IS NULL AND position('.' in alias)=0) OR
         (parent IS NOT NULL AND split_part(alias,'.',1)=parent AND
          position('.' in alias)>0))
);
CREATE TABLE catalog.source_page (
  release_id text NOT NULL,
  alias text NOT NULL,
  ordinal integer NOT NULL,
  manual text NOT NULL,
  printed text NOT NULL,
  pdf_page integer NOT NULL CHECK (pdf_page > 0),
  PRIMARY KEY (release_id, alias, ordinal),
  FOREIGN KEY (release_id, alias) REFERENCES catalog.node
);

-- UI wording is evidence of the old navigation, never a verified physical path.
CREATE TABLE catalog.relation_type (
  code text PRIMARY KEY,
  domain text NOT NULL CHECK (domain IN ('structure','motion','flow','control','context'))
);
CREATE TABLE catalog.term (
  release_id text REFERENCES catalog.release NOT NULL,
  wording text NOT NULL,
  relation text NOT NULL REFERENCES catalog.relation_type,
  direction text NOT NULL CHECK (direction IN ('forward','reverse','symmetric','unresolved')),
  PRIMARY KEY (release_id, wording)
);
CREATE TABLE catalog.navigation (
  release_id text NOT NULL,
  origin text NOT NULL,
  destination text NOT NULL,
  wording text NOT NULL,
  -- Only the original first label for a destination gets a display ordinal.
  ordinal integer,
  PRIMARY KEY (release_id, origin, destination, wording),
  UNIQUE (release_id, ordinal),
  FOREIGN KEY (release_id, origin) REFERENCES catalog.node,
  FOREIGN KEY (release_id, destination) REFERENCES catalog.node,
  FOREIGN KEY (release_id, wording) REFERENCES catalog.term,
  CHECK (origin <> destination)
);
CREATE UNIQUE INDEX one_display_link ON catalog.navigation(release_id, origin, destination)
  WHERE ordinal IS NOT NULL;
CREATE VIEW catalog.relation_candidate AS
  SELECT n.release_id, n.origin, n.destination, n.wording, n.ordinal,
    CASE WHEN a.parent IS NULL THEN 'overview' ELSE t.relation END AS relation,
    CASE WHEN a.parent IS NULL THEN 'unresolved' ELSE t.direction END AS direction
  FROM catalog.navigation n JOIN catalog.term t USING (release_id, wording)
  JOIN catalog.node a ON a.release_id=n.release_id AND a.alias=n.origin;

-- A group in the viewer can represent multiple independent physical positions.
CREATE TABLE catalog.occurrence (
  release_id text NOT NULL,
  slot text NOT NULL,
  alias text NOT NULL,
  station integer CHECK (station > 0),
  PRIMARY KEY (release_id, slot),
  UNIQUE (release_id, alias, station),
  CHECK (slot = alias || coalesce('@' || station::text, '')),
  FOREIGN KEY (release_id, alias) REFERENCES catalog.node
);
CREATE TABLE catalog.port (
  release_id text NOT NULL,
  slot text NOT NULL,
  port text NOT NULL,
  PRIMARY KEY (release_id, slot, port),
  FOREIGN KEY (release_id, slot) REFERENCES catalog.occurrence
);
CREATE TABLE catalog.connection (
  release_id text NOT NULL,
  source_slot text NOT NULL,
  source_port text NOT NULL,
  target_slot text NOT NULL,
  target_port text NOT NULL,
  relation text NOT NULL REFERENCES catalog.relation_type,
  basis text NOT NULL CHECK (basis IN ('illustrative','verified')),
  evidence text NOT NULL CHECK (length(evidence)>0),
  PRIMARY KEY (release_id, source_slot, source_port, target_slot, target_port, relation),
  FOREIGN KEY (release_id, source_slot, source_port) REFERENCES catalog.port,
  FOREIGN KEY (release_id, target_slot, target_port) REFERENCES catalog.port,
  CHECK (source_slot <> target_slot)
);

CREATE TABLE catalog.choice (
  release_id text REFERENCES catalog.release NOT NULL,
  feature text NOT NULL,
  value integer NOT NULL CHECK(value >= 0),
  label text NOT NULL,
  ordinal integer NOT NULL,
  PRIMARY KEY (release_id, feature, value),
  UNIQUE (release_id, ordinal)
);
-- Values of the same gate are alternatives. Independent gates all apply.
CREATE TABLE catalog.requirement (
  release_id text NOT NULL,
  alias text NOT NULL,
  feature text NOT NULL,
  value integer NOT NULL,
  gate integer NOT NULL,
  member_order integer NOT NULL,
  value_order integer NOT NULL,
  PRIMARY KEY (release_id, gate, member_order, value_order),
  FOREIGN KEY (release_id, alias) REFERENCES catalog.node,
  FOREIGN KEY (release_id, feature, value) REFERENCES catalog.choice
);
CREATE INDEX requirements_by_alias ON catalog.requirement(release_id,alias);
CREATE TABLE catalog.configuration (
  release_id text REFERENCES catalog.release NOT NULL,
  id text NOT NULL,
  model text NOT NULL,
  market text,
  trim_level text,
  production_month text CHECK (production_month ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  PRIMARY KEY (release_id, id)
);
CREATE TABLE catalog.selection (
  release_id text NOT NULL,
  configuration text NOT NULL,
  feature text NOT NULL,
  value integer NOT NULL,
  PRIMARY KEY (release_id, configuration, feature),
  FOREIGN KEY (release_id, configuration) REFERENCES catalog.configuration,
  FOREIGN KEY (release_id, feature, value) REFERENCES catalog.choice
);
-- A missing option stays unknown. A rejected parent excludes all its children.
-- Correlate the indexed lookups to the requested configuration and node.
-- Do not aggregate every vehicle in the database to inspect one position.
CREATE VIEW catalog.applicability AS
SELECT c.release_id,c.id AS configuration,n.alias,decision.status
FROM catalog.configuration c JOIN catalog.node n USING(release_id)
CROSS JOIN LATERAL (
  SELECT CASE WHEN bool_or(matches IS FALSE) THEN 'excluded'
              WHEN bool_or(matches IS NULL) THEN 'unknown'
              ELSE 'reference' END AS status
  FROM (
    SELECT r.gate, bool_or(s.value=r.value) AS matches
    FROM catalog.requirement r
    LEFT JOIN catalog.selection s
      ON s.release_id=r.release_id AND s.configuration=c.id AND s.feature=r.feature
    WHERE r.release_id=c.release_id AND r.alias IN (n.alias,n.parent)
    GROUP BY r.gate
  ) gates
) decision;

-- Owner data has no path into the public snapshot. Truck identifiers are local
-- to an owner. A proposal or a reported part never counts as fitted equipment.
CREATE SCHEMA garage_catalog;
CREATE TABLE garage_catalog.truck (
  owner_id text NOT NULL,
  id text NOT NULL,
  release_id text NOT NULL,
  configuration text NOT NULL,
  PRIMARY KEY (owner_id,id),
  UNIQUE (owner_id,id,release_id),
  FOREIGN KEY (release_id,configuration) REFERENCES catalog.configuration
);
CREATE TABLE garage_catalog.part_event (
  owner_id text NOT NULL,
  truck_id text NOT NULL,
  release_id text NOT NULL,
  id text NOT NULL,
  slot text NOT NULL,
  action text NOT NULL CHECK (action IN ('factory','reported','fitted','removed','proposed')),
  part text NOT NULL,
  occurred date NOT NULL,
  evidence text NOT NULL CHECK (length(evidence)>0),
  PRIMARY KEY (owner_id,truck_id,id),
  FOREIGN KEY (owner_id,truck_id,release_id) REFERENCES garage_catalog.truck(owner_id,id,release_id),
  FOREIGN KEY (release_id,slot) REFERENCES catalog.occurrence
);
CREATE INDEX part_history ON garage_catalog.part_event(owner_id,truck_id,slot,occurred);

-- An inspection feature is finer than the group that can be selected in the
-- assembly view. Keep the original feature IDs scoped to their assembly.
CREATE TABLE catalog.inspection_feature (
  release_id text NOT NULL,
  assembly text NOT NULL,
  id text NOT NULL,
  parent text NOT NULL,
  name text NOT NULL,
  description text NOT NULL,
  source text NOT NULL,
  related text,
  ordinal integer NOT NULL,
  PRIMARY KEY (release_id,assembly,id),
  UNIQUE (release_id,assembly,ordinal),
  FOREIGN KEY (release_id,assembly) REFERENCES catalog.node,
  FOREIGN KEY (release_id,parent) REFERENCES catalog.node,
  FOREIGN KEY (release_id,related) REFERENCES catalog.node
);
CREATE TABLE catalog.feature_link (
  release_id text NOT NULL,
  assembly text NOT NULL,
  origin text NOT NULL,
  destination text NOT NULL,
  wording text NOT NULL,
  ordinal integer NOT NULL,
  PRIMARY KEY (release_id,assembly,ordinal),
  FOREIGN KEY (release_id,assembly,origin) REFERENCES catalog.inspection_feature,
  FOREIGN KEY (release_id,assembly,destination) REFERENCES catalog.inspection_feature,
  FOREIGN KEY (release_id,wording) REFERENCES catalog.term
);

-- Routes can split or revisit a part. Order is per path, never per part.
CREATE TABLE catalog.motion_route (
  release_id text NOT NULL,
  id text NOT NULL,
  assembly text NOT NULL,
  name text NOT NULL,
  domain text NOT NULL,
  detail text NOT NULL,
  requires text[] NOT NULL,
  sources json NOT NULL,
  ordinal integer NOT NULL,
  PRIMARY KEY (release_id,id),
  UNIQUE (release_id,ordinal),
  FOREIGN KEY (release_id,assembly) REFERENCES catalog.node
);
CREATE TABLE catalog.motion_step (
  release_id text NOT NULL,
  route text NOT NULL,
  path integer NOT NULL,
  step integer NOT NULL,
  alias text NOT NULL,
  PRIMARY KEY (release_id,route,path,step),
  FOREIGN KEY (release_id,route) REFERENCES catalog.motion_route,
  FOREIGN KEY (release_id,alias) REFERENCES catalog.node
);

CREATE TABLE catalog.build_site (
  release_id text REFERENCES catalog.release NOT NULL,
  id text NOT NULL,
  label text NOT NULL,
  options text[] NOT NULL,
  ordinal integer NOT NULL,
  PRIMARY KEY (release_id,id),
  UNIQUE (release_id,ordinal)
);
CREATE TABLE catalog.build_target (
  release_id text NOT NULL,
  site text NOT NULL,
  alias text NOT NULL,
  ordinal integer NOT NULL,
  PRIMARY KEY (release_id,site,ordinal),
  FOREIGN KEY (release_id,site) REFERENCES catalog.build_site,
  FOREIGN KEY (release_id,alias) REFERENCES catalog.node
);
CREATE TABLE catalog.service_operation (
  release_id text NOT NULL,
  id text NOT NULL,
  name text NOT NULL,
  target text NOT NULL,
  intent text NOT NULL,
  drawing text,
  callout text,
  checks text[] NOT NULL,
  ordinal integer NOT NULL,
  PRIMARY KEY (release_id,id),
  UNIQUE (release_id,ordinal),
  FOREIGN KEY (release_id,target) REFERENCES catalog.node
);

-- Only component-level labels belong in the terminology review queue.
CREATE VIEW catalog.review_queue AS
SELECT release_id,wording,count(*) AS uses,
       count(*) FILTER(WHERE ordinal IS NOT NULL) AS visible
FROM catalog.relation_candidate WHERE relation='related' AND direction='unresolved'
GROUP BY release_id,wording;
