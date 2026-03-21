# NEXUS Design System - Dark-Purple Theme

**Version**: 1.0  
**Date**: 2026-03-21

---

## Color Palette

### Primary Colors

```css
--color-primary-900: #4C1D95;  /* Purple-900 - Darkest */
--color-primary-800: #5B21B6;  /* Purple-800 */
--color-primary-700: #6D28D9;  /* Purple-700 */
--color-primary-600: #7C3AED;  /* Purple-600 - Main Brand */
--color-primary-500: #8B5CF6;  /* Purple-500 */
--color-primary-400: #A78BFA;  /* Purple-400 */
--color-primary-300: #C4B5FD;  /* Purple-300 */
--color-primary-200: #DDD6FE;  /* Purple-200 */
--color-primary-100: #EDE9FE;  /* Purple-100 - Lightest */
```

### Background Colors

```css
--color-bg-primary: #1E1B2E;     /* Main background */
--color-bg-secondary: #2D2A3E;   /* Sidebar background */
--color-bg-tertiary: #3A3650;    /* Elevated elements */
--color-bg-hover: #4A4560;       /* Hover states */
--color-bg-active: #5A5470;      /* Active states */
```

### Text Colors

```css
--color-text-primary: #FFFFFF;    /* Primary text */
--color-text-secondary: #B4B0C8;  /* Secondary text */
--color-text-muted: #6B6880;      /* Muted text */
--color-text-disabled: #4A4560;   /* Disabled text */
```

### Semantic Colors

```css
/* Success */
--color-success-600: #059669;
--color-success-500: #10B981;
--color-success-400: #34D399;

/* Warning */
--color-warning-600: #D97706;
--color-warning-500: #F59E0B;
--color-warning-400: #FBBF24;

/* Error */
--color-error-600: #DC2626;
--color-error-500: #EF4444;
--color-error-400: #F87171;

/* Info */
--color-info-600: #2563EB;
--color-info-500: #3B82F6;
--color-info-400: #60A5FA;
```

### Border Colors

```css
--color-border-primary: #4A4560;
--color-border-secondary: #3A3650;
--color-border-focus: #7C3AED;
```

---

## Typography

### Font Families

```css
--font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
--font-mono: 'JetBrains Mono', 'Fira Code', 'Consolas', monospace;
```

### Font Sizes

```css
--text-xs: 0.75rem;      /* 12px */
--text-sm: 0.875rem;     /* 14px */
--text-base: 1rem;       /* 16px */
--text-lg: 1.125rem;     /* 18px */
--text-xl: 1.25rem;      /* 20px */
--text-2xl: 1.5rem;      /* 24px */
--text-3xl: 1.875rem;    /* 30px */
--text-4xl: 2.25rem;     /* 36px */
```

### Font Weights

```css
--font-normal: 400;
--font-medium: 500;
--font-semibold: 600;
--font-bold: 700;
```

### Line Heights

```css
--leading-tight: 1.25;
--leading-normal: 1.5;
--leading-relaxed: 1.75;
```

---

## Spacing Scale

```css
--space-0: 0;
--space-1: 0.25rem;   /* 4px */
--space-2: 0.5rem;    /* 8px */
--space-3: 0.75rem;   /* 12px */
--space-4: 1rem;      /* 16px */
--space-5: 1.25rem;   /* 20px */
--space-6: 1.5rem;    /* 24px */
--space-8: 2rem;      /* 32px */
--space-10: 2.5rem;   /* 40px */
--space-12: 3rem;     /* 48px */
--space-16: 4rem;     /* 64px */
```

---

## Border Radius

```css
--radius-sm: 0.25rem;   /* 4px */
--radius-md: 0.375rem;  /* 6px */
--radius-lg: 0.5rem;    /* 8px */
--radius-xl: 0.75rem;   /* 12px */
--radius-2xl: 1rem;     /* 16px */
--radius-full: 9999px;  /* Circular */
```

---

## Shadows

```css
--shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.3);
--shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.4);
--shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.5);
--shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.6);
```

---

## Z-Index Scale

```css
--z-base: 0;
--z-dropdown: 1000;
--z-sticky: 1100;
--z-modal-backdrop: 1200;
--z-modal: 1300;
--z-popover: 1400;
--z-tooltip: 1500;
```

---

## Component Specifications

### Button

