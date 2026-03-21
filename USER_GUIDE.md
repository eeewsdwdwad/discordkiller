# NEXUS User Guide

Complete guide to using NEXUS for communication and browser profile management.

---

## 🚀 Getting Started

### Creating an Account

1. Navigate to http://localhost:5173/register
2. Enter your email address
3. Choose a unique username (3-32 characters)
4. Create a strong password (minimum 8 characters)
5. Click "Register"
6. You'll be automatically logged in

### Logging In

1. Navigate to http://localhost:5173/login
2. Enter your email and password
3. Click "Login"
4. You'll be redirected to the main application

### First Time Setup

After logging in for the first time:
1. Set up your profile (avatar, bio, status)
2. Create your first server or join one via invite
3. Explore the interface and features

---

## 👤 User Profile Management

### Updating Your Profile

1. Click your avatar in the bottom left corner
2. Select "Profile Settings"
3. Update your information:
   - Username
   - Avatar (upload image)
   - Bio/description
   - Status message
4. Click "Save Changes"

### Changing Your Status

1. Click your avatar
2. Select a status:
   - 🟢 **Online**: Available and active
   - 🟡 **Away**: Temporarily unavailable
   - 🔴 **DND**: Do Not Disturb
   - ⚫ **Offline**: Appear offline
3. Optionally add a custom status message

### Uploading an Avatar

1. Go to Profile Settings
2. Click on your current avatar or "Upload Avatar"
3. Select an image file (JPG, PNG, GIF)
4. Maximum file size: 5MB
5. Image will be automatically resized

---

## 🏢 Server Management

### Creating a Server

1. Click the "+" button in the server list (left sidebar)
2. Enter a server name
3. Optionally upload a server icon
4. Click "Create Server"
5. A default "general" channel will be created automatically

### Joining a Server

1. Obtain an invite link from a server member
2. Click the invite link or paste it in your browser
3. Review the server information
4. Click "Join Server"
5. You'll be added as a Member

### Server Settings (Owner/Admin)

1. Right-click on the server icon
2. Select "Server Settings"
3. Available options:
   - Change server name
   - Update server icon
   - Manage members
   - Manage channels
   - Create invites
   - Delete server (owner only)

### Managing Server Members

1. Open Server Settings
2. Go to "Members" tab
3. View all server members
4. Actions (Admin/Owner):
   - Change member roles
   - Kick members
   - View member join dates

### Leaving a Server

1. Right-click on the server icon
2. Select "Leave Server"
3. Confirm your action
4. You'll be removed from the server

---

## 💬 Channels & Messaging

### Creating a Channel

1. Click the "+" button next to "TEXT CHANNELS" or "VOICE CHANNELS"
2. Enter a channel name (lowercase with hyphens)
3. Select channel type (Text or Voice)
4. Click "Create Channel"

**Permissions Required**: Manage Channels (Admin/Owner)

### Sending Messages

1. Select a text channel
2. Type your message in the input box at the bottom
3. Press Enter or click the send button
4. Your message will appear instantly

**Message Features**:
- Mention users: Type `@username`
- Mention channels: Type `#channel-name`
- Format text: Use markdown syntax
- Code blocks: Wrap in triple backticks
- Emojis: Use standard emoji keyboard

### Editing Messages

1. Hover over your message
2. Click the edit icon (pencil)
3. Modify your message
4. Press Enter to save
5. An "edited" indicator will appear

### Deleting Messages

1. Hover over your message
2. Click the delete icon (trash)
3. Confirm deletion
4. Message will be removed for everyone

**Note**: Admins can edit/delete any message

### Message History

- Scroll up to load older messages
- Messages load in batches of 50
- Infinite scroll automatically loads more
- Jump to latest message button appears when scrolled up

### Typing Indicators

- Start typing to show others you're composing
- Indicator disappears after 5 seconds of inactivity
- See who else is typing in real-time

---

## 🎤 Voice Channels

### Joining a Voice Channel

1. Click on a voice channel name
2. Your browser will request microphone permission (first time)
3. Grant permission
4. You'll be connected to the voice channel
5. Your name will appear in the voice channel member list

### Voice Controls

**Mute/Unmute**
- Click the microphone icon
- Keyboard shortcut: Ctrl+Shift+M
- Red icon indicates muted

**Deafen**
- Click the headphone icon
- Mutes your mic and disables incoming audio
- Useful for focusing on other tasks

**Disconnect**
- Click the disconnect icon
- Or click the voice channel name again
- You'll leave the voice channel

