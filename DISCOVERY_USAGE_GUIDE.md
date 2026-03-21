# Server Discovery Feature - Usage Guide

## Overview
The Server Discovery system allows users to find and join public servers based on categories, tags, and search criteria. Server owners can submit their servers to the discovery directory.

## For Users

### Discovering Servers
1. Click the 🔍 (magnifying glass) button at the bottom of the server list
2. Browse servers by category in the left sidebar
3. Use the search bar to find specific servers
4. View trending servers at the top of the page
5. Click on any server card to see a detailed preview

### Joining a Server
1. Click on a server card to open the preview modal
2. Review server information:
   - Description
   - Member count and online users
   - Category and tags
   - Verification status
3. Click "Join Server" to join immediately
4. You'll be redirected to the server after joining

### Filtering Servers
- **By Category**: Click a category in the sidebar (Gaming, Technology, Education, etc.)
- **By Verification**: Toggle "Verified Only" to see only verified servers
- **By Search**: Enter keywords in the search bar
- **By Tags**: Servers display their tags for easy identification

## For Server Owners

### Submitting Your Server to Discovery
1. Right-click on your server icon in the server list
2. Select "Submit to Discovery" from the context menu
3. Fill out the submission form:
   - **Description** (required): 10-500 characters describing your server
   - **Category** (required): Choose the most relevant category
   - **Tags** (required): Add 1-10 tags that describe your server
   - **Banner** (optional): URL to a banner image
4. Click "Submit"

### Requirements
- You must be the server owner to submit
- Description must be at least 10 characters
- At least one tag is required
- Maximum 10 tags allowed

### Managing Your Listing
- Update your listing by submitting again with new information
- Remove your server from discovery via the server settings
- Verified and featured status are managed by administrators

## Categories
- **Gaming**: Gaming communities and clans
- **Technology**: Tech discussions, programming, development
- **Education**: Learning, tutoring, academic communities
- **Entertainment**: Movies, TV shows, general entertainment
- **Music**: Music production, sharing, discussion
- **Art**: Digital art, traditional art, creative communities
- **Science**: Scientific discussions and communities
- **Community**: General community servers
- **Other**: Servers that don't fit other categories

## Trending Algorithm
Servers are ranked as trending based on:
- Recent member growth (last 7 days)
- Growth rate relative to total members
- Verification status (1.5x multiplier)
- Featured status (2x multiplier)

## API Endpoints

### Public Endpoints (require authentication)
```
GET /api/discovery/servers
  Query params: category, tags, search, verified, minMembers, maxMembers, page, limit

GET /api/discovery/servers/:serverId
  Returns: Server preview with online count

GET /api/discovery/categories
  Returns: List of categories with server counts

GET /api/discovery/trending
  Query params: limit (default 10, max 20)
```

### Owner Endpoints (require server ownership)
```
POST /api/discovery/servers
  Body: { serverId, description, category, tags, banner? }

PATCH /api/discovery/servers/:serverId
  Body: { description?, category?, tags?, banner? }

DELETE /api/discovery/servers/:serverId
```

## Database Schema
```prisma
model ServerDiscovery {
  id          String   @id @default(uuid())
  serverId    String   @unique
  description String   @db.Text
  category    String
  tags        String[]
  memberCount Int      @default(0)
  verified    Boolean  @default(false)
  featured    Boolean  @default(false)
  banner      String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  server Server @relation(...)

  @@index([category])
  @@index([verified])
  @@index([featured])
}
```

## Tips for Server Owners
1. **Write a clear description**: Explain what your server is about and what makes it unique
2. **Choose relevant tags**: Use tags that users might search for
3. **Pick the right category**: This helps users find your server
4. **Keep information updated**: Update your listing if your server's focus changes
5. **Engage with new members**: Welcome users who join from discovery

## Privacy Notes
- Only servers submitted by owners appear in discovery
- Server member counts are publicly visible
- Online user counts are shown in previews
- Server icons and names are public information
