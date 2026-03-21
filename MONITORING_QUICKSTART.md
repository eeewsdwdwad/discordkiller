# NEXUS Monitoring - Quick Start Guide

## 🚀 Start Monitoring in 3 Steps

### Step 1: Start the Monitoring Stack
```bash
./start-monitoring.sh
```

This starts:
- Prometheus (metrics collection)
- Grafana (visualization)
- Loki (log aggregation)
- Promtail (log shipping)
- PostgreSQL Exporter
- Redis Exporter

### Step 2: Start the Backend
```bash
cd packages/backend
pnpm dev
```

### Step 3: Access Grafana
Open http://localhost:3001 in your browser
- Username: `admin`
- Password: `admin` (change on first login)

## 📊 View Your Dashboards

Navigate to **Dashboards → Browse** and select:

1. **Application Overview** - See HTTP requests, errors, response times
2. **Database Performance** - Monitor query performance and connections
3. **Redis Performance** - Track cache hit rates and memory usage
4. **Business Metrics** - View messages, users, and platform activity

## 🔍 Check System Health

### Backend Health
```bash
curl http://localhost:3000/health
```

### Prometheus Metrics
```bash
curl http://localhost:3000/metrics
```

### Prometheus Targets
Open http://localhost:9090/targets to see all monitored services

## 📈 What's Being Monitored

### Automatic Metrics Collection
- ✅ All HTTP requests (duration, status, rate)
- ✅ WebSocket connections (active count, messages)
- ✅ Database queries (duration, count by operation)
- ✅ Redis operations (duration, count by type)
- ✅ Message creation (rate by channel type)
- ✅ System resources (CPU, memory)

### Health Checks
- ✅ Database connectivity
- ✅ Redis connectivity
- ✅ System memory and CPU
- ✅ Overall application health

### Pre-configured Alerts
- ⚠️ High error rate (>5%)
- ⚠️ Slow response times (>1s)
- ⚠️ Database/Redis down
- ⚠️ High memory usage
- ⚠️ Slow database queries

## 🛠️ Troubleshooting

### Metrics not showing?
1. Check Prometheus targets: http://localhost:9090/targets
2. Verify backend is running: `curl http://localhost:3000/health`
3. Check logs: `docker logs nexus-prometheus`

### Grafana not loading?
1. Check if Grafana is running: `docker ps | grep grafana`
2. Check logs: `docker logs nexus-grafana`
3. Restart: `docker-compose restart grafana`

### Need help?
See [MONITORING.md](./MONITORING.md) for detailed documentation.

## 🎯 Next Steps

1. **Customize Dashboards** - Modify existing dashboards or create new ones
2. **Set Up Alerts** - Configure Alertmanager for notifications
3. **Adjust Thresholds** - Edit `monitoring/alerts.yml` for your needs
4. **Production Setup** - See MONITORING.md for production best practices

---

**That's it!** Your monitoring stack is ready to use. 🎉
