# Drag-and-Drop File Upload Implementation

## Overview
Implemented comprehensive drag-and-drop file upload functionality for NEXUS chat with multi-file support, clipboard paste, and robust error handling.

## Features Implemented

### 1. Drag-and-Drop Overlay
- Visual overlay appears when files are dragged over chat area
- Shows "Drop files to upload" message with icon
- Smooth fade-in/fade-out animations
- Component: `DragDropOverlay.tsx`

### 2. Multiple File Selection
- Support for dragging multiple files at once (up to 10 files)
- Click to select multiple files via file picker
- Files are queued and shown in preview list before sending
- Individual file removal from queue

### 3. File Preview List
- Image thumbnails for image files (JPEG, PNG, GIF, WebP, SVG)
- File type icons for other file types (video, audio, documents, archives)
- Display file name and size for each file
- Remove button for each file in the queue
- Component: `FilePreviewList.tsx`

### 4. Clipboard Paste Support
- Detect Ctrl+V / Cmd+V in message input area
- Support pasting images from clipboard
- Works with screenshots and copied images
- Automatically shows preview after paste

### 5. File Validation
- **Size validation**: Maximum 25MB per file (configurable via FILE_SIZE_LIMITS)
- **Type validation**: Blocks executable files (.exe, .bat, .cmd, .sh, .app, .dmg, .deb, .rpm)
- **Security**: Prevents malicious file uploads
- Clear error messages for validation failures

### 6. Error Handling
- File size errors with specific size limits
- Executable file blocking with security message
- Upload failure handling
- Error notifications with auto-dismiss (5 seconds)
- Retry capability

### 7. Integration with MessageInput
- Files attach to current message draft
- Can type message while files are attached
- Send button sends both message and all files
- Files cleared after successful send
- Works with existing features (E2E encryption, slowmode, commands)

## Components Created

### `FilePreviewList.tsx`
Displays list of files to be uploaded with:
- Thumbnails for images
- File type icons
- File name and size
- Remove buttons
- Progress bars (structure ready for upload progress)

### `DragDropOverlay.tsx`
Full-screen overlay shown during drag operations:
- Centered upload icon and message
- Semi-transparent dark background
- Only visible when dragging files over chat

### `useDragAndDrop.ts` (Hook)
Custom React hook managing drag-and-drop logic:
- Drag enter/leave/over/drop event handlers
- File validation
- Error state management
- Drag counter for nested elements

## Modified Components

### `MessageInput.tsx`
Enhanced with:
- Multiple file state management
- Paste event handler
- File validation
- Multi-file upload support
- Error display
- Integration with FilePreviewList

### `ChatPage.tsx`
Added:
- Drag-and-drop event listeners on chat container
- DragDropOverlay integration
- Pending files state
- Error notification display
- File passing to MessageInput

## Usage

### Drag and Drop
1. Drag one or more files over the chat area
2. Overlay appears with upload message
3. Drop files to add them to the message
4. Files appear in preview list
5. Type optional message
6. Click Send to upload all files

### Paste from Clipboard
1. Copy an image (screenshot, image file, etc.)
2. Focus on message input
3. Press Ctrl+V (Cmd+V on Mac)
4. Image appears in preview list
5. Type optional message
6. Click Send to upload

### Click to Select
1. Click the attachment button (📎)
2. Select one or more files from file picker
3. Files appear in preview list
4. Type optional message
5. Click Send to upload

## File Size Limits
- Free tier: 100MB (configurable in shared/validators/file.ts)
- Current implementation: 25MB default for drag-and-drop
- Validation happens before upload

## Security Features
- Executable file blocking
- File size validation
- MIME type checking (extensible)
- No automatic execution of uploaded content

## Accessibility
- Keyboard accessible (Tab to attachment button, Enter to open picker)
- Screen reader friendly labels
- Clear error messages
- Visual feedback for all states

## Browser Compatibility
- Modern browsers with File API support
- Drag and Drop API support
- Clipboard API support (for paste)
- FileReader API for image previews

## Future Enhancements
- Upload progress tracking (structure in place)
- Cancel individual uploads in progress
- Drag-and-drop file reordering
- Image compression before upload
- Thumbnail generation for videos
