#!/bin/bash

# NEXUS Monitoring Verification Script

echo "🔍 Verifying NEXUS Monitoring Setup..."
echo ""

# Check configuration files
echo "📁 Configuration Files:"
echo "======================"

files=(
  "monitoring/prometheus.yml"
  "monitoring/alerts.yml"
  "monitoring/loki-config.yml"
  "monitoring/promtail-config.yml"
  "monitoring/grafana/datasources/datasources.yml"
  "monitoring/grafana/dashboards/dashboard.yml"
)

for file in "${files[@]}"; do
  if [ -f "$file" ]; then
    echo "✅ $file"
  else
    echo "❌ $file (missing)"
  fi
done

echo ""
echo "📊 Dashboard Files:"
echo "======================"

dashboards=(
  "monitoring/grafana/dashboards/application-overview.json"
  "monitoring/grafana/dashboards/database-performance.json"
  "monitoring/grafana/dashboards/redis-performance.json"
  "monitoring/grafana/dashboards/business-metrics.json"
)

for dashboard in "${dashboards[@]}"; do
  if [ -f "$dashboard" ]; then
    echo "✅ $dashboard"
  else
    echo "❌ $dashboard (missing)"
  fi
done

echo ""
echo "🔧 Backend Integration:"
echo "======================"

backend_files=(
  "packages/backend/src/utils/metrics.ts"
  "packages/backend/src/middleware/metrics.middleware.ts"
  "packages/backend/src/routes/metrics.routes.ts"
  "packages/backend/src/routes/health.routes.ts"
)

for file in "${backend_files[@]}"; do
  if [ -f "$file" ]; then
    echo "✅ $file"
  else
    echo "❌ $file (missing)"
  fi
done

echo ""
echo "📚 Documentation:"
echo "======================"

docs=(
  "MONITORING.md"
  "monitoring/README.md"
  "start-monitoring.sh"
)

for doc in "${docs[@]}"; do
  if [ -f "$doc" ]; then
    echo "✅ $doc"
  else
    echo "❌ $doc (missing)"
  fi
done

echo ""
echo "🐳 Docker Compose Services:"
echo "======================"

services=(
  "prometheus"
  "grafana"
  "loki"
  "promtail"
  "postgres-exporter"
  "redis-exporter"
)

for service in "${services[@]}"; do
  if grep -q "^  $service:" docker-compose.yml; then
    echo "✅ $service"
  else
    echo "❌ $service (not in docker-compose.yml)"
  fi
done

echo ""
echo "✨ Verification complete!"
echo ""
echo "To start the monitoring stack, run:"
echo "  ./start-monitoring.sh"
