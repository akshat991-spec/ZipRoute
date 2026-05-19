import { db } from '../db';
import { redis } from '../redis';
import { generateShortCode } from '../base62';

export class UrlService {
  static async createShortUrl(originalUrl: string, customAlias?: string, userId?: string) {
    // 1. Check custom alias if provided
    if (customAlias) {
      const existing = await db.url.findUnique({ where: { id: customAlias } });
      if (existing) {
        throw new Error('Custom alias is already in use.');
      }
    }

    // 2. Generate short code (retry on collision if not custom)
    let shortCode = customAlias;
    if (!shortCode) {
      let isUnique = false;
      let attempts = 0;
      while (!isUnique && attempts < 5) {
        shortCode = generateShortCode();
        const existing = await db.url.findUnique({ where: { id: shortCode } });
        if (!existing) {
          isUnique = true;
        }
        attempts++;
      }
      if (!isUnique) throw new Error('Failed to generate unique short code. Try again.');
    }

    // 3. Save to database
    const url = await db.url.create({
      data: {
        id: shortCode!,
        originalUrl,
        customAlias,
        userId: userId || null,
      }
    });

    // 4. Cache in Redis
    if (redis.isOpen) {
      await redis.set(`url:${url.id}`, url.originalUrl, {
        EX: 86400, // 24 hours
      });
    }

    return url;
  }

  static async getOriginalUrl(shortCode: string, ipHash?: string, userAgent?: string, country?: string) {
    let originalUrl: string | null = null;

    // 1. Try Redis cache
    if (redis.isOpen) {
      originalUrl = await redis.get(`url:${shortCode}`);
    }

    // 2. Fallback to DB
    if (!originalUrl) {
      const urlRecord = await db.url.findUnique({ where: { id: shortCode } });
      if (urlRecord) {
        originalUrl = urlRecord.originalUrl;
        
        // Repopulate cache
        if (redis.isOpen) {
          await redis.set(`url:${shortCode}`, originalUrl, { EX: 86400 });
        }
      }
    }

    if (!originalUrl) return null;

    // 3. Analytics (Asynchronous queue to Redis)
    if (redis.isOpen) {
      const event = {
        urlId: shortCode,
        timestamp: new Date().toISOString(),
        ipHash: ipHash || 'unknown',
        userAgent: userAgent || 'unknown',
        country: country || 'unknown'
      };
      // Push to a Redis list for a background worker to consume
      await redis.lPush('analytics:click_events', JSON.stringify(event));
    } else {
      // Direct DB insert if Redis is down (fallback)
      await db.clickEvent.create({
        data: {
          urlId: shortCode,
          ipHash,
          userAgent,
          country
        }
      });
    }

    return originalUrl;
  }
}
