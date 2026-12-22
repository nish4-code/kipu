import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { pool } from "@/lib/db";
import { isAuthorized } from "@/lib/internal-auth";
import { ensureAnalyticsTables, getSiteSettings } from "@/lib/site-settings";

const settingsSchema = z.object({
  adsense_enabled: z.boolean(),
  adsense_auto_ads: z.boolean(),
  adsense_client_id: z.string().trim().max(64),
  adsense_slot_header: z.string().trim().max(64),
  adsense_slot_in_article: z.string().trim().max(64),
  adsense_slot_sidebar: z.string().trim().max(64),
  ga_measurement_id: z.string().trim().max(64),
});

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const settings = await getSiteSettings();
  return NextResponse.json({ settings });
}

export async function PUT(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = settingsSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Configuracion invalida", details: parsed.error.flatten() },
      { status: 422 }
    );
  }

  const d = parsed.data;
  await ensureAnalyticsTables();

  await pool.query(
    `INSERT INTO site_settings (
       id, adsense_enabled, adsense_auto_ads, adsense_client_id,
       adsense_slot_header, adsense_slot_in_article, adsense_slot_sidebar,
       ga_measurement_id, updated_at
     )
     VALUES (1, $1, $2, $3, $4, $5, $6, $7, NOW())
     ON CONFLICT (id) DO UPDATE SET
       adsense_enabled = EXCLUDED.adsense_enabled,
       adsense_auto_ads = EXCLUDED.adsense_auto_ads,
       adsense_client_id = EXCLUDED.adsense_client_id,
       adsense_slot_header = EXCLUDED.adsense_slot_header,
       adsense_slot_in_article = EXCLUDED.adsense_slot_in_article,
       adsense_slot_sidebar = EXCLUDED.adsense_slot_sidebar,
       ga_measurement_id = EXCLUDED.ga_measurement_id,
       updated_at = NOW()`,
    [
      d.adsense_enabled,
      d.adsense_auto_ads,
      d.adsense_client_id,
      d.adsense_slot_header,
      d.adsense_slot_in_article,
      d.adsense_slot_sidebar,
      d.ga_measurement_id,
    ]
  );

  revalidateTag("site-settings", "max");
  const updated = await getSiteSettings();
  return NextResponse.json({ ok: true, settings: updated });
}
