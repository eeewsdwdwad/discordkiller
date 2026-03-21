import { describe, it, expect, vi } from 'vitest';
import { SpotifyService } from '../spotify.service';
import prisma from '../../../config/database';
import { Server as SocketServer } from 'socket.io';

vi.mock('../../../config/database');

describe('SpotifyService', () => {
  let service: SpotifyService;
  let mockIo: SocketServer;

  beforeEach(() => {
    mockIo = {
      emit: vi.fn()
    } as any;
    service = new SpotifyService(mockIo);
  });

  describe('startPolling', () => {
    it('should start polling with specified interval', () => {
      vi.useFakeTimers();
      service.startPolling(5000);

      expect(service['pollInterval']).toBeDefined();

      vi.useRealTimers();
      service.stopPolling();
    });

    it('should not start multiple polling intervals', () => {
      service.startPolling(5000);
      const firstInterval = service['pollInterval'];

      service.startPolling(5000);
      const secondInterval = service['pollInterval'];

      expect(firstInterval).toBe(secondInterval);
      service.stopPolling();
    });
  });

  describe('stopPolling', () => {
    it('should stop polling', () => {
      service.startPolling(5000);
      expect(service['pollInterval']).toBeDefined();

      service.stopPolling();
      expect(service['pollInterval']).toBeNull();
    });
  });

  describe('getAuthUrl', () => {
    it('should generate correct Spotify auth URL', () => {
      process.env.SPOTIFY_CLIENT_ID = 'test-client-id';
      const redirectUri = 'http://localhost:3000/callback';

      const url = SpotifyService.getAuthUrl(redirectUri);

      expect(url).toContain('https://accounts.spotify.com/authorize');
      expect(url).toContain('client_id=test-client-id');
      expect(url).toContain('redirect_uri=');
      expect(url).toContain('user-read-currently-playing');
    });

    it('should throw error if client ID not configured', () => {
      delete process.env.SPOTIFY_CLIENT_ID;

      expect(() => {
        SpotifyService.getAuthUrl('http://localhost:3000/callback');
      }).toThrow('Spotify client ID not configured');
    });
  });
});
