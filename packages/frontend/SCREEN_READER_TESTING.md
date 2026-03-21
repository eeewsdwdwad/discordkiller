# Screen Reader Testing Guide

## Quick Start

### Testing with NVDA (Windows)
1. Download NVDA from https://www.nvaccess.org/
2. Install and start NVDA
3. Open NEXUS in browser
4. Press `Tab` to navigate through interactive elements
5. NVDA will announce element labels and roles

### Testing with VoiceOver (macOS)
1. Enable VoiceOver: `Cmd + F5`
2. Open NEXUS in Safari or Chrome
3. Use `Tab` to navigate or `VO + Arrow keys` for detailed navigation
4. VoiceOver will announce all accessible content

### Testing with JAWS (Windows)
1. Start JAWS screen reader
2. Open NEXUS in browser
3. Use `Tab`, `Arrow keys`, and `H` for headings
4. JAWS will read all ARIA labels and content

## Key Features to Test

### 1. Skip Links
- **Test**: Press `Tab` immediately on page load
- **Expected**: "Skip to main content" link appears
- **Action**: Press `Enter` to jump to main content

### 2. Keyboard Navigation
- **Test**: Navigate entire app using only keyboard
- **Keys**: `Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`, `Arrow keys`
- **Expected**: All functionality accessible without mouse

### 3. Form Inputs
- **Test**: Navigate to login/registration forms
- **Expected**: Each input announces its label and purpose
- **Test**: Submit with errors
- **Expected**: Error messages announced immediately

### 4. Channel Navigation
- **Test**: Navigate channel list with `Tab`
- **Expected**: Each channel announces name and type (text/voice)
- **Expected**: Current channel indicated with "current page"

### 5. Message List
- **Test**: Navigate to message area
- **Expected**: Announced as "Chat messages" region
- **Expected**: Each message announces author and content

### 6. Modals
- **Test**: Open any modal (create channel, etc.)
- **Expected**: Focus moves to modal
- **Expected**: `Tab` cycles within modal only
- **Expected**: `Escape` closes modal

### 7. Notifications
- **Test**: Click notification bell
- **Expected**: Announces unread count
- **Expected**: Each notification readable with context

### 8. Live Regions
- **Test**: Send a message
- **Expected**: Success announced to screen reader
- **Test**: Connection status changes
- **Expected**: Status updates announced

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Tab` | Next element |
| `Shift+Tab` | Previous element |
| `Enter` | Activate button/link |
| `Space` | Toggle checkbox/button |
| `Escape` | Close modal/dialog |
| `Ctrl+F` | Open search |

## Common Issues & Solutions

### Issue: Focus not visible
**Solution**: Check browser zoom level, ensure focus indicators are showing

### Issue: Screen reader not announcing
**Solution**: Refresh page, ensure ARIA live regions are present

### Issue: Can't exit modal with keyboard
**Solution**: Verify focus trap is working, press `Escape`

### Issue: Form errors not announced
**Solution**: Check that error has `role="alert"` and `aria-live="assertive"`

## Accessibility Checklist

- [ ] All images have alt text
- [ ] All buttons have labels
- [ ] All form inputs have associated labels
- [ ] All interactive elements keyboard accessible
- [ ] Focus indicators visible
- [ ] Color contrast meets WCAG AA (4.5:1)
- [ ] Modals trap focus
- [ ] Skip links work
- [ ] Headings in logical order
- [ ] ARIA landmarks present (nav, main, aside)
- [ ] Live regions announce updates
- [ ] Error messages accessible

## Browser Testing

Test in multiple browsers with screen readers:
- **Chrome + NVDA** (Windows)
- **Firefox + NVDA** (Windows)
- **Safari + VoiceOver** (macOS)
- **Chrome + VoiceOver** (macOS)
- **Edge + Narrator** (Windows)

## Automated Testing

Run accessibility audits:
```bash
# Install axe-core
npm install -D @axe-core/cli

# Run audit
npx axe https://your-nexus-url
```

## Manual Testing Scenarios

### Scenario 1: New User Registration
1. Navigate to registration page with keyboard only
2. Fill out form using screen reader
3. Submit with intentional error
4. Verify error is announced
5. Correct and submit successfully

### Scenario 2: Joining a Channel
1. Navigate to server list
2. Select server with keyboard
3. Navigate to channel list
4. Select channel with keyboard
5. Verify current channel is announced

### Scenario 3: Sending a Message
1. Navigate to message input
2. Type message
3. Submit with Enter
4. Verify success feedback

### Scenario 4: Using Search
1. Press Ctrl+F
2. Verify focus moves to search
3. Type query
4. Navigate results with keyboard
5. Select result with Enter

## WCAG 2.2 AA Compliance

All implemented features meet WCAG 2.2 Level AA:
- ✅ Perceivable: Alt text, semantic HTML, contrast
- ✅ Operable: Keyboard access, focus visible, skip links
- ✅ Understandable: Labels, error identification, consistent navigation
- ✅ Robust: Valid ARIA, compatible with assistive tech

## Resources

- [NVDA User Guide](https://www.nvaccess.org/files/nvda/documentation/userGuide.html)
- [VoiceOver Guide](https://support.apple.com/guide/voiceover/welcome/mac)
- [JAWS Documentation](https://www.freedomscientific.com/training/jaws/)
- [WCAG 2.2 Guidelines](https://www.w3.org/WAI/WCAG22/quickref/)
- [ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/)