### Voice Settings

1. Click the settings icon in voice controls
2. Adjust:
   - Input device (microphone)
   - Output device (speakers/headphones)
   - Input volume
   - Output volume
   - Noise suppression
   - Echo cancellation

---

## 🔗 Server Invites

### Creating an Invite

1. Right-click on the server icon
2. Select "Invite People"
3. Configure invite settings:
   - Expiration time (never, 30min, 1hr, 6hr, 12hr, 1day, 7days)
   - Maximum uses (unlimited or specific number)
4. Click "Generate Invite"
5. Copy the invite link

### Sharing an Invite

- Copy the invite link
- Share via email, chat, or social media
- Recipients can click the link to join

### Managing Invites

1. Go to Server Settings
2. Select "Invites" tab
3. View all active invites
4. See invite statistics (uses, creator, expiration)
5. Delete/revoke invites as needed

---

## 🌐 Browser Profile Management

### Creating a Profile

1. Navigate to the Profiles section
2. Click "Create Profile"
3. Enter profile details:
   - Profile name
   - Notes (optional)
   - Select a group (optional)
   - Add tags (optional)
4. Choose a platform preset or customize fingerprint
5. Click "Create"

### Platform Presets

Quick setup with realistic fingerprints:

**Windows 10**
- Chrome on Windows 10
- Common screen resolutions
- Typical hardware specs

**Windows 11**
- Chrome on Windows 11
- Modern hardware profiles
- Updated user agents

**macOS**
- Safari/Chrome on macOS
- Retina display support
- Apple hardware specs

**Linux**
- Firefox/Chrome on Linux
- Various distributions
- Open-source hardware profiles

### Customizing Fingerprints

**Navigator Settings**
1. Go to profile fingerprint settings
2. Customize:
   - User agent string
   - Platform
   - Languages
   - Hardware concurrency (CPU cores)
   - Device memory
   - Touch support

**Screen Settings**
- Screen resolution
- Available screen size
- Color depth
- Pixel ratio

**WebGL Settings**
- Vendor (e.g., "Google Inc.")
- Renderer (e.g., "ANGLE (Intel HD Graphics)")
- Enable/disable unmasked rendering

**Canvas Fingerprinting**
- Noise level: Off, Low, Medium, High
- Higher noise = more randomization
- Consistent per profile

**Geolocation**
- Set custom latitude/longitude
- Adjust accuracy
- Override timezone
- Set timezone offset

**WebRTC Settings**
- Enable/disable WebRTC
- Set public IP address
- Configure local IPs
- Control ICE candidates

### Profile Groups

**Creating a Group**
1. Click "Create Group"
2. Enter group name
3. Choose a color
4. Click "Create"

**Organizing Profiles**
1. Edit a profile
2. Select a group from dropdown
3. Save changes

**Group Actions**
- Filter profiles by group
- Bulk operations on group members
- Color-coded organization

### Profile Tags

**Adding Tags**
1. Edit a profile
2. Click "Add Tag"
3. Enter tag name
4. Choose tag color
5. Save

**Using Tags**
- Filter profiles by tags
- Search by tag name
- Multiple tags per profile

### Cookie Management

**Importing Cookies**
1. Open profile settings
2. Go to "Cookies" tab
3. Click "Import Cookies"
4. Paste cookie JSON or use file upload
5. Cookies are saved to profile

**Exporting Cookies**
1. Open profile settings
2. Go to "Cookies" tab
3. Click "Export Cookies"
4. Copy JSON or download file

**Managing Cookies**
- View all cookies for profile
- Edit cookie values
- Delete individual cookies
- Set expiration dates

### Extension Management

**Adding Extensions**
1. Open profile settings
2. Go to "Extensions" tab
3. Click "Add Extension"
4. Enter extension name and path
5. Enable/disable as needed

**Managing Extensions**
- Enable/disable per profile
- Remove extensions
- Update extension paths

### Using Profiles

**Starting a Profile**
1. Select a profile from the list
2. Click "Start Profile"
3. Browser window opens with profile settings
4. All fingerprint settings are applied

**Profile Statistics**
- Last used date
- Total use count
- Creation date
- Status (Active/Inactive/Archived)

---

## 🔍 Search & Navigation

### Searching Messages

1. Click the search icon (top right)
2. Enter search terms
3. Filter by:
   - Channel
   - User
   - Date range
4. Click on results to jump to message

### Keyboard Shortcuts

