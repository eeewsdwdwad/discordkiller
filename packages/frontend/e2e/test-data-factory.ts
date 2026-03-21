/**
 * Test Data Factory
 * Provides consistent test data generation for E2E tests
 */

export class TestDataFactory {
  private static counter = 0;

  /**
   * Generate unique test user data
   */
  static createUser() {
    const timestamp = Date.now();
    const id = ++this.counter;

    return {
      email: `test-user-${timestamp}-${id}@example.com`,
      username: `testuser${timestamp}${id}`,
      password: 'TestPassword123!',
      displayName: `Test User ${id}`,
    };
  }

  /**
   * Generate unique server data
   */
  static createServer() {
    const timestamp = Date.now();
    const id = ++this.counter;

    return {
      name: `Test Server ${id}`,
      description: `Test server created at ${new Date(timestamp).toISOString()}`,
    };
  }

  /**
   * Generate unique channel data
   */
  static createChannel(type: 'TEXT' | 'VOICE' = 'TEXT') {
    const timestamp = Date.now();
    const id = ++this.counter;

    return {
      name: `test-channel-${id}`,
      type,
      description: `Test ${type} channel ${id}`,
    };
  }

  /**
   * Generate message content
   */
  static createMessage() {
    const timestamp = Date.now();
    const id = ++this.counter;

    return {
      content: `Test message ${id} sent at ${timestamp}`,
      timestamp,
    };
  }

  /**
   * Generate multiple users
   */
  static createUsers(count: number) {
    return Array.from({ length: count }, () => this.createUser());
  }

  /**
   * Generate multiple servers
   */
  static createServers(count: number) {
    return Array.from({ length: count }, () => this.createServer());
  }

  /**
   * Generate multiple channels
   */
  static createChannels(count: number, type: 'TEXT' | 'VOICE' = 'TEXT') {
    return Array.from({ length: count }, () => this.createChannel(type));
  }

  /**
   * Generate multiple messages
   */
  static createMessages(count: number) {
    return Array.from({ length: count }, () => this.createMessage());
  }

  /**
   * Reset counter (useful for test isolation)
   */
  static reset() {
    this.counter = 0;
  }

  /**
   * Generate random string
   */
  static randomString(length: number = 10): string {
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  /**
   * Generate random number in range
   */
  static randomNumber(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  /**
   * Generate random email
   */
  static randomEmail(): string {
    return `${this.randomString()}@${this.randomString(5)}.com`;
  }

  /**
   * Generate realistic message content
   */
  static realisticMessage(): string {
    const messages = [
      'Hey everyone! How are you doing?',
      'Just finished working on the new feature',
      'Anyone up for a quick call?',
      'Check out this cool article I found',
      'Great work on the last sprint!',
      'Let me know if you need any help',
      'Thanks for the update!',
      'Looking forward to the meeting',
      'This is really helpful, thanks!',
      'Can someone review my PR?',
    ];
    return messages[this.randomNumber(0, messages.length - 1)];
  }
}
