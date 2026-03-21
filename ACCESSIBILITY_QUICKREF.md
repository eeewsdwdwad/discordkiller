# Accessibility Quick Reference

## Key Accessibility Features

### Skip Links
Press `Tab` on page load to access skip links:
- Skip to main content
- Skip to channel list
- Skip to message input

### Keyboard Shortcuts
- `Tab` / `Shift+Tab` - Navigate elements
- `Enter` - Activate buttons/links
- `Space` - Toggle checkboxes
- `Escape` - Close modals
- `Ctrl+F` / `Cmd+F` - Search messages

### Screen Reader Support
All interactive elements have proper ARIA labels:
- Buttons announce their purpose
- Form inputs have associated labels
- Error messages announced immediately
- Status updates announced via live regions
- Navigation landmarks for easy jumping

### Focus Management
- Visible focus indicators (2px outline)
- Focus trapped in modals
- Logical tab order throughout app
- Auto-focus on important elements

### Semantic HTML
- `<nav>` for navigation areas
- `<main>` for primary content
- `<aside>` for sidebars
- `<article>` for messages
- `<header>` for page headers
- Proper heading hierarchy (h1-h6)

## Component Accessibility

### Forms
- All inputs have `<label>` elements
- Error messages have `role="alert"`
- Helper text linked with `aria-describedby`
- Required fields marked with asterisk

### Buttons
- Clear labels via `aria-label`
- Loading states announced
- Disabled state properly indicated

### Modals
- `role="dialog"` and `aria-modal="true"`
- Focus trapped within modal
- Close with Escape key
- Title linked with `aria-labelledby`

### Lists
- Channel lists use `<nav>` and `<ul>`
- Current item marked with `aria-current`
- List items use `<li>` elements

### Live Regions
- Typing indicators: `aria-live="polite"`
- Error messages: `aria-live="assertive"`
- Status updates announced automatically

## WCAG 2.2 AA Compliance

✅ **Perceivable**
- Alt text on all images
- 4.5:1 color contrast ratio
- Semantic HTML structure

✅ **Operable**
- Full keyboard accessibility
- Skip links provided
- Visible focus indicators

✅ **Understandable**
- Clear labels and instructions
- Error identification
- Consistent navigation

✅ **Robust**
- Valid ARIA attributes
- Compatible with assistive tech

## Testing Tools

### Browser Extensions
- axe DevTools (Chrome/Firefox)
- WAVE (Chrome/Firefox)
- Lighthouse (Chrome DevTools)

### Screen Readers
- NVDA (Windows) - Free
- JAWS (Windows) - Commercial
- VoiceOver (macOS) - Built-in
- TalkBack (Android) - Built-in

### Keyboard Testing
Test all functionality using only:
- Tab, Shift+Tab
- Enter, Space
- Arrow keys
- Escape

## Common Patterns

### Announcing Messages
```typescript
import { useAnnouncer } from '../hooks/useAnnouncer';

const { announce } = useAnnouncer();
announce('Message sent successfully', 'polite');
```

### Focus Management
```typescript
import { useFocusTrap } from '../hooks/useFocusManagement';

const containerRef = useFocusTrap<HTMLDivElement>(isOpen);
```

### Accessible Button
```tsx
<button
  aria-label="Send message"
  aria-disabled={isLoading}
>
  Send
</button>
```

### Accessible Input
```tsx
<label htmlFor="username">
  Username
  <input
    id="username"
    aria-required="true"
    aria-invalid={hasError}
    aria-describedby="username-error"
  />
</label>
{hasError && (
  <span id="username-error" role="alert">
    Username is required
  </span>
)}
```

## Resources

- [WCAG 2.2 Quick Reference](https://www.w3.org/WAI/WCAG22/quickref/)
- [ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/)
- [WebAIM](https://webaim.org/)
- [MDN Accessibility](https://developer.mozilla.org/en-US/docs/Web/Accessibility)

## Support

For accessibility issues:
1. Check browser console for ARIA warnings
2. Test with actual screen reader
3. Verify keyboard navigation works
4. Check color contrast ratios
5. Review WCAG 2.2 guidelines
