import { Server as SocketIOServer, Socket } from 'socket.io';
import { websocketConnectionsActive, websocketMessagesTotal } from '../utils/metrics.js';
import { logger } from '../utils/logger.js';

interface PerformanceMetrics {
  messageLatency: Map<string, number>;
  eventCounts: Map<string, number>;
}

export class WebSocketPerformanceMonitor {
  private metrics: Map<string, PerformanceMetrics> = new Map();

  constructor(private io: SocketIOServer) {
    this.setupMonitoring();
  }

  private setupMonitoring() {
    this.io.on('connection', (socket: Socket) => {
      websocketConnectionsActive.inc();

      const socketMetrics: PerformanceMetrics = {
        messageLatency: new Map(),
        eventCounts: new Map(),
      };

      this.metrics.set(socket.id, socketMetrics);

      // Track all outgoing messages
      socket.onAny((event, ...args) => {
        websocketMessagesTotal.inc({ event, direction: 'incoming' });

        const count = socketMetrics.eventCounts.get(event) || 0;
        socketMetrics.eventCounts.set(event, count + 1);
      });

      // Track message latency for specific events
      socket.on('message:send', (data) => {
        const startTime = Date.now();
        socketMetrics.messageLatency.set(data.id || 'unknown', startTime);
      });

      socket.on('message:ack', (data) => {
        const startTime = socketMetrics.messageLatency.get(data.id);
        if (startTime) {
          const latency = Date.now() - startTime;
          logger.debug('Message latency', { messageId: data.id, latency });
          socketMetrics.messageLatency.delete(data.id);
        }
      });

      socket.on('disconnect', () => {
        websocketConnectionsActive.dec();
        this.metrics.delete(socket.id);
      });
    });

    // Track outgoing messages
    this.io.use((socket, next) => {
      const originalEmit = socket.emit.bind(socket);
      socket.emit = function (event: string, ...args: any[]) {
        websocketMessagesTotal.inc({ event, direction: 'outgoing' });
        return originalEmit(event, ...args);
      };
      next();
    });
  }

  public getMetrics(socketId: string): PerformanceMetrics | undefined {
    return this.metrics.get(socketId);
  }

  public getAllMetrics(): Map<string, PerformanceMetrics> {
    return this.metrics;
  }
}
