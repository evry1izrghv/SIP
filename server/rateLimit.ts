import type {NextFunction, Request, Response} from 'express';

interface RateLimitOptions {
  bucket: string;
  limit: number;
  windowMs: number;
  now?: () => number;
}

interface RateBucket {
  count: number;
  resetAt: number;
}

const MAX_BUCKETS = 10_000;

function getClientKey(req: Request): string {
  const vercelForwarded = req.headers['x-vercel-forwarded-for'];
  const forwarded = req.headers['x-forwarded-for'];
  const realIp = req.headers['x-real-ip'];
  const header = vercelForwarded ?? forwarded ?? realIp;
  const raw = Array.isArray(header) ? header[header.length - 1] : header?.split(',').at(-1)?.trim();
  const ip = (raw || req.socket.remoteAddress || 'unknown').slice(0, 100);
  return ip || 'unknown';
}

/**
 * Best-effort per-instance limiter. For multi-instance production protection, pair this with
 * Vercel Firewall or a shared rate-limit store; serverless instances do not share this map.
 */
export function rateLimit({bucket, limit, windowMs, now = Date.now}: RateLimitOptions) {
  const buckets = new Map<string, RateBucket>();
  let requestsSinceCleanup = 0;

  return (req: Request, res: Response, next: NextFunction): void => {
    const current = now();
    const key = `${bucket}:${getClientKey(req)}`;
    let entry = buckets.get(key);

    if (!entry || current >= entry.resetAt) {
      entry = {count: 0, resetAt: current + windowMs};
      buckets.set(key, entry);
    }

    entry.count += 1;
    const remaining = Math.max(0, limit - entry.count);
    res.setHeader('RateLimit-Limit', String(limit));
    res.setHeader('RateLimit-Remaining', String(remaining));
    res.setHeader('RateLimit-Reset', String(Math.ceil(entry.resetAt / 1000)));

    if (entry.count > limit) {
      const retryAfterSeconds = Math.max(1, Math.ceil((entry.resetAt - current) / 1000));
      res.setHeader('Retry-After', String(retryAfterSeconds));
      res.setHeader('Cache-Control', 'no-store');
      res.status(429).json({
        error: 'Too many requests. Please wait a moment and try again.',
        code: 'RATE_LIMITED',
      });
      return;
    }

    requestsSinceCleanup += 1;
    if (requestsSinceCleanup >= 256 || buckets.size > MAX_BUCKETS) {
      requestsSinceCleanup = 0;
      for (const [bucketKey, value] of buckets) {
        if (value.resetAt <= current || buckets.size > MAX_BUCKETS) {
          buckets.delete(bucketKey);
        }
        if (buckets.size <= MAX_BUCKETS) break;
      }
    }

    next();
  };
}
