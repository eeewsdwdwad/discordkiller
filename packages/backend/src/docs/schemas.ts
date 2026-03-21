/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *           description: Unique user identifier
 *         username:
 *           type: string
 *           description: User's username
 *         email:
 *           type: string
 *           format: email
 *           description: User's email address
 *         displayName:
 *           type: string
 *           nullable: true
 *           description: User's display name
 *         avatar:
 *           type: string
 *           nullable: true
 *           description: URL to user's avatar image
 *         banner:
 *           type: string
 *           nullable: true
 *           description: URL to user's profile banner
 *         bio:
 *           type: string
 *           nullable: true
 *           description: User's biography
 *         status:
 *           type: string
 *           enum: [ONLINE, IDLE, DND, INVISIBLE]
 *           description: User's current status
 *         customStatus:
 *           type: string
 *           nullable: true
 *           description: Custom status message
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *       example:
 *         id: "123e4567-e89b-12d3-a456-426614174000"
 *         username: "johndoe"
 *         email: "john@example.com"
 *         displayName: "John Doe"
 *         status: "ONLINE"
 *
 *     Server:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         name:
 *           type: string
 *           description: Server name
 *         description:
 *           type: string
 *           nullable: true
 *         icon:
 *           type: string
 *           nullable: true
 *           description: URL to server icon
 *         banner:
 *           type: string
 *           nullable: true
 *         ownerId:
 *           type: string
 *           format: uuid
 *         isPublic:
 *           type: boolean
 *           description: Whether server is publicly discoverable
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *       example:
 *         id: "123e4567-e89b-12d3-a456-426614174001"
 *         name: "My Awesome Server"
 *         description: "A place for awesome people"
 *         isPublic: true
 *
 *     Channel:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         name:
 *           type: string
 *         type:
 *           type: string
 *           enum: [TEXT, VOICE, ANNOUNCEMENT, FORUM]
 *         serverId:
 *           type: string
 *           format: uuid
 *         categoryId:
 *           type: string
 *           format: uuid
 *           nullable: true
 *         position:
 *           type: integer
 *         topic:
 *           type: string
 *           nullable: true
 *         isPrivate:
 *           type: boolean
 *         slowMode:
 *           type: integer
 *           description: Slow mode delay in seconds
 *         createdAt:
 *           type: string
 *           format: date-time
 *       example:
 *         id: "123e4567-e89b-12d3-a456-426614174002"
 *         name: "general"
 *         type: "TEXT"
 *         serverId: "123e4567-e89b-12d3-a456-426614174001"
 *
 *     Message:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         content:
 *           type: string
 *         channelId:
 *           type: string
 *           format: uuid
 *         authorId:
 *           type: string
 *           format: uuid
 *         parentId:
 *           type: string
 *           format: uuid
 *           nullable: true
 *           description: Parent message ID for replies
 *         edited:
 *           type: boolean
 *         pinned:
 *           type: boolean
 *         encrypted:
 *           type: boolean
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *       example:
 *         id: "123e4567-e89b-12d3-a456-426614174003"
 *         content: "Hello, world!"
 *         channelId: "123e4567-e89b-12d3-a456-426614174002"
 *         authorId: "123e4567-e89b-12d3-a456-426614174000"
 *
 *     Thread:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         name:
 *           type: string
 *         channelId:
 *           type: string
 *           format: uuid
 *         messageId:
 *           type: string
 *           format: uuid
 *         ownerId:
 *           type: string
 *           format: uuid
 *         archived:
 *           type: boolean
 *         locked:
 *           type: boolean
 *         createdAt:
 *           type: string
 *           format: date-time
 *
 *     Reaction:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         emoji:
 *           type: string
 *         messageId:
 *           type: string
 *           format: uuid
 *         userId:
 *           type: string
 *           format: uuid
 *         createdAt:
 *           type: string
 *           format: date-time
 *
 *     Invite:
 *       type: object
 *       properties:
 *         code:
 *           type: string
 *         serverId:
 *           type: string
 *           format: uuid
 *         inviterId:
 *           type: string
 *           format: uuid
 *         maxUses:
 *           type: integer
 *           nullable: true
 *         uses:
 *           type: integer
 *         expiresAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         createdAt:
 *           type: string
 *           format: date-time
 *
 *     Notification:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         type:
 *           type: string
 *           enum: [MESSAGE, MENTION, FRIEND_REQUEST, SERVER_INVITE]
 *         userId:
 *           type: string
 *           format: uuid
 *         read:
 *           type: boolean
 *         data:
 *           type: object
 *         createdAt:
 *           type: string
 *           format: date-time
 *
 *     AuthResponse:
 *       type: object
 *       properties:
 *         user:
 *           $ref: '#/components/schemas/User'
 *         token:
 *           type: string
 *           description: JWT access token
 *         refreshToken:
 *           type: string
 *           description: JWT refresh token
 *       example:
 *         token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *         refreshToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *
 *     Error:
 *       type: object
 *       properties:
 *         error:
 *           type: string
 *           description: Error message
 *       example:
 *         error: "An error occurred"
 */

export {};
