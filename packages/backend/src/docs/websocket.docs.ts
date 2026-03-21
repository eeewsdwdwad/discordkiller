/**
 * @swagger
 * /socket.io:
 *   get:
 *     summary: WebSocket Connection
 *     description: |
 *       Establish a WebSocket connection for real-time communication.
 *
 *       ## Connection
 *       Connect to the WebSocket server using Socket.IO client:
 *       ```javascript
 *       import io from 'socket.io-client';
 *
 *       const socket = io('http://localhost:3000', {
 *         auth: {
 *           token: 'your-jwt-token'
 *         }
 *       });
 *       ```
 *
 *       ## Authentication
 *       Authentication is required. Pass JWT token in the auth object during connection.
 *
 *       ## Events
 *
 *       ### Client → Server Events
 *
 *       #### join_channel
 *       Join a channel to receive messages
 *       ```javascript
 *       socket.emit('join_channel', { channelId: 'channel-uuid' });
 *       ```
 *
 *       #### leave_channel
 *       Leave a channel
 *       ```javascript
 *       socket.emit('leave_channel', { channelId: 'channel-uuid' });
 *       ```
 *
 *       #### typing_start
 *       Indicate user is typing
 *       ```javascript
 *       socket.emit('typing_start', { channelId: 'channel-uuid' });
 *       ```
 *
 *       #### typing_stop
 *       Indicate user stopped typing
 *       ```javascript
 *       socket.emit('typing_stop', { channelId: 'channel-uuid' });
 *       ```
 *
 *       #### voice_state_update
 *       Update voice channel state
 *       ```javascript
 *       socket.emit('voice_state_update', {
 *         channelId: 'channel-uuid',
 *         muted: false,
 *         deafened: false
 *       });
 *       ```
 *
 *       #### presence_update
 *       Update user presence/status
 *       ```javascript
 *       socket.emit('presence_update', {
 *         status: 'ONLINE',
 *         customStatus: 'Working on something cool'
 *       });
 *       ```
 *
 *       ### Server → Client Events
 *
 *       #### message_create
 *       New message received
 *       ```javascript
 *       socket.on('message_create', (message) => {
 *         console.log('New message:', message);
 *       });
 *       ```
 *
 *       #### message_update
 *       Message was edited
 *       ```javascript
 *       socket.on('message_update', (message) => {
 *         console.log('Message updated:', message);
 *       });
 *       ```
 *
 *       #### message_delete
 *       Message was deleted
 *       ```javascript
 *       socket.on('message_delete', ({ messageId, channelId }) => {
 *         console.log('Message deleted:', messageId);
 *       });
 *       ```
 *
 *       #### reaction_add
 *       Reaction added to message
 *       ```javascript
 *       socket.on('reaction_add', (reaction) => {
 *         console.log('Reaction added:', reaction);
 *       });
 *       ```
 *
 *       #### reaction_remove
 *       Reaction removed from message
 *       ```javascript
 *       socket.on('reaction_remove', ({ reactionId, messageId }) => {
 *         console.log('Reaction removed');
 *       });
 *       ```
 *
 *       #### typing
 *       User is typing in channel
 *       ```javascript
 *       socket.on('typing', ({ userId, channelId, username }) => {
 *         console.log(`${username} is typing...`);
 *       });
 *       ```
 *
 *       #### presence_update
 *       User presence/status changed
 *       ```javascript
 *       socket.on('presence_update', ({ userId, status, customStatus }) => {
 *         console.log('User status updated:', status);
 *       });
 *       ```
 *
 *       #### notification
 *       New notification received
 *       ```javascript
 *       socket.on('notification', (notification) => {
 *         console.log('New notification:', notification);
 *       });
 *       ```
 *
 *       #### voice_state_update
 *       Voice channel state changed
 *       ```javascript
 *       socket.on('voice_state_update', (voiceState) => {
 *         console.log('Voice state updated:', voiceState);
 *       });
 *       ```
 *
 *       #### server_update
 *       Server settings updated
 *       ```javascript
 *       socket.on('server_update', (server) => {
 *         console.log('Server updated:', server);
 *       });
 *       ```
 *
 *       #### channel_create
 *       New channel created
 *       ```javascript
 *       socket.on('channel_create', (channel) => {
 *         console.log('Channel created:', channel);
 *       });
 *       ```
 *
 *       #### channel_update
 *       Channel updated
 *       ```javascript
 *       socket.on('channel_update', (channel) => {
 *         console.log('Channel updated:', channel);
 *       });
 *       ```
 *
 *       #### channel_delete
 *       Channel deleted
 *       ```javascript
 *       socket.on('channel_delete', ({ channelId, serverId }) => {
 *         console.log('Channel deleted:', channelId);
 *       });
 *       ```
 *
 *       ## Error Handling
 *       ```javascript
 *       socket.on('error', (error) => {
 *         console.error('Socket error:', error);
 *       });
 *
 *       socket.on('connect_error', (error) => {
 *         console.error('Connection error:', error);
 *       });
 *       ```
 *
 *       ## Disconnection
 *       ```javascript
 *       socket.on('disconnect', (reason) => {
 *         console.log('Disconnected:', reason);
 *       });
 *       ```
 *     tags:
 *       - WebSocket
 */

export {};
