# Monitoring Stack

NEXUS includes a comprehensive monitoring stack with Prometheus, Grafana, and Loki.

## Quick Start

```bash
# Start monitoring stack
./start-monitoring.sh

# Or manually
docker-compose up -d
```

## Access Points

- **Grafana**: http://localhost:3001 (admin/admin)
- **Prometheus**: http://localhost:9090
- **Backend Metrics**: http://localhost:3000/metrics
- **Backend Health**: http://localhost:3000/health

## Dashboards

Pre-configured Grafana dashboards:
1. Application Overview - HTTP metrics, WebSocket connections, response times
2. Database Performance - Query duration, connections, cache hit ratio
3. Redis Performance - Operations, memory usage, cache hit rate
4. Business Metrics - Messages, users, servers, channels

## Documentation

See [MONITORING.md](./MONITORING.md) for complete documentation.
