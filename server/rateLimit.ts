import type {NextFunction, Request, Response} from 'express';

type Bucket = {count: number; resetAt: number};
const buckets = new Map<string, Bucket>();

function prune(now: number) {
  if (buckets.size < 5000) return;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

/**
 * محدودکنندهٔ ساده و درون‌حافظه‌ای برای محافظت از API عمومی.
 * برای اجرای چندنمونه‌ای پشت لودبالانسر، این را با یک store مشترک
 * (Redis) جایگزین کنید. محدودیت اصلی علیه اسپم است، نه جایگزین WAF.
 */
export function rateLimit(options: {scope: string; windowMs: number; max: number}) {
  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    prune(now);

    const key = `${options.scope}:${req.ip ?? 'unknown'}`;
    const current = buckets.get(key);
    const bucket =
      !current || current.resetAt <= now
        ? {count: 0, resetAt: now + options.windowMs}
        : current;

    bucket.count += 1;
    buckets.set(key, bucket);

    if (bucket.count > options.max) {
      const retryAfter = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfter));
      return res.status(429).json({
        error: 'یه کم زیادی سریع شدی! چند دقیقهٔ دیگه دوباره امتحان کن.',
      });
    }

    next();
  };
}
