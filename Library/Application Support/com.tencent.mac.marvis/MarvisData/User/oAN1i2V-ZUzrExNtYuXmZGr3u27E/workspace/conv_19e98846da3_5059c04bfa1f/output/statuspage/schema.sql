-- Run this in Supabase SQL Editor to create all tables.
-- 在 Supabase SQL Editor 中运行以下全部 SQL。

-- ============================
-- 1. Status Pages 表
-- ============================
CREATE TABLE IF NOT EXISTS status_pages (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name        TEXT NOT NULL,
  slug        TEXT NOT NULL UNIQUE,
  created_at  TIMESTAMPTZ DEFAULT now(),
  updated_at  TIMESTAMPTZ DEFAULT now()
);

-- ============================
-- 2. Service Components 表
-- ============================
CREATE TABLE IF NOT EXISTS components (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  page_id     TEXT NOT NULL REFERENCES status_pages(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'operational'
    CHECK (status IN ('operational', 'degraded', 'outage', 'maintenance')),
  created_at  TIMESTAMPTZ DEFAULT now(),
  updated_at  TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_components_page_id ON components(page_id);

-- ============================
-- 3. Incidents 表
-- ============================
CREATE TABLE IF NOT EXISTS incidents (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  page_id     TEXT NOT NULL REFERENCES status_pages(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  description TEXT DEFAULT '',
  severity    TEXT NOT NULL DEFAULT 'minor'
    CHECK (severity IN ('minor', 'major', 'critical')),
  status      TEXT NOT NULL DEFAULT 'investigating'
    CHECK (status IN ('investigating', 'identified', 'monitoring', 'resolved')),
  created_at  TIMESTAMPTZ DEFAULT now(),
  updated_at  TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_incidents_page_id ON incidents(page_id);

-- ============================
-- 4. 自动更新 updated_at 触发器
-- ============================
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'set_status_pages_updated_at') THEN
    CREATE TRIGGER set_status_pages_updated_at
      BEFORE UPDATE ON status_pages
      FOR EACH ROW EXECUTE FUNCTION set_updated_at();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'set_components_updated_at') THEN
    CREATE TRIGGER set_components_updated_at
      BEFORE UPDATE ON components
      FOR EACH ROW EXECUTE FUNCTION set_updated_at();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'set_incidents_updated_at') THEN
    CREATE TRIGGER set_incidents_updated_at
      BEFORE UPDATE ON incidents
      FOR EACH ROW EXECUTE FUNCTION set_updated_at();
  END IF;
END $$;

-- ============================
-- 5. Demo 种子数据（可选）
-- ============================
INSERT INTO status_pages (id, name, slug) VALUES
  ('demo-page-001', 'Demo SaaS', 'demo')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO components (id, page_id, name, status) VALUES
  ('demo-comp-1', 'demo-page-001', 'Website',    'operational'),
  ('demo-comp-2', 'demo-page-001', 'API',        'degraded'),
  ('demo-comp-3', 'demo-page-001', 'Database',   'operational'),
  ('demo-comp-4', 'demo-page-001', 'CDN',        'operational')
ON CONFLICT (id) DO NOTHING;

INSERT INTO incidents (id, page_id, title, description, severity, status) VALUES
  ('demo-inc-1', 'demo-page-001', 'API response latency increased',
   'Latency peaked at 2.3s. Investigating upstream provider.', 'minor', 'monitoring')
ON CONFLICT (id) DO NOTHING;
