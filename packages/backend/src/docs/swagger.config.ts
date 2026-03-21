import { Options } from 'swagger-jsdoc';

export const swaggerOptions: Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'NEXUS API',
      version: '1.0.0',
      description: 'NEXUS Communication Platform API - A modern, secure, and feature-rich communication platform',
      contact: {
        name: 'NEXUS Support',
        email: 'support@nexus.com',
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT',
      },
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development server',
      },
      {
        url: 'https://api.nexus.com',
        description: 'Production server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your JWT token in the format: Bearer <token>',
        },
      },
      responses: {
        UnauthorizedError: {
          description: 'Access token is missing or invalid',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  error: {
                    type: 'string',
                    example: 'Unauthorized',
                  },
                },
              },
            },
          },
        },
        ForbiddenError: {
          description: 'User does not have permission to perform this action',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  error: {
                    type: 'string',
                    example: 'Forbidden',
                  },
                },
              },
            },
          },
        },
        NotFoundError: {
          description: 'Resource not found',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  error: {
                    type: 'string',
                    example: 'Not found',
                  },
                },
              },
            },
          },
        },
        ValidationError: {
          description: 'Validation error',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  error: {
                    type: 'string',
                    example: 'Validation failed',
                  },
                  details: {
                    type: 'array',
                    items: {
                      type: 'object',
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    tags: [
      {
        name: 'Authentication',
        description: 'User authentication and authorization endpoints',
      },
      {
        name: '2FA',
        description: 'Two-factor authentication management',
      },
      {
        name: 'Users',
        description: 'User profile and account management',
      },
      {
        name: 'Servers',
        description: 'Server creation and management',
      },
      {
        name: 'Channels',
        description: 'Channel management within servers',
      },
      {
        name: 'Messages',
        description: 'Message sending and management',
      },
      {
        name: 'Reactions',
        description: 'Message reactions',
      },
      {
        name: 'Threads',
        description: 'Thread management',
      },
      {
        name: 'Forums',
        description: 'Forum channels and posts',
      },
      {
        name: 'Friends',
        description: 'Friend requests and management',
      },
      {
        name: 'Notifications',
        description: 'User notifications',
      },
      {
        name: 'Voice',
        description: 'Voice channel management',
      },
      {
        name: 'Files',
        description: 'File upload and management',
      },
      {
        name: 'Automod',
        description: 'Automatic moderation rules',
      },
      {
        name: 'Encryption',
        description: 'End-to-end encryption key management',
      },
      {
        name: 'Discovery',
        description: 'Server discovery',
      },
      {
        name: 'Subscriptions',
        description: 'Premium subscriptions and billing',
      },
    ],
  },
  apis: [
    './src/modules/**/*.routes.ts',
    './src/docs/schemas.ts',
    './src/docs/websocket.docs.ts',
  ],
};
