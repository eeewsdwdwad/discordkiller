import { Router, Request, Response } from 'express';
import { register } from '../utils/metrics.js';
import { logger } from '../utils/logger.js';

const router = Router();

// Metrics endpoint for Prometheus
router.get('/', async (req: Request, res: Response) => {
  try {
    res.set('Content-Type', register.contentType);
    const metrics = await register.metrics();
    res.end(metrics);
  } catch (error) {
    res.status(500).end(error);
  }
});

// Frontend performance metrics endpoint
router.post('/frontend', async (req: Request, res: Response) => {
  try {
    const { webVitals, customMetrics, userAgent, url, timestamp } = req.body;

    logger.info('Frontend metrics received', {
      webVitals: webVitals?.length || 0,
      customMetrics: customMetrics?.length || 0,
      url,
      timestamp,
    });

    if (webVitals && Array.isArray(webVitals)) {
      webVitals.forEach((metric: any) => {
        logger.debug('Web Vital', {
          name: metric.name,
          value: metric.value,
          rating: metric.rating,
        });
      });
    }

    if (customMetrics && Array.isArray(customMetrics)) {
      customMetrics.forEach((metric: any) => {
        logger.debug('Custom Metric', {
          name: metric.name,
          value: metric.value,
          metadata: metric.metadata,
        });
      });
    }

    res.status(200).json({ success: true });
  } catch (error) {
    logger.error('Error processing frontend metrics', { error });
    res.status(500).json({ error: 'Failed to process metrics' });
  }
});

// Frontend error tracking endpoint
router.post('/errors', async (req: Request, res: Response) => {
  try {
    const { message, stack, componentStack, url, userAgent, timestamp, severity, context } = req.body;

    logger.error('Frontend error', {
      message,
      stack,
      componentStack,
      url,
      userAgent,
      timestamp,
      severity,
      context,
    });

    res.status(200).json({ success: true });
  } catch (error) {
    logger.error('Error processing frontend error', { error });
    res.status(500).json({ error: 'Failed to process error' });
  }
});

// Health check for metrics endpoint
router.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'ok', service: 'metrics' });
});

export default router;
