import { NotificationService } from '../notifications.service';
import { Server as SocketIOServer } from 'socket.io';

describe('NotificationService', () => {
  let service: NotificationService;
  let mockIo: any;

  beforeEach(() => {
    mockIo = {
      to: jest.fn().mockReturnThis(),
      emit: jest.fn(),
    };
    service = new NotificationService(mockIo as SocketIOServer);
  });

  describe('containsMention', () => {
    it('should detect username mentions', () => {
      const result = service.containsMention('@john hello', 'john', 'user-123');
      expect(result).toBe(true);
    });

    it('should detect user ID mentions', () => {
      const result = service.containsMention('Hey @user-123', 'john', 'user-123');
      expect(result).toBe(true);
    });

    it('should detect @everyone mentions', () => {
      const result = service.containsMention('@everyone important', 'john', 'user-123');
      expect(result).toBe(true);
    });

    it('should detect @here mentions', () => {
      const result = service.containsMention('@here quick question', 'john', 'user-123');
      expect(result).toBe(true);
    });

    it('should return false for no mentions', () => {
      const result = service.containsMention('hello world', 'john', 'user-123');
      expect(result).toBe(false);
    });
  });

  describe('containsKeyword', () => {
    it('should detect keywords case-insensitively', () => {
      const result = service.containsKeyword('This is URGENT', ['urgent', 'important']);
      expect(result).toBe(true);
    });

    it('should return false when no keywords match', () => {
      const result = service.containsKeyword('hello world', ['urgent', 'important']);
      expect(result).toBe(false);
    });

    it('should handle empty keyword list', () => {
      const result = service.containsKeyword('hello world', []);
      expect(result).toBe(false);
    });
  });
});
