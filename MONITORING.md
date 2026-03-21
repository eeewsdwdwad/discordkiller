# NEXUS Monitoring Guide

This document describes the monitoring stack for NEXUS and how to use it.

## Overview

NEXUS uses a comprehensive monitoring stack consisting of:
- **Prometheus**: Metrics collection and storage
- **Grafana**: Visualization and dashboards
- **Loki**: Log aggregation
- **Promtail**: Log shipping
- **Exporters**: PostgreSQL and Redis metrics exporters

## Quick Start

### Starting the Monitoring Stack

```bash
docker-compose up -d
```

This will start all services including the monitoring stack.

### Accessing the Tools

- **Grafana**: http://localhost:3001
  - Username: `admin`
  - Password: `admin` (change on first login)

- **Prometheus**: http://localhost:9090

- **Loki**: http://localhost:3100

## Dashboards

Grafana comes pre-configured with four dashboards:

### 1. Application Overview
**Purpose**: High-level view of application health and performance

**Key Metrics**:
- Request rate (requests/second)
- Error rate (4xx and 5xx errors)
- Response time percentiles (p50, p95, p99)
- Active WebSocket connections
- Messages per second
- Memory usage

**Use Cases**:
- Quick health check
- Identifying traffic spikes
- Detecting error rate increases
- Monitoring real-time user activity

### 2. Database Performance
**Purpose**: PostgreSQL database monitoring

**Key Metrics**:
- Query duration (p95)
- Active database connections
- Query rate
- Database size
- Transaction rate (commits/rollbacks)
- Cache hit ratio

**Use Cases**:
- Identifying slow queries
- Monitoring connection pool usage
- Detecting database performance degradation
- Optimizing query performance

### 3. Redis Performance
**Purpose**: Redis cache monitoring

**Key Metrics**:
- Operations rate
- Memory usage
- Cache hit rate
- Connected clients
- Keys by database
- Evicted keys

**Use Cases**:
- Monitoring cache effectiveness
- Detecting memory issues
- Optimizing cache configuration
- Identifying cache misses

### 4. Business Metrics
**Purpose**: Application-specific business metrics

**Key Metrics**:
- Messages per second
- Total messages
- Active WebSocket connections
- WebSocket message types
- Active servers
- Active channels
- Active users
- User registrations

**Use Cases**:
- Understanding user engagement
- Monitoring platform growth
- Identifying usage patterns
- Business intelligence

## Metrics Endpoints

### Application Metrics
```
GET http://localhost:3000/metrics
```

Returns Prometheus-formatted metrics for the NEXUS backend.

### Health Checks

#### Health Check
```
GET http://localhost:3000/health
```

Returns overall system health including database and Redis connectivity.

Response:
```json
{
  "status": "healthy",
  "timestamp": "2026-03-21T12:00:00.000Z",
  "uptime": 3600,
  "services": {
    "database": {
      "status": "up",
      "responseTime": 5
    },
    "redis": {
      "status": "up",
      "responseTime": 2
    }
  },
  "system": {
    "memory": {
      "used": 134217728,
      "total": 268435456,
      "percentage": 50
    },
    "cpu": {...}
  }
}
```

#### Readiness Probe
```
GET http://localhost:3000/ready
```

Returns 200 if the application is ready to serve traffic.

#### Liveness Probe
```
GET http://localhost:3000/live
```

Returns 200 if the application is alive.

## Alerting Rules

The following alerts are configured in Prometheus:

### Critical Alerts

#### HighErrorRate
- **Condition**: Error rate > 5% for 5 minutes
- **Action**: Investigate application logs and recent deployments

#### DatabaseDown
- **Condition**: PostgreSQL is unreachable for 1 minute
- **Action**: Check database container and connectivity

#### RedisDown
- **Condition**: Redis is unreachable for 1 minute
- **Action**: Check Redis container and connectivity

### Warning Alerts

#### HighResponseTime
- **Condition**: p95 response time > 1 second for 5 minutes
- **Action**: Check for slow queries or high load

#### HighMemoryUsage
- **Condition**: Memory usage > 512MB for 5 minutes
- **Action**: Check for memory leaks or increase resources

#### HighWebSocketConnections
- **Condition**: Active WebSocket connections > 1000 for 5 minutes
- **Action**: Monitor for potential DDoS or scale resources