**Navigation**
- `Ctrl+K`: Quick switcher (channels/servers)
- `Alt+Up/Down`: Navigate channels
- `Ctrl+Shift+T`: Toggle theme

**Messaging**
- `Enter`: Send message
- `Shift+Enter`: New line
- `Ctrl+E`: Edit last message
- `Esc`: Cancel editing

**Voice**
- `Ctrl+Shift+M`: Toggle mute
- `Ctrl+Shift+D`: Toggle deafen

---

## ⚙️ Settings & Preferences

### User Settings

1. Click your avatar
2. Select "Settings"
3. Available options:
   - Account settings
   - Privacy settings
   - Notification settings
   - Appearance settings
   - Voice & video settings
   - Keybinds

### Notification Settings

- Enable/disable notifications
- Sound settings
- Desktop notifications
- Mobile push notifications (future)

### Appearance Settings

- Theme selection (Light/Dark)
- Font size
- Message display density
- Sidebar width

### Privacy Settings

- Who can send you DMs
- Who can add you to servers
- Activity status visibility
- Read receipts

---

## 🔒 Security & Privacy

### Password Security

**Changing Your Password**
1. Go to Account Settings
2. Click "Change Password"
3. Enter current password
4. Enter new password
5. Confirm new password
6. Click "Update Password"

**Password Requirements**
- Minimum 8 characters
- Mix of letters and numbers recommended
- Special characters recommended
- Avoid common passwords

### Two-Factor Authentication (Future)

Coming in Phase 2:
- TOTP-based 2FA
- Backup codes
- SMS verification option

### Session Management

- View active sessions
- Log out from all devices
- Session timeout settings
- Automatic logout on inactivity

---

## 🆘 Troubleshooting

### Connection Issues

**Can't connect to server**
1. Check your internet connection
2. Refresh the page
3. Clear browser cache
4. Try a different browser

**Messages not sending**
1. Check connection status (top right)
2. Wait for reconnection
3. Messages will send automatically when reconnected

### Voice Issues

**Can't hear others**
1. Check output device settings
2. Increase volume
3. Disable deafen
4. Check browser audio permissions

**Others can't hear you**
1. Check microphone permissions
2. Unmute your microphone
3. Select correct input device
4. Test microphone in settings

### Profile Issues

**Profile not loading**
1. Refresh the page
2. Clear browser cache
3. Check if profile still exists
4. Contact support

**Fingerprint not working**
1. Verify fingerprint settings
2. Restart profile
3. Check browser compatibility
4. Review console for errors

---

## 💡 Tips & Best Practices

### Communication Tips

- Use channels appropriately (general, specific topics)
- @mention users for important messages
- Edit typos instead of sending corrections
- Use voice channels for longer discussions
- Keep messages concise and clear

### Server Organization

- Create channels for different topics
- Use voice channels for meetings
- Set up roles for organization
- Create invite links with expiration
- Regular cleanup of inactive channels

### Profile Management

- Use descriptive profile names
- Organize profiles into groups
- Tag profiles for easy filtering
- Regular profile cleanup
- Test profiles before important use
- Keep notes on profile purposes

### Security Best Practices

- Use strong, unique passwords
- Don't share your account
- Be cautious with invite links
- Report suspicious activity
- Keep your email secure
- Log out on shared devices

---

## 📞 Getting Help

### Documentation

- [Features](FEATURES.md) - Complete feature list
- [API Documentation](API_SPECIFICATION.md) - For developers
- [Architecture](ARCHITECTURE.md) - System design
- [Troubleshooting](TROUBLESHOOTING.md) - Common issues

### Support Channels

- GitHub Issues: Report bugs
- GitHub Discussions: Ask questions
- Community Discord: Chat with users
- Email Support: support@nexus.example

### Reporting Bugs

1. Check if bug is already reported
2. Gather information:
   - Steps to reproduce
   - Expected behavior
   - Actual behavior
   - Screenshots if applicable
3. Create detailed bug report
4. Include browser/OS information

---

## 🎓 Advanced Usage

### Power User Features

- Keyboard shortcuts for everything
- Custom CSS themes (future)
- Bot integration (future)
- Webhook automation (future)
- API access for developers

### Developer Integration

- REST API access
- WebSocket events
- Custom bots (future)
- Webhooks (future)
- OAuth integration (future)

---

For technical documentation, see [ARCHITECTURE.md](ARCHITECTURE.md).

For API details, see [API_SPECIFICATION.md](API_SPECIFICATION.md).

For contributing, see [CONTRIBUTING.md](CONTRIBUTING.md).
