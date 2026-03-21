# Drag-and-Drop File Upload Testing Guide

## Test Scenarios

### 1. Basic Drag-and-Drop
**Steps:**
1. Open NEXUS chat and navigate to any text channel
2. Open file explorer and select a single image file
3. Drag the file over the chat area
4. **Expected:** Blue overlay appears with "Drop files to upload" message
5. Drop the file
6. **Expected:** File appears in preview list with thumbnail
7. Click Send
8. **Expected:** File uploads and appears in chat

**Pass Criteria:**
- Overlay appears smoothly when dragging
- Overlay disappears when dropping or leaving
- File preview shows correct thumbnail
- File uploads successfully

---

### 2. Multiple File Upload
**Steps:**
1. Select 3-5 different files (mix of images, PDFs, etc.)
2. Drag all files over chat area
3. Drop files
4. **Expected:** All files appear in preview list
5. Verify each file shows correct icon/thumbnail
6. Remove one file using X button
7. **Expected:** File is removed from list
8. Click Send
9. **Expected:** Remaining files upload successfully

**Pass Criteria:**
- All files appear in preview
- Correct icons for different file types
- Individual file removal works
- All remaining files upload

---

### 3. Clipboard Paste
**Steps:**
1. Take a screenshot (Windows: Win+Shift+S, Mac: Cmd+Shift+4)
2. Focus on message input field
3. Press Ctrl+V (Cmd+V on Mac)
4. **Expected:** Screenshot appears in preview list
5. Type a message: "Here's the screenshot"
6. Click Send
7. **Expected:** Both message and image are sent

**Pass Criteria:**
- Paste is detected
- Image preview appears
- Message and image sent together

---

### 4. File Size Validation
**Steps:**
1. Create or find a file larger than 25MB
2. Drag the file over chat area
3. Drop the file
4. **Expected:** Error message appears: "Some files are too large. Maximum size is 25MB"
5. File should NOT appear in preview list

**Pass Criteria:**
- Error message displays clearly
- File is rejected
- Error auto-dismisses after 5 seconds

---

### 5. Executable File Blocking
**Steps:**
1. Create a test file with .exe extension (or .bat, .sh)
2. Drag the file over chat area
3. Drop the file
4. **Expected:** Error message: "Executable files are not allowed for security reasons"
5. File should NOT appear in preview list

**Pass Criteria:**
- Executable files are blocked
- Clear security message shown
- No file appears in preview

---

### 6. Mixed Valid/Invalid Files
**Steps:**
1. Select 3 files: 1 valid image, 1 oversized file, 1 valid PDF
2. Drag all files over chat
3. Drop files
4. **Expected:** Error message for oversized file
5. **Expected:** Only valid files (image and PDF) appear in preview
6. Click Send
7. **Expected:** Valid files upload successfully

**Pass Criteria:**
- Invalid files rejected with error
- Valid files still added to preview
- Valid files upload successfully

---

### 7. File Picker Integration
**Steps:**
1. Click the attachment button (📎)
2. Select multiple files from file picker
3. **Expected:** Files appear in preview list
4. Add more files by clicking attachment button again
5. **Expected:** New files added to existing list
6. Click Send
7. **Expected:** All files upload

**Pass Criteria:**
- File picker opens
- Multiple selection works
- Files accumulate in preview
- All files upload

---

### 8. Message with Files
**Steps:**
1. Type a message: "Check out these files"
2. Drag and drop 2 files
3. **Expected:** Message text remains, files added to preview
4. Edit message text
5. **Expected:** Files remain in preview
6. Click Send
7. **Expected:** Message and files sent together

**Pass Criteria:**
- Message text preserved when adding files
- Can edit message with files attached
- Both message and files sent

---

### 9. Cancel/Clear Files
**Steps:**
1. Add 3 files to preview
2. Remove all files one by one using X buttons
3. **Expected:** Preview list becomes empty
4. **Expected:** Send button disabled (if no message text)
5. Add files again
6. Type a message and send
7. **Expected:** Preview clears after successful send

**Pass Criteria:**
- Individual file removal works
- Preview clears completely
- Send button state updates correctly
- Preview clears after send

---

### 10. Drag-and-Drop Outside Chat
**Steps:**
1. Drag a file over the browser window
2. Move cursor over sidebar (server list or channel list)
3. **Expected:** Overlay should still appear
4. Move cursor over chat area
5. **Expected:** Overlay remains visible
6. Move cursor outside browser window
7. **Expected:** Overlay disappears

**Pass Criteria:**
- Overlay appears for entire chat container
- Overlay handles nested elements correctly
- Overlay disappears when leaving window

---

### 11. Slowmode with Files
**Steps:**
1. Enable slowmode on a channel (requires admin)
2. Send a message with files
3. Try to send another message immediately
4. **Expected:** Send button shows "Wait Xs" countdown
5. **Expected:** Cannot send files during slowmode

**Pass Criteria:**
- Slowmode respected with file uploads
- Clear feedback about wait time
- Files remain in preview during wait

---

### 12. E2E Encryption with Files
**Steps:**
1. Enable E2E encryption on a channel
2. Add files to preview
3. Type a message
4. **Expected:** Green shield icon shows "End-to-end encryption enabled"
5. Click Send
6. **Expected:** Message encrypted, files uploaded

**Pass Criteria:**
- E2E indicator visible
- Files upload successfully
- Message encrypted (check in database)

---

### 13. Error Recovery
**Steps:**
1. Disconnect from internet
2. Add files and try to send
3. **Expected:** Error message appears
4. **Expected:** Files remain in preview
5. Reconnect to internet
6. Click Send again
7. **Expected:** Files upload successfully

**Pass Criteria:**
- Upload errors handled gracefully
- Files not lost on error
- Retry works after reconnection

---

### 14. Accessibility Testing
**Steps:**
1. Use Tab key to navigate to attachment button
2. Press Enter to open file picker
3. Select files and confirm
4. **Expected:** Files appear in preview
5. Tab to each file's remove button
6. Press Enter to remove a file
7. **Expected:** File removed
8. Tab to Send button and press Enter
9. **Expected:** Files upload

**Pass Criteria:**
- All controls keyboard accessible
- Focus indicators visible
- Screen reader announces file additions/removals

---

### 15. Performance Testing
**Steps:**
1. Add 10 files (maximum allowed)
2. **Expected:** All files appear in preview without lag
3. Try to add an 11th file
4. **Expected:** Error: "You can only upload up to 10 files at once"
5. Remove some files and add more
6. **Expected:** Smooth performance

**Pass Criteria:**
- Handles maximum files without lag
- Maximum file limit enforced
- Preview renders quickly

---

## Browser Compatibility Testing

Test in the following browsers:
- ✅ Chrome/Edge (Chromium)
- ✅ Firefox
- ✅ Safari (Mac)

## Known Limitations

1. **File size limit:** 25MB per file (configurable)
2. **Maximum files:** 10 files per message
3. **Executable files:** Blocked for security
4. **Browser support:** Requires modern browser with File API

## Reporting Issues

When reporting issues, include:
- Browser and version
- File type and size
- Steps to reproduce
- Expected vs actual behavior
- Console errors (F12 → Console)