#### SlowDatabaseQueries
- **Condition**: p95 query time > 0.5 seconds for 5 minutes
- **Action**: Identify and optimize slow queries

## Metrics Reference

### HTTP Metrics
- `http_request_duration_seconds`: Request duration histogram
- `http_requests_total`: Total HTTP requests counter

### WebSocket Metrics
- `websocket_connections_active`: Active WebSocket connections gauge
- `websocket_messages_total`: Total WebSocket messages counter

### Message Metrics
- `messages_total`: Total messages sent counter
- `messages_per_second`: Current message rate gauge

### Database Metrics
- `db_query_duration_seconds`: Database query duration histogram
- `db_queries_total`: Total database queries counter
- `db_connection_pool_size`: Connection pool size gauge

### Redis Metrics
- `redis_operation_duration_seconds`: Redis operation duration histogram
- `redis_operations_total`: Total Redis operations counter

### Business Metrics
- `active_servers_total`: Total active servers gauge
- `active_channels_total`: Total active channels gauge
- `active_users_total`: Total active users gauge
- `user_registrations_total`: Total user registrations counter

## Troubleshooting

### Metrics Not Appearing

1. Check if Prometheus is scraping the backend:
   ```bash
   curl http://localhost:9090/api/v1/targets
   ```

2. Verify the backend metrics endpoint:
   ```bash
   curl http://localhost:3000/metrics
   ```

3. Check Prometheus logs:
   ```bash
   docker logs nexus-prometheus
   ```

### Grafana Dashboard Not Loading

1. Check if datasources are configured:
   - Go to Configuration → Data Sources in Grafana
   - Verify Prometheus and Loki are listed and working

2. Check Grafana logs:
   ```bash
   docker logs nexus-grafana
   ```

### Logs Not Appearing in Loki

1. Check Promtail is running:
   ```bash
   docker ps | grep promtail
   ```

2. Verify log files exist:
   ```bash
   ls -la logs/
   ```

3. Check Promtail logs:
   ```bash
   docker logs nexus-promtail
   ```

### High Memory Usage

1. Check container memory usage:
   ```bash
   docker stats
   ```

2. Review Prometheus retention settings in `monitoring/prometheus.yml`

3. Consider reducing scrape intervals or metric retention

### Database Connection Issues

1. Verify PostgreSQL exporter configuration:
   ```bash
   docker logs nexus-postgres-exporter
   ```

2. Test database connectivity:
   ```bash
   docker exec nexus-postgres pg_isready -U nexus
   ```

### Redis Connection Issues

1. Verify Redis exporter configuration:
   ```bash
   docker logs nexus-redis-exporter
   ```

2. Test Redis connectivity:
   ```bash
   docker exec nexus-redis redis-cli ping
   ```

## Best Practices

1. **Regular Monitoring**: Check dashboards daily for anomalies
2. **Alert Tuning**: Adjust alert thresholds based on your traffic patterns
3. **Retention Policy**: Configure appropriate data retention in Prometheus
4. **Backup**: Regularly backup Grafana dashboards and Prometheus data
5. **Security**: Change default Grafana password immediately
6. **Resource Limits**: Set appropriate resource limits for monitoring containers
7. **Log Rotation**: Configure log rotation for application logs

## Advanced Configuration

### Custom Dashboards

To create custom dashboards:
1. Log into Grafana
2. Click "+" → "Dashboard"
3. Add panels with PromQL queries
4. Save the dashboard
5. Export as JSON and save to `monitoring/grafana/dashboards/`

### Custom Alerts

To add custom alerts:
1. Edit `monitoring/alerts.yml`
2. Add new alert rules following the existing format
3. Restart Prometheus:
   ```bash
   docker-compose restart prometheus
   ```

### Scaling Considerations

For production deployments:
- Use external Prometheus storage (e.g., Thanos, Cortex)
- Configure Grafana with external database
- Set up Alertmanager for notifications
- Use persistent volumes for data
- Configure backup and disaster recovery

## Support

For issues or questions:
- Check the troubleshooting section above
- Review Prometheus and Grafana documentation
- Check application logs: `docker logs nexus-backend`
- Review monitoring stack logs
