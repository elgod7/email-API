# Docker Deployment Guide

This guide explains how to containerize and deploy the Email API using Docker.

## 📦 Quick Start with Docker

### Prerequisites


- Docker Desktop (Windows/Mac) or Docker Engine (Linux)
- Docker Compose

### 1. Build the Docker Image

```bash
# Build from Dockerfile
docker build -t email-api:1.0.1 .

# Verify build
docker images | grep email-api
```

### 2. Run with Docker Compose (Easiest)

```bash
# Development (with .env file)
docker-compose up -d

# View logs
docker-compose logs -f email-api

# Stop container
docker-compose down
```

### 3. Run Individual Container

```bash
# Run with environment variables
docker run -d \
  --name email-api \
  -p 3000:3000 \
  -e SMTP_HOST=mail.example.com \
  -e IMAP_HOST=mail.example.com \
  -e EMAIL_USER=user@example.com \
  -e EMAIL_PASSWORD=password \
  -e API_KEY=your-secure-key \
  email-api:1.0.1

# Test health
curl http://localhost:3000/health
```

---

## 🏗️ Docker Architecture

### Dockerfile Stages


**Stage 1: Builder**

- Installs dependencies
- Prepares node_modules
- Compiles application


**Stage 2: Production**

- Copies only necessary files
- Runs as non-root user (nodejs)
- Includes health check

- Minimal final image size

### Image Size

- ~500MB uncompressed
- ~200MB compressed (with .tar.gz)

---

## 🚀 Deployment Options

### Option 1: Docker Compose (Local Development)

```bash
# Create .env file
cp .env.example .env
# Edit .env with your credentials

# Start container
docker-compose up -d

# Access API
curl -H "X-API-Key: your-api-key" \
  http://localhost:3000/api/emails/inbox
```

### Option 2: Docker Compose (Production)

```bash
# Set environment variables
export SMTP_HOST=mail.example.com
export IMAP_HOST=mail.example.com
export EMAIL_USER=user@example.com
export EMAIL_PASSWORD=password
export API_KEY=your-secure-key

# Run production compose
docker-compose -f docker-compose.prod.yml up -d

# View logs
docker-compose -f docker-compose.prod.yml logs -f email-api
```

### Option 3: Manual Docker Run

```bash
# Run with all environment variables
docker run -d \
  --name email-api \
  --restart unless-stopped \
  -p 3000:3000 \
  -e SMTP_HOST=mail.example.com \
  -e IMAP_HOST=mail.example.com \
  -e EMAIL_USER=user@example.com \
  -e EMAIL_PASSWORD=password \
  -e API_KEY=your-secure-key \
  -e NODE_ENV=production \
  --health-cmd='curl --fail http://localhost:3000/health || exit 1' \
  --health-interval=30s \
  --health-timeout=10s \
  --health-retries=3 \
  email-api:1.0.1
```

### Option 4: Kubernetes (Advanced)

See the included `k8s/` directory for Kubernetes manifests:

```bash
# Apply Kubernetes deployment
kubectl apply -f k8s/deployment.yaml
kubectl apply -f k8s/service.yaml

# Check status
kubectl get pods -l app=email-api
kubectl get svc email-api
```

---


## 🔧 Configuration

### Environment Variables

All configuration uses environment variables:

```yaml
SMTP_HOST: mail.example.com
SMTP_PORT: 587
SMTP_SECURE: false
SMTP_TLS: true
IMAP_HOST: mail.example.com
IMAP_PORT: 993
EMAIL_USER: user@example.com
EMAIL_PASSWORD: secure-password
API_KEY: 40-character-secure-key
PORT: 3000
NODE_ENV: production
LOG_LEVEL: info
```

### Using .env File

```bash
# Docker Compose reads .env automatically
docker-compose up -d

# Or specify file explicitly
docker-compose --env-file .env.prod up -d
```

### Using Secrets (Docker Swarm)

```bash
# Create secrets
echo "secure-password" | docker secret create email_password -
echo "secure-key" | docker secret create api_key -

# Reference in docker-compose
# email-api:
#   secrets:
#     - email_password
#     - api_key
```


---

## 🔒 Security Best Practices

### Image Security


- ✅ Non-root user (nodejs)
- ✅ Read-only filesystem (optional)
- ✅ No privileged mode
- ✅ Limited capabilities (CAP_DROP)

### Secrets Management


- ✅ Never commit .env files
- ✅ Use Docker secrets in Swarm
- ✅ Use environment variables
- ✅ Rotate API keys regularly

### Network Security

- ✅ Internal network only (docker-compose)
- ✅ Reverse proxy with HTTPS (production)

- ✅ Rate limiting enabled
- ✅ API key validation on all endpoints

---

## 📊 Monitoring

### Health Check

Container includes automatic health check:

```bash
# Manual health check
docker exec email-api \
  node -e "require('http').get('http://localhost:3000/health', (r) => console.log(r.statusCode))"
```

### View Logs

```bash
# Follow logs
docker-compose logs -f email-api

# Last 100 lines
docker-compose logs --tail=100 email-api

# From specific container
docker logs container-id -f
```

### Container Stats

```bash
# CPU and memory usage
docker stats email-api

# Detailed inspection
docker inspect email-api
```

---

## 🛠️ Troubleshooting

### Container Won't Start

```bash
# Check logs
docker logs email-api

# Check environment
docker inspect email-api | grep -A 20 Env

# Verify image
docker run -it email-api:1.0.1 sh
```

### Connection Issues

```bash
# Test from inside container
docker exec email-api \
  curl -v http://localhost:3000/health

# Check network
docker network inspect email-api-network
```

### Performance Issues

```bash
# Check resource usage
docker stats email-api

# Increase limits in docker-compose.yml
# deploy.resources.limits.memory: 2G
```

---

## 📈 Scaling

### Horizontal Scaling (Multiple Instances)

```bash
# Using Docker Compose
docker-compose up -d --scale email-api=3

# Using Docker Swarm
docker service create \
  --name email-api \
  --replicas 3 \
  email-api:1.0.1
```

### Load Balancing (with Nginx)

```nginx
upstream email-api {
  server email-api-1:3000;
  server email-api-2:3000;
  server email-api-3:3000;
}

server {
  listen 80;
  location /api {
    proxy_pass http://email-api;
  }
}
```

---

## 🚢 CI/CD Integration

### GitHub Actions Example

```yaml
name: Build and Push Docker Image

on:
  push:
    tags: ['v*']

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Build Docker image
        run: docker build -t email-api:${{ github.ref_name }} .
      
      - name: Push to registry
        run: docker push email-api:${{ github.ref_name }}
      
      - name: Deploy
        run: docker-compose -f docker-compose.prod.yml up -d
```

---

## 📚 Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Reference](https://docs.docker.com/compose/compose-file/)
- [Node.js in Docker Best Practices](https://nodejs.org/en/docs/guides/nodejs-docker-webapp/)
- [OWASP Docker Security](https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html)

---

## ✅ Checklist

Before deploying to production:

- [ ] Build image: `docker build -t email-api:1.0.1 .`
- [ ] Test image locally: `docker-compose up -d`
- [ ] Verify health check passes
- [ ] Set all required environment variables
- [ ] Use strong API key (40+ characters)
- [ ] Enable HTTPS with reverse proxy
- [ ] Configure logging and monitoring
- [ ] Set resource limits
- [ ] Enable restart policies
- [ ] Test failover and recovery

---

**Last Updated:** April 16, 2026  
**Version:** 1.0.1
