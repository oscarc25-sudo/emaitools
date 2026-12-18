import { sql } from "@/lib/db";

export function clientIp(request: Request): string {
  const real = request.headers.get("x-real-ip")?.trim();
  if (real) return real.slice(0, 64);
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded) return forwarded.slice(0, 64);
  return "unknown";
}

/** Returns true when this IP is over the hourly cap. Counts the current request. */
export async function overLimit(request: Request, bucket: string, max: number): Promise<boolean> {
  const ip = clientIp(request);
  const rows = await sql<{ hits: number }>(
    `insert into rate_limits (bucket, ip, window_start, hits)
     values ($1, $2, date_trunc('hour', now()), 1)
     on conflict (bucket, ip, window_start)
     do update set hits = rate_limits.hits + 1
     returning hits`,
    [bucket, ip],
  );
  const hits = Number(rows[0]?.hits ?? max + 1);
  if (hits === 1) {
    await sql(`delete from rate_limits where window_start < now() - interval '2 days'`).catch(() => undefined);
  }
  return hits > max;
}
