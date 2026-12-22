import { unstable_cache } from "next/cache";
import { pool } from "./db";

export interface SiteSettings {
  adsense_enabled: boolean;
  adsense_auto_ads: boolean;
  adsense_client_id: string;
  adsense_slot_header: string;
  adsense_slot_in_article: string;
  adsense_slot_sidebar: string;
  ga_measurement_id: string;
  updated_at: string;
}

const DEFAULT_SETTINGS: SiteSettings = {
  adsense_enabled: false,
  adsense_auto_ads: true,
  adsense_client_id: "",
  adsense_slot_header: "",
  adsense_slot_in_article: "",
  adsense_slot_sidebar: "",
  ga_measurement_id: "",
  updated_at: new Date().toISOString(),
};

let tablesReady = false;

export async function ensureAnalyticsTables(): Promise<void> {
  if (tablesReady) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS site_settings (
      id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
      adsense_enabled BOOLEAN NOT NULL DEFAULT FALSE,
      adsense_auto_ads BOOLEAN NOT NULL DEFAULT TRUE,
      adsense_client_id VARCHAR(64) NOT NULL DEFAULT '',
      adsense_slot_header VARCHAR(64) NOT NULL DEFAULT '',
      adsense_slot_in_article VARCHAR(64) NOT NULL DEFAULT '',
      adsense_slot_sidebar VARCHAR(64) NOT NULL DEFAULT '',
      ga_measurement_id VARCHAR(64) NOT NULL DEFAULT '',
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    INSERT INTO site_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;
    CREATE TABLE IF NOT EXISTS page_views (
      id BIGSERIAL PRIMARY KEY,
      path VARCHAR(300) NOT NULL,
      referrer_host VARCHAR(180) NOT NULL DEFAULT 'directo',
      device_type VARCHAR(16) NOT NULL DEFAULT 'mobile',
      visitor_hash CHAR(32) NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_page_views_created_at ON page_views (created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_page_views_path_created ON page_views (path, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_page_views_visitor_created ON page_views (visitor_hash, created_at DESC);
  `);
  tablesReady = true;
}

export const getSiteSettings = unstable_cache(
  async (): Promise<SiteSettings> => {
    try {
      await ensureAnalyticsTables();
      const res = await pool.query<SiteSettings>(
        `SELECT
           adsense_enabled, adsense_auto_ads, adsense_client_id,
           adsense_slot_header, adsense_slot_in_article, adsense_slot_sidebar,
           ga_measurement_id,
           to_char(updated_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS updated_at
         FROM site_settings
         WHERE id = 1
         LIMIT 1`
      );
      return res.rows[0] ?? DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  },
  ["site-settings"],
  { revalidate: 60, tags: ["site-settings"] }
);
