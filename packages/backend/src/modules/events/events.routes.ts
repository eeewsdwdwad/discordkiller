import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import * as eventsController from './events.controller.js';

const router = Router();

// Server events routes
router.post('/servers/:id/events', authenticate, eventsController.createEvent);
router.get('/servers/:id/events', authenticate, eventsController.getServerEvents);

// Individual event routes
router.get('/events/:id', authenticate, eventsController.getEvent);
router.patch('/events/:id', authenticate, eventsController.updateEvent);
router.delete('/events/:id', authenticate, eventsController.deleteEvent);

// RSVP routes
router.post('/events/:id/rsvp', authenticate, eventsController.rsvpToEvent);
router.get('/events/:id/rsvps', authenticate, eventsController.getEventRSVPs);

export default router;
