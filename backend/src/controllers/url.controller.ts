import { Request, Response } from 'express';
import { UrlService } from '../services/url.service';
import { db } from '../db';
import crypto from 'crypto';

export class UrlController {
  static async shortenUrl(req: Request, res: Response): Promise<void> {
    try {
      const { originalUrl, customAlias } = req.body;
      
      if (!originalUrl) {
        res.status(400).json({ error: 'originalUrl is required' });
        return;
      }
      
      // Basic URL validation
      try {
        new URL(originalUrl);
      } catch (e) {
        res.status(400).json({ error: 'Invalid URL format' });
        return;
      }

      // TODO: extract userId from JWT token if auth is implemented
      const userId = undefined; 

      const url = await UrlService.createShortUrl(originalUrl, customAlias, userId);
      
      const baseUrl = process.env.BASE_URL || `http://localhost:${process.env.PORT || 5000}`;
      res.status(201).json({
        shortUrl: `${baseUrl}/${url.id}`,
        ...url
      });
    } catch (error: any) {
      if (error.message.includes('Custom alias')) {
         res.status(409).json({ error: error.message });
         return;
      }
      console.error(error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }

  static async redirect(req: Request, res: Response): Promise<void> {
    try {
      const { code } = req.params;
      const ipRaw = req.ip || req.socket.remoteAddress || 'unknown';
      const ip = Array.isArray(ipRaw) ? ipRaw[0] : ipRaw;
      const ipHash = crypto.createHash('sha256').update(ip as string).digest('hex');
      const userAgent = req.get('User-Agent') || 'unknown';
      const country = req.get('cf-ipcountry') || 'unknown'; // Example for Cloudflare

      const codeStr = code as string;
      const userAgentStr = userAgent as string;
      const countryStr = country as string;

      const originalUrl = await UrlService.getOriginalUrl(codeStr, ipHash, userAgentStr, countryStr);

      if (originalUrl) {
        res.redirect(301, originalUrl);
      } else {
        res.status(404).send('URL not found');
      }
    } catch (error) {
      console.error(error);
      res.status(500).send('Internal Server Error');
    }
  }

  static async getAnalytics(req: Request, res: Response): Promise<void> {
    try {
      const { code } = req.params;
      const codeStr = code as string;
      const url = await db.url.findUnique({
        where: { id: codeStr },
        include: {
          _count: {
            select: { clickEvents: true }
          }
        }
      });

      if (!url) {
        res.status(404).json({ error: 'URL not found' });
        return;
      }

      // Group clicks by date
      const clicksByDate = await db.$queryRaw`
        SELECT DATE_TRUNC('day', "timestamp") as date, COUNT(*) as count
        FROM "ClickEvent"
        WHERE "urlId" = ${codeStr}
        GROUP BY DATE_TRUNC('day', "timestamp")
        ORDER BY date ASC;
      `;

      res.json({
        url,
        totalClicks: (url as any)._count?.clickEvents || 0,
        clicksByDate
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }
}