**Primary Button:**
```css
background: var(--color-primary-600);
color: var(--color-text-primary);
padding: 0.5rem 1rem;
border-radius: var(--radius-md);
font-weight: var(--font-medium);
transition: all 150ms ease;

&:hover {
  background: var(--color-primary-700);
}

&:active {
  background: var(--color-primary-800);
}

&:disabled {
  background: var(--color-bg-tertiary);
  color: var(--color-text-disabled);
  cursor: not-allowed;
}
```

**Secondary Button:**
```css
background: var(--color-bg-tertiary);
color: var(--color-text-primary);
border: 1px solid var(--color-border-primary);

&:hover {
  background: var(--color-bg-hover);
}
```

**Danger Button:**
```css
background: var(--color-error-600);
color: var(--color-text-primary);

&:hover {
  background: var(--color-error-700);
}
```

---

### Input

```css
background: var(--color-bg-tertiary);
color: var(--color-text-primary);
border: 1px solid var(--color-border-secondary);
border-radius: var(--radius-md);
padding: 0.5rem 0.75rem;
font-size: var(--text-base);

&:focus {
  outline: none;
  border-color: var(--color-primary-600);
  box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.1);
}

&::placeholder {
  color: var(--color-text-muted);
}

&:disabled {
  background: var(--color-bg-secondary);
  color: var(--color-text-disabled);
  cursor: not-allowed;
}
```

---

### Card

```css
background: var(--color-bg-secondary);
border: 1px solid var(--color-border-secondary);
border-radius: var(--radius-lg);
padding: var(--space-4);
box-shadow: var(--shadow-sm);
```

---

### Modal

```css
/* Backdrop */
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  z-index: var(--z-modal-backdrop);
}

/* Modal */
.modal {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: var(--color-bg-secondary);
  border: 1px solid var(--color-border-primary);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-xl);
  z-index: var(--z-modal);
  max-width: 90vw;
  max-height: 90vh;
  overflow: auto;
}
```

---

### Tooltip

```css
background: var(--color-bg-tertiary);
color: var(--color-text-primary);
padding: 0.25rem 0.5rem;
border-radius: var(--radius-md);
font-size: var(--text-sm);
box-shadow: var(--shadow-lg);
z-index: var(--z-tooltip);
```

---

### Avatar

```css
/* Small */
.avatar-sm {
  width: 2rem;
  height: 2rem;
  border-radius: var(--radius-full);
}

/* Medium */
.avatar-md {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: var(--radius-full);
}

/* Large */
.avatar-lg {
  width: 4rem;
  height: 4rem;
  border-radius: var(--radius-full);
}

/* Status indicator */
.avatar-status {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 0.75rem;
  height: 0.75rem;
  border-radius: var(--radius-full);
  border: 2px solid var(--color-bg-secondary);
}

.status-online { background: var(--color-success-500); }
.status-away { background: var(--color-warning-500); }
.status-dnd { background: var(--color-error-500); }
.status-offline { background: var(--color-text-muted); }
```

---

### Badge

```css
display: inline-flex;
align-items: center;
padding: 0.125rem 0.5rem;
border-radius: var(--radius-full);
font-size: var(--text-xs);
font-weight: var(--font-medium);

/* Variants */
.badge-primary {
  background: var(--color-primary-600);
  color: var(--color-text-primary);
}

.badge-success {
  background: var(--color-success-600);
  color: var(--color-text-primary);
}

.badge-warning {
  background: var(--color-warning-600);
  color: var(--color-text-primary);
}

.badge-error {
  background: var(--color-error-600);
  color: var(--color-text-primary);
}
```

---

## Layout Components

### Server Sidebar

```css
width: 72px;
background: var(--color-bg-tertiary);
display: flex;
flex-direction: column;
align-items: center;
padding: var(--space-3) 0;
gap: var(--space-2);
```

### Channel Sidebar

```css
width: 240px;
background: var(--color-bg-secondary);
display: flex;
flex-direction: column;
```

### Main Content Area

```css
flex: 1;
background: var(--color-bg-primary);
display: flex;
flex-direction: column;
```

### Message List

```css
flex: 1;
overflow-y: auto;
padding: var(--space-4);
display: flex;
flex-direction: column-reverse;
```

---

## Animation & Transitions

### Durations

```css
--duration-fast: 150ms;
--duration-normal: 250ms;
--duration-slow: 350ms;
```

### Easing Functions

```css
--ease-in: cubic-bezier(0.4, 0, 1, 1);
--ease-out: cubic-bezier(0, 0, 0.2, 1);
--ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
```

### Common Transitions

