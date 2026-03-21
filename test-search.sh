#!/bin/bash

echo "Testing Meilisearch Search Implementation"
echo "=========================================="
echo ""

# Check if Meilisearch is running
echo "1. Checking Meilisearch health..."
HEALTH=$(curl -s http://localhost:7700/health)
if [ $? -eq 0 ]; then
    echo "✓ Meilisearch is running: $HEALTH"
else
    echo "✗ Meilisearch is not accessible"
    exit 1
fi

echo ""
echo "2. Testing search endpoints..."
echo ""

# You'll need to replace these with actual tokens and IDs from your test environment
# This is a template for manual testing

echo "To test the search functionality:"
echo ""
echo "# 1. Register a user and get token"
echo 'curl -X POST http://localhost:3000/api/auth/register \\'
echo '  -H "Content-Type: application/json" \\'
echo '  -d '"'"'{"email":"test@example.com","username":"testuser","password":"Password123!"}'"'"
echo ""
echo "# 2. Create a server"
echo 'curl -X POST http://localhost:3000/api/servers \\'
echo '  -H "Authorization: Bearer YOUR_TOKEN" \\'
echo '  -H "Content-Type: application/json" \\'
echo '  -d '"'"'{"name":"Test Server"}'"'"
echo ""
echo "# 3. Create a channel"
echo 'curl -X POST http://localhost:3000/api/servers/SERVER_ID/channels \\'
echo '  -H "Authorization: Bearer YOUR_TOKEN" \\'
echo '  -H "Content-Type: application/json" \\'
echo '  -d '"'"'{"name":"general","type":"TEXT"}'"'"
echo ""
echo "# 4. Send some messages"
echo 'curl -X POST http://localhost:3000/api/channels/CHANNEL_ID/messages \\'
echo '  -H "Authorization: Bearer YOUR_TOKEN" \\'
echo '  -H "Content-Type: application/json" \\'
echo '  -d '"'"'{"channelId":"CHANNEL_ID","content":"Hello world"}'"'"
echo ""
echo "# 5. Search messages"
echo 'curl -X GET "http://localhost:3000/api/search/messages?q=hello&serverId=SERVER_ID" \\'
echo '  -H "Authorization: Bearer YOUR_TOKEN"'
echo ""
echo "# 6. Search with filters"
echo 'curl -X GET "http://localhost:3000/api/search/messages?q=from:testuser%20hello&serverId=SERVER_ID" \\'
echo '  -H "Authorization: Bearer YOUR_TOKEN"'
echo ""
echo "=========================================="
echo "Search implementation is ready for testing!"
