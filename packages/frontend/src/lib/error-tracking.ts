export interface ErrorReport {
  message: string;
  stack?: string;
  componentStack?: string;
  url: string;
  userAgent: string;
  timestamp: number;
  severity: 'error' | 'warning' | 'info';
  context?: Record<string, any>;
}

class ErrorTracker {
  private endpoint: string;
  private errors: ErrorReport[] = [];
  private maxErrors = 50;

  constructor() {
    // Use the API URL from environment, fallback to localhost
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
    this.endpoint = `${apiUrl}/metrics/errors`;
    this.initGlobalHandlers();
  }

  private initGlobalHandlers() {
    // Handle uncaught errors
    window.addEventListener('error', (event) => {
      this.captureError({
        message: event.message,
        stack: event.error?.stack,
        url: window.location.href,
        userAgent: navigator.userAgent,
        timestamp: Date.now(),
        severity: 'error',
        context: {
          filename: event.filename,
          lineno: event.lineno,
          colno: event.colno,
        },
      });
    });

    // Handle unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      this.captureError({
        message: `Unhandled Promise Rejection: ${event.reason}`,
        stack: event.reason?.stack,
        url: window.location.href,
        userAgent: navigator.userAgent,
        timestamp: Date.now(),
        severity: 'error',
        context: {
          reason: event.reason,
        },
      });
    });
  }

  public captureError(error: ErrorReport) {
    console.error('[Error Tracker]', error);

    this.errors.push(error);

    // Keep only last N errors in memory
    if (this.errors.length > this.maxErrors) {
      this.errors.shift();
    }

    // Send immediately for errors
    if (error.severity === 'error') {
      this.sendError(error);
    }
  }

  public captureException(error: Error, context?: Record<string, any>) {
    this.captureError({
      message: error.message,
      stack: error.stack,
      url: window.location.href,
      userAgent: navigator.userAgent,
      timestamp: Date.now(),
      severity: 'error',
      context,
    });
  }

  public captureMessage(message: string, severity: 'error' | 'warning' | 'info' = 'info', context?: Record<string, any>) {
    this.captureError({
      message,
      url: window.location.href,
      userAgent: navigator.userAgent,
      timestamp: Date.now(),
      severity,
      context,
    });
  }

  private async sendError(error: ErrorReport) {
    try {
      await fetch(this.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(error),
      });
    } catch (err) {
      console.error('[Error Tracker] Failed to send error:', err);
    }
  }

  public getErrors(): ErrorReport[] {
    return [...this.errors];
  }

  public clearErrors() {
    this.errors = [];
  }
}

export const errorTracker = new ErrorTracker();
