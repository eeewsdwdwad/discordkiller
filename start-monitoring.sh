#!/bin/bash

# NEXUS Monitoring Stack Startup Script

echo "🚀 Starting NEXUS Monitoring Stack..."

# Start all services
docker-compose up -d

echo ""
echo "⏳ Waiting for services to be ready..."
sleep 10

# Check service health
echo ""
echo "📊 Service Status:"
echo "===================="

# Check Prometheus
if curl -s http://localhost:9090/-/healthy > /dev/null 2>&1; then
    echo "✅ Prometheus: http://localhost:9090"
else
    echo "❌ Prometheus: Not ready"
fi

# Check Grafana
if curl -s http://localhost:3001/api/health > /dev/null 2>&1; then
    echo "✅ Grafana: http://localhost:3001 (admin/admin)"
else
    echo "❌ Grafana: Not ready"
fi

# Check Loki
if curl -s http://localhost:3100/ready > /dev/null 2>&1; then
    echo "✅ Loki: http://localhost:3100"
else
    echo "❌ Loki: Not ready"
fi

# Check Backend Health
if curl -s http://localhost:3000/health > /dev/null 2>&1; then
    echo "✅ Backend Health: http://localhost:3000/health"
else
    echo "⚠️  Backend: Not running (start with: cd packages/backend && pnpm dev)"
fi

# Check Backend Metrics
if curl -s http://localhost:3000/metrics > /dev/null 2>&1; then
    echo "✅ Backend Metrics: http://localhost:3000/metrics"
else
    echo "⚠️  Backend Metrics: Not available"
fi

echo ""
echo "📈 Quick Links:"
echo "===================="
echo "Grafana Dashboards: http://localhost:3001/dashboards"
echo "Prometheus Targets: http://localhost:9090/targets"
echo "Prometheus Alerts:  http://localhost:9090/alerts"
echo ""
echo "📚 Documentation: See MONITORING.md for detailed information"
echo ""
echo "✨ Monitoring stack is ready!"
