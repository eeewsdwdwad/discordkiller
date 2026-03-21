import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import {
  setActivity,
  clearActivity,
  getUserActivity,
  getActivityHistory,
  connectSpotify,
  disconnectSpotify,
  getSpotifyStatus,
  spotifyCallback
} from './activities.controller.js';

const router = Router();

// Activity routes
router.post('/activities', authenticate, setActivity);
router.delete('/activities', authenticate, clearActivity);
router.get('/activities/history', authenticate, getActivityHistory);
router.get('/users/:userId/activity', authenticate, getUserActivity);

// Spotify routes
router.get('/activities/spotify/auth', authenticate, (req, res) => {
  const redirectUri = `${process.env.BACKEND_URL}/api/activities/spotify/callback`;
  const authUrl = `https://accounts.spotify.com/authorize?client_id=${process.env.SPOTIFY_CLIENT_ID}&response_type=code&redirect_uri=${encodeURIComponent(redirectUri)}&scope=user-read-currently-playing user-read-playback-state`;
  res.json({ authUrl });
});
router.get('/activities/spotify/callback', spotifyCallback);
router.post('/activities/spotify/connect', authenticate, connectSpotify);
router.delete('/activities/spotify/disconnect', authenticate, disconnectSpotify);
router.get('/activities/spotify/status', authenticate, getSpotifyStatus);

export default router;
