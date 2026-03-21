# Slash Commands UI Implementation

## Overview
Implemented a complete slash commands UI system for NEXUS that allows users to discover, autocomplete, and execute bot commands directly from the message input.

## Features Implemented

### 1. Backend API
- **Command Discovery Endpoint** (`GET /api/channels/:channelId/commands`)
  - Returns all available slash commands for bots installed in a channel's server
  - Includes command metadata (name, description, options, bot info)

- **Command Execution Endpoint** (`POST /api/commands/execute`)
  - Executes slash commands with parameter validation
  - Creates interaction records for bot processing
  - Emits events via WebSocket for bot handlers

### 2. Frontend Components

#### SlashCommandPicker
- Autocomplete dropdown that appears when user types "/"
- Filters commands based on query
- Keyboard navigation (↑↓ arrows, Enter, Escape)
- Shows command descriptions and required parameters
- Displays bot attribution

#### CommandParameterInput
- Dynamic input rendering based on parameter type:
  - String inputs (text/select for choices)
  - Number/Integer inputs with min/max validation
  - Boolean checkboxes
  - Support for required/optional parameters

#### CommandExecutionModal
- Modal dialog for entering command parameters
- Form validation for required fields
- Error handling and display
- Success callbacks

### 3. Message Input Integration
- Detects "/" at start of message to trigger command picker
- Shows autocomplete with available commands
- Opens parameter modal when command is selected
- Maintains existing functionality (file uploads, encryption, typing indicators)

## Technical Details

### Type Definitions (`@nexus/shared`)
```typescript
- BotCommand: Command metadata structure
- CommandOption: Parameter definition with types
- CommandOptionType: Enum for parameter types (STRING, INTEGER, BOOLEAN, etc.)
- SlashCommandExecution: Execution request payload
- SlashCommandResponse: Execution response structure
```

### API Routes
```
GET  /api/channels/:channelId/commands  - Get available commands
POST /api/commands/execute               - Execute a command
GET  /api/bots/:id/commands             - Get bot's commands (existing)
POST /api/bots/:id/commands             - Register commands (existing)
```

### Database Schema
Uses existing `BotCommand` model:
- `id`, `botId`, `name`, `description`
- `options` (JSON field for parameter definitions)

## Usage Flow

1. User types "/" in message input
2. SlashCommandPicker appears with filtered commands
3. User selects a command (click or Enter key)
4. CommandExecutionModal opens if command has parameters
5. User fills in parameters and clicks Execute
6. Command is sent to backend
7. Backend emits interaction event to bot
8. Bot processes command and responds

## Testing

Created test suites for:
- `SlashCommandPicker.test.tsx` - Component rendering, filtering, selection
- `CommandExecutionModal.test.tsx` - Parameter input, execution, error handling

## Files Created/Modified

### New Files
- `packages/shared/src/types/bot.ts` - Type definitions
- `packages/shared/src/validators/bot.ts` - Validation schemas
- `packages/backend/src/modules/bots/commands.routes.ts` - Routes
- `packages/backend/src/modules/bots/commands.controller.ts` - Controllers
- `packages/frontend/src/lib/api/commands.ts` - API client
- `packages/frontend/src/components/SlashCommandPicker.tsx` - Autocomplete UI
- `packages/frontend/src/components/CommandParameterInput.tsx` - Parameter inputs
- `packages/frontend/src/components/CommandExecutionModal.tsx` - Execution modal
- `packages/frontend/src/__tests__/components/SlashCommandPicker.test.tsx` - Tests
- `packages/frontend/src/__tests__/components/CommandExecutionModal.test.tsx` - Tests

### Modified Files
- `packages/backend/src/app.ts` - Added command routes
- `packages/frontend/src/components/MessageInput.tsx` - Integrated slash commands
- `packages/frontend/src/components/index.ts` - Exported new components
- `packages/shared/src/index.ts` - Exported new types and validators

## Command Permissions
- Commands are only available if the bot is installed in the server
- User must have access to the channel to see/execute commands
- Command execution creates an interaction record for audit trail

## Future Enhancements
- Command history (recently used commands)
- Command favorites/pinning
- Slash command aliases
- Command usage analytics
- Permission-based command filtering
- Subcommands and command groups
- Autocomplete for command parameters
- Command cooldowns and rate limiting