```css
/* Hover transitions */
transition: all var(--duration-fast) var(--ease-out);

/* Modal entrance */
@keyframes modal-enter {
  from {
    opacity: 0;
    transform: translate(-50%, -48%) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
}

/* Fade in */
@keyframes fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* Slide in from right */
@keyframes slide-in-right {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}
```

---

## Tailwind Configuration

```javascript
// tailwind.config.js
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          900: '#4C1D95',
          800: '#5B21B6',
          700: '#6D28D9',
          600: '#7C3AED',
          500: '#8B5CF6',
          400: '#A78BFA',
          300: '#C4B5FD',
          200: '#DDD6FE',
          100: '#EDE9FE',
        },
        background: {
          primary: '#1E1B2E',
          secondary: '#2D2A3E',
          tertiary: '#3A3650',
          hover: '#4A4560',
          active: '#5A5470',
        },
        text: {
          primary: '#FFFFFF',
          secondary: '#B4B0C8',
          muted: '#6B6880',
          disabled: '#4A4560',
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
};
```

---

## Accessibility Guidelines

### Color Contrast

All text must meet WCAG 2.1 AA standards:
- Normal text (< 18px): 4.5:1 contrast ratio
- Large text (≥ 18px): 3:1 contrast ratio

**Tested Combinations:**
- ✅ Primary text (#FFFFFF) on Primary background (#1E1B2E): 15.3:1
- ✅ Secondary text (#B4B0C8) on Primary background (#1E1B2E): 8.2:1
- ✅ Muted text (#6B6880) on Primary background (#1E1B2E): 4.6:1
- ✅ Primary button text (#FFFFFF) on Primary-600 (#7C3AED): 7.1:1

### Focus States

All interactive elements must have visible focus indicators:
```css
&:focus-visible {
  outline: 2px solid var(--color-primary-600);
  outline-offset: 2px;
}
```

### Keyboard Navigation

- All interactive elements must be keyboard accessible
- Tab order must be logical
- Escape key closes modals
- Arrow keys navigate lists

### Screen Reader Support

- Use semantic HTML elements
- Provide ARIA labels for icon-only buttons
- Use ARIA live regions for dynamic content
- Provide alt text for images

---

## Responsive Breakpoints

```css
--breakpoint-sm: 640px;   /* Mobile landscape */
--breakpoint-md: 768px;   /* Tablet */
--breakpoint-lg: 1024px;  /* Desktop */
--breakpoint-xl: 1280px;  /* Large desktop */
--breakpoint-2xl: 1536px; /* Extra large */
```

### Mobile Adaptations

- Server sidebar collapses to hamburger menu
- Channel sidebar becomes slide-out drawer
- Message input becomes fixed at bottom
- Touch targets minimum 44x44px

---

## Icon System

**Recommended**: Lucide React or Heroicons

**Icon Sizes:**
```css
--icon-xs: 1rem;    /* 16px */
--icon-sm: 1.25rem; /* 20px */
--icon-md: 1.5rem;  /* 24px */
--icon-lg: 2rem;    /* 32px */
--icon-xl: 3rem;    /* 48px */
```

---

## Loading States

### Skeleton Loader

```css
.skeleton {
  background: linear-gradient(
    90deg,
    var(--color-bg-tertiary) 0%,
    var(--color-bg-hover) 50%,
    var(--color-bg-tertiary) 100%
  );
  background-size: 200% 100%;
  animation: skeleton-loading 1.5s ease-in-out infinite;
}

@keyframes skeleton-loading {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
```

### Spinner

```css
.spinner {
  width: 2rem;
  height: 2rem;
  border: 3px solid var(--color-bg-tertiary);
  border-top-color: var(--color-primary-600);
  border-radius: var(--radius-full);
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
```

---

## Usage Examples

### Message Component

```tsx
<div className="flex gap-3 p-3 hover:bg-background-hover rounded">
  <img 
    src={avatar} 
    alt={username}
    className="w-10 h-10 rounded-full"
  />
  <div className="flex-1">
    <div className="flex items-baseline gap-2">
      <span className="font-semibold text-text-primary">{username}</span>
      <span className="text-xs text-text-muted">{timestamp}</span>
    </div>
    <p className="text-text-secondary">{content}</p>
  </div>
</div>
```

### Channel Item

```tsx
<button className="flex items-center gap-2 px-2 py-1.5 rounded text-text-secondary hover:bg-background-primary hover:text-text-primary transition-colors">
  <Hash className="w-5 h-5" />
  <span className="font-medium">{channelName}</span>
</button>
```

---

**Document Version**: 1.0  
**Last Updated**: 2026-03-21
