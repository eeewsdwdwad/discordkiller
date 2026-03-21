# GIF Picker Setup Guide

## Overview
A fully-featured GIF picker has been integrated into NEXUS message input using the Tenor API.

## Setup Instructions

### 1. Get Tenor API Key
1. Visit https://tenor.com/developer/keyregistration
2. Sign up for a free API key
3. Copy your API key

### 2. Configure Environment
Add to your `.env` file:
```bash
VITE_TENOR_API_KEY=your_api_key_here
```

### 3. Restart Development Server
```bash
npm run dev
```

## Features

### User Interface
- **GIF Button**: Smile icon (😊) next to file attachment button
- **Modal Interface**: Full-screen overlay with search and grid
- **Search Bar**: Real-time search with 300ms debounce
- **Categories**: Quick access to popular categories (Reactions, Animals, Sports, etc.)
- **Grid Layout**: Responsive 2-3 column grid
- **Load More**: Pagination for browsing more GIFs

### Functionality
- **Trending GIFs**: Shows trending GIFs on initial load
- **Search**: Type to search Tenor's GIF library
- **Click to Send**: Clicking a GIF sends it immediately as a message
- **Keyboard Navigation**:
  - Arrow keys to navigate grid
  - Enter to select
  - Escape to close
- **Lazy Loading**: Images load as needed for performance

### Accessibility
- ARIA labels on all interactive elements
- Keyboard navigation support
- Screen reader friendly

### Error Handling
- Shows friendly message if API key is not configured
- Handles API errors gracefully
- Loading states for better UX

## Files Created

### Types
- `src/types/tenor.ts` - TypeScript interfaces for Tenor API responses

### API Client
- `src/lib/api/tenor.ts` - Tenor API integration with methods:
  - `search(query)` - Search GIFs
  - `featured()` - Get trending GIFs
  - `autocomplete(query)` - Get search suggestions
  - `categories()` - Get GIF categories

### Components
- `src/components/GifPicker.tsx` - Main GIF picker modal component

### Modified Files
- `src/components/MessageInput.tsx` - Added GIF picker button and integration
- `.env.example` - Added VITE_TENOR_API_KEY placeholder

## Usage

1. Click the smile icon (😊) in the message input toolbar
2. Browse trending GIFs or search for specific content
3. Click category buttons for quick searches
4. Click any GIF to send it immediately
5. Use keyboard arrows to navigate, Enter to select

## Technical Details

- **API**: Tenor API v2
- **Image Format**: Uses `tinygif` for thumbnails, `gif` for sending
- **Debouncing**: 300ms delay on search input
- **Caching**: Browser caches API responses
- **TypeScript**: Fully typed with proper interfaces
- **Responsive**: Works on mobile and desktop

## Troubleshooting

### GIF Picker Shows "API Key Required" Message
- Ensure `VITE_TENOR_API_KEY` is set in your `.env` file
- Restart the development server after adding the key

### GIFs Not Loading
- Check browser console for API errors
- Verify API key is valid
- Check network connectivity

### Search Not Working
- Ensure you're typing valid search terms
- Wait for debounce delay (300ms)
- Check browser console for errors

## API Rate Limits

Tenor's free tier includes:
- Generous rate limits for personal/development use
- For production, review Tenor's terms of service

## Future Enhancements

Possible improvements:
- GIF favorites/history
- Sticker support
- Animated emoji
- Custom GIF uploads
- GIF preview on hover (larger size)
