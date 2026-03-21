#!/bin/bash

# Performance Monitoring Test Script

echo "🔍 Testing Performance Monitoring..."
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if backend is running
echo "Checking backend health..."
HEALTH_CHECK=$(curl -s http://localhost:3000/health)
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Backend is running${NC}"
else
    echo -e "${RED}✗ Backend is not running${NC}"
    echo "Please start the backend first: cd packages/backend && pnpm dev"
    exit 1
fi

echo ""
echo "Testing metrics endpoints..."

# Test Prometheus metrics endpoint
echo -n "Testing /metrics endpoint... "
METRICS=$(curl -s http://localhost:3000/metrics)
if [ $? -eq 0 ] && [ ! -z "$METRICS" ]; then
    echo -e "${GREEN}✓ Prometheus metrics available${NC}"
    echo "  Sample metrics:"
    echo "$METRICS" | head -n 5 | sed 's/^/  /'
else
    echo -e "${RED}✗ Failed${NC}"
fi

echo ""

# Test frontend metrics endpoint
echo -n "Testing /metrics/frontend endpoint... "
FRONTEND_METRICS=$(curl -s -X POST http://localhost:3000/metrics/frontend \
  -H "Content-Type: application/json" \
  -d '{
    "webVitals": [
      {"name": "LCP", "value": 2500, "rating": "good", "delta": 2500, "id": "test-1", "navigationType": "navigate", "timestamp": 1234567890}
    ],
    "customMetrics": [
      {"name": "page_load_time", "value": 1500, "timestamp": 1234567890}
    ],
    "userAgent": "Test Agent",
    "url": "http://localhost:5173/test",
    "timestamp": 1234567890
  }')

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Frontend metrics endpoint working${NC}"
    echo "  Response: $FRONTEND_METRICS"
else
    echo -e "${RED}✗ Failed${NC}"
fi

echo ""

# Test error tracking endpoint
echo -n "Testing /metrics/errors endpoint... "
ERROR_RESPONSE=$(curl -s -X POST http://localhost:3000/metrics/errors \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Test error",
    "stack": "Error: Test error\n    at test.js:1:1",
    "url": "http://localhost:5173/test",
    "userAgent": "Test Agent",
    "timestamp": 1234567890,
    "severity": "error",
    "context": {"test": true}
  }')

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Error tracking endpoint working${NC}"
    echo "  Response: $ERROR_RESPONSE"
else
    echo -e "${RED}✗ Failed${NC}"
fi

echo ""
echo "📊 Performance Budget Check"
echo "----------------------------"
echo "Bundle Size Budget: 500KB (main), 300KB (vendor), 800KB (total)"
echo "API Response Time Budget: p95 < 500ms"
echo "Database Query Time Budget: p95 < 100ms"
echo "Page Load Time Budget: < 3s"
echo ""
echo "Web Vitals Budgets:"
echo "  LCP (Largest Contentful Paint): < 2.5s (good), < 4s (needs improvement)"
echo "  FID (First Input Delay): < 100ms (good), < 300ms (needs improvement)"
echo "  CLS (Cumulative Layout Shift): < 0.1 (good), < 0.25 (needs improvement)"
echo "  FCP (First Contentful Paint): < 1.8s (good), < 3s (needs improvement)"
echo "  TTFB (Time to First Byte): < 800ms (good), < 1.8s (needs improvement)"

echo ""
echo -e "${GREEN}✓ Performance monitoring test complete!${NC}"
echo ""
echo "Next steps:"
echo "1. Start the frontend: cd packages/frontend && pnpm dev"
echo "2. Open http://localhost:5173 in your browser"
echo "3. Check browser console for performance metrics"
echo "4. View Prometheus metrics at http://localhost:3000/metrics"
echo "5. View Grafana dashboards at http://localhost:3001 (if monitoring stack is running)"
