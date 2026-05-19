import { redis } from '../redis';
import { db } from '../db';

const BATCH_SIZE = 50;
const POLLING_INTERVAL = 5000; // 5 seconds

export async function startAnalyticsWorker() {
  console.log('Started Analytics Worker');
  
  setInterval(async () => {
    if (!redis.isOpen) return;

    try {
      const events: any[] = [];
      // Pop up to BATCH_SIZE items from the list
      for (let i = 0; i < BATCH_SIZE; i++) {
        const item = await redis.rPop('analytics:click_events');
        if (!item) break;
        events.push(JSON.parse(item));
      }

      if (events.length > 0) {
        await db.clickEvent.createMany({
          data: events.map(e => ({
            urlId: e.urlId,
            timestamp: new Date(e.timestamp),
            ipHash: e.ipHash,
            userAgent: e.userAgent,
            country: e.country,
          }))
        });
        console.log(`Processed ${events.length} click events`);
      }
    } catch (error) {
      console.error('Error in analytics worker:', error);
    }
  }, POLLING_INTERVAL);
}
