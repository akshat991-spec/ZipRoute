import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { connectRedis } from './redis';

import urlRoutes from './routes/url.routes';
import { startAnalyticsWorker } from './workers/analytics.worker';

const app = express();
app.use(express.json());
app.use(cors());
app.use(helmet());

app.use('/', urlRoutes);

const PORT = process.env.PORT || 5000;

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

async function startServer() {
  try {
    // Only connect if we want to run locally (will fail without docker running, but we catch it)
    await connectRedis().catch(err => console.warn('Redis not running, skipping connect'));
    startAnalyticsWorker();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server', error);
  }
}

startServer();
