import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { isAuthorized } from "@/lib/internal-auth";
import { ensureAnalyticsTables } from "@/lib/site-settings";

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await ensureAnalyticsTables();

  const [summaryRes, devicesRes, dailyRes, topPagesRes, topReferrersRes, contentRes] =
    await Promise.all([
      pool.query<{
        views_today: number;
        unique_today: number;
        views_7d: number;
        unique_7d: number;
        views_30d: number;
        unique_30d: number;
      }>(
        `SELECT
           COUNT(*) FILTER (WHERE created_at >= date_trunc('day', NOW() AT TIME ZONE 'America/Lima') AT TIME ZONE 'America/Lima')::int AS views_today,
           COUNT(DISTINCT visitor_hash) FILTER (WHERE created_at >= date_trunc('day', NOW() AT TIME ZONE 'America/Lima') AT TIME ZONE 'America/Lima')::int AS unique_today,
           COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '7 days')::int AS views_7d,
           COUNT(DISTINCT visitor_hash) FILTER (WHERE created_at >= NOW() - INTERVAL '7 days')::int AS unique_7d,
           COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days')::int AS views_30d,
           COUNT(DISTINCT visitor_hash) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days')::int AS unique_30d
         FROM page_views
         WHERE created_at >= NOW() - INTERVAL '30 days'`
      ),
      pool.query<{ device_type: string; total: number }>(
        `SELECT device_type, COUNT(*)::int AS total
         FROM page_views
         WHERE created_at >= NOW() - INTERVAL '30 days'
         GROUP BY device_type`
      ),
      pool.query<{ day: string; views: number; unique_visitors: number }>(
        `SELECT
           to_char(d.day, 'DD/MM') AS day,
           COALESCE(v.views, 0)::int AS views,
           COALESCE(v.unique_visitors, 0)::int AS unique_visitors
         FROM generate_series(
           (NOW() AT TIME ZONE 'America/Lima')::date - INTERVAL '13 days',
           (NOW() AT TIME ZONE 'America/Lima')::date,
           INTERVAL '1 day'
         ) AS d(day)
         LEFT JOIN (
           SELECT
             (created_at AT TIME ZONE 'America/Lima')::date AS day,
             COUNT(*)::int AS views,
             COUNT(DISTINCT visitor_hash)::int AS unique_visitors
           FROM page_views
           WHERE created_at >= NOW() - INTERVAL '15 days'
           GROUP BY 1
         ) v ON v.day = d.day::date
         ORDER BY d.day ASC`
      ),
      pool.query<{ path: string; views: number }>(
        `SELECT path, COUNT(*)::int AS views
         FROM page_views
         WHERE created_at >= NOW() - INTERVAL '30 days'
         GROUP BY path
         ORDER BY views DESC
         LIMIT 10`
      ),
      pool.query<{ referrer: string; views: number }>(
        `SELECT referrer_host AS referrer, COUNT(*)::int AS views
         FROM page_views
         WHERE created_at >= NOW() - INTERVAL '30 days'
         GROUP BY referrer_host
         ORDER BY views DESC
         LIMIT 8`
      ),
      pool.query<{ active_opps: number; published_guides: number }>(
        `SELECT
           (SELECT COUNT(*)::int FROM opportunities WHERE status = 'active') AS active_opps,
           (SELECT COUNT(*)::int FROM evergreen_guides WHERE status = 'published') AS published_guides`
      ),
    ]);

  const devices = { mobile: 0, desktop: 0 };
  for (const row of devicesRes.rows) {
    if (row.device_type === "mobile") devices.mobile = row.total;
    if (row.device_type === "desktop") devices.desktop = row.total;
  }

  return NextResponse.json({
    summary: summaryRes.rows[0] ?? {
      views_today: 0,
      unique_today: 0,
      views_7d: 0,
      unique_7d: 0,
      views_30d: 0,
      unique_30d: 0,
    },
    devices,
    daily: dailyRes.rows,
    topPages: topPagesRes.rows,
    topReferrers: topReferrersRes.rows,
    content: contentRes.rows[0] ?? { active_opps: 0, published_guides: 0 },
  });
}
