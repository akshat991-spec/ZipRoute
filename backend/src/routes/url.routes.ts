import { Router } from 'express';
import { UrlController } from '../controllers/url.controller';

const router = Router();

router.post('/api/shorten', UrlController.shortenUrl);
router.get('/api/analytics/:code', UrlController.getAnalytics);
router.get('/:code', UrlController.redirect);

export default router;
