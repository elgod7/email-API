# VPS Deployment Guide - Email API with Docker Compose

This guide explains how to deploy the Email API to a Virtual Private Server (VPS) using Docker and Docker Compose.

## 📋 Prerequisites

### VPS Requirements
- **OS**: Ubuntu 20.04+ or similar Linux distribution
- **CPU**: 1+ cores
- **RAM**: 512MB+ (1GB+ recommended)
- **Disk**: 10GB+ free space
- **Port 3000**: Available and not blocked by firewall
- **SSH Access**: Ability to SSH into your VPS

### Software Requirements
- Docker Engine 20.10+
- Docker Compose 2.0+
- Git (optional, for cloning repository)

---

## 🚀 Step 1: Install Docker and Docker Compose

### SSH into Your VPS

```bash
ssh root@your-vps-ip-address
# or
ssh your-username@your-vps-ip-address
```

### Update System

```bash
sudo apt update && sudo apt upgrade -y
```

### Install Docker

```bash
# Add Docker's official GPG key
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo apt-key add -

# Add Docker repository
sudo add-apt-repository "deb [arch=amd64] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable"

# Install Docker
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io

# Add your user to docker group (optional, to avoid sudo)
sudo usermod -aG docker $USER
newgrp docker
```

### Install Docker Compose

```bash
# Download latest Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose

# Make it executable
sudo chmod +x /usr/local/bin/docker-compose

# Verify installation
docker-compose --version
```

---

## 🚀 Step 2: Clone or Upload Email API

### Option A: Clone from GitHub

```bash
cd /opt
sudo git clone https://github.com/yourusername/email-api.git
cd email-api
```

### Option B: Upload via SCP

```bash
# From your local machine
scp -r email-api/ root@your-vps-ip:/opt/

# Then SSH and navigate
ssh root@your-vps-ip
cd /opt/email-api
```

### Option C: Upload as ZIP

```bash
# Upload zip file to VPS and extract
unzip email-api.zip
cd email-api
```

---

## 🚀 Step 3: Configure Environment Variables

### Create .env File

```bash
# Create .env in the email-api directory
nano .env
```

### Add Your Configuration

```env
# SMTP Configuration
SMTP_HOST=mail.yourdomain.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_TLS=true

# IMAP Configuration
IMAP_HOST=mail.yourdomain.com
IMAP_PORT=993

# Email Account Credentials
EMAIL_USER=your-email@yourdomain.com
EMAIL_PASSWORD=your-app-specific-password

# API Configuration
API_KEY=your-40-character-secret-key-here
PORT=3000
NODE_ENV=production

# Logging
LOG_LEVEL=info
```

**Generate secure API key:**
```bash
node generate-api-key.js
```

---

## 🚀 Step 4: Build and Start Docker Container

### Build Docker Image

```bash
# Build image on VPS
docker build -t email-api:1.0.1 .

# Or pull from Docker Hub (if pushed)
docker pull yourusername/email-api:1.0.1 && \
docker tag yourusername/email-api:1.0.1 email-api:1.0.1
```

### Start with Docker Compose (Production)

```bash
# Start container
docker-compose -f docker-compose.prod.yml up -d

# View logs
docker-compose logs -f email-api

# Check if running
docker ps | grep email-api
```

### Verify Health Check

```bash
# Wait 10 seconds for startup
sleep 10

# Test health endpoint
curl http://localhost:3000/health

# Expected response:
# {"status":"ok","timestamp":"2026-04-16T...","uptime":...}
```

---

## 🔐 Step 5: Setup Reverse Proxy (HTTPS)

### Install Nginx

```bash
sudo apt install -y nginx
```

### Create Nginx Configuration

```bash
sudo nano /etc/nginx/sites-available/email-api
```

### Configuration Content

```nginx
upstream email_api_backend {
    server 127.0.0.1:3000;
}

server {
    listen 80;
    listen [::]:80;
    server_name your-domain.com www.your-domain.com;

    # Redirect HTTP to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name your-domain.com www.your-domain.com;

    # SSL Certificates (obtain from Let's Encrypt)
    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;

    # SSL Configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    # Security Headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;

    location / {
        proxy_pass http://email_api_backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # Health check endpoint (no auth required)
    location /health {
        proxy_pass http://email_api_backend;
        access_log off;
    }

    # API endpoints (with rate limiting)
    location /api/ {
        proxy_pass http://email_api_backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;

        # Rate limiting
        limit_req zone=api_limit burst=20 nodelay;
    }
}

# Rate limiting zones
limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;
```

### Enable Nginx Site

```bash
sudo ln -s /etc/nginx/sites-available/email-api /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### Install SSL Certificate (Let's Encrypt)

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obtain certificate
sudo certbot certonly --nginx -d your-domain.com -d www.your-domain.com

# Auto-renew
sudo systemctl enable certbot.timer
```

---

## 📊 Step 6: Setup Monitoring and Logs

### View Docker Logs

```bash
# Follow logs in real-time
docker-compose logs -f email-api

# View last 100 lines
docker-compose logs --tail=100 email-api

# Save logs to file
docker-compose logs email-api > logs.txt
```

### Setup Log Rotation

```bash
# Create log rotation config
sudo nano /etc/logrotate.d/email-api
```

```
/opt/email-api/logs/*.log {
    daily
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 root root
    sharedscripts
}
```

### Monitor Resource Usage

```bash
# Check CPU and memory
docker stats email-api

# Check disk space
df -h

# Check container status
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
```

---

## 🔄 Step 7: Scheduled Backups

### Backup Docker Volumes

```bash
# Create backup directory
sudo mkdir -p /backups/email-api
sudo chmod 700 /backups/email-api

# Backup script
sudo nano /usr/local/bin/backup-email-api.sh
```

```bash
#!/bin/bash
BACKUP_DIR="/backups/email-api"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

# Backup container data
docker cp email-api:/app /backups/email-api/app_$TIMESTAMP

# Keep only last 7 days
find /backups/email-api -name "app_*" -mtime +7 -exec rm -rf {} \;

echo "Backup completed: $TIMESTAMP"
```

### Schedule Daily Backup

```bash
sudo chmod +x /usr/local/bin/backup-email-api.sh

# Add to crontab
sudo crontab -e
```

```
# Backup at 2 AM daily
0 2 * * * /usr/local/bin/backup-email-api.sh >> /var/log/email-api-backup.log 2>&1
```

---

## 🚨 Step 8: Setup Alerts

### Health Check Monitor

```bash
# Create monitoring script
nano /usr/local/bin/check-email-api.sh
```

```bash
#!/bin/bash

# Check if API is running
if ! docker ps | grep -q email-api; then
    echo "ERROR: Email API container is not running"
    # Restart container
    docker-compose -f /opt/email-api/docker-compose.prod.yml up -d
    # Send alert email or notification
fi

# Check health endpoint
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/health)

if [ $HTTP_CODE -ne 200 ]; then
    echo "ERROR: Health check failed with code $HTTP_CODE"
    # Send alert
fi
```

### Schedule Health Checks

```bash
# Add to crontab (every 5 minutes)
*/5 * * * * /usr/local/bin/check-email-api.sh
```

---

## 🌐 Step 9: Firewall Configuration

### UFW Firewall Rules

```bash
# Enable UFW
sudo ufw enable

# Allow SSH
sudo ufw allow 22/tcp

# Allow HTTP
sudo ufw allow 80/tcp

# Allow HTTPS
sudo ufw allow 443/tcp

# Check status
sudo ufw status
```

### Restrict to Specific IPs (Optional)

```bash
# Allow API access only from specific IPs
sudo ufw allow from 203.0.113.4 to any port 3000

# Check rules
sudo ufw show added
```

---

## 📈 Step 10: Performance Optimization

### Increase File Descriptors

```bash
# Edit system limits
sudo nano /etc/security/limits.conf

# Add lines
* soft nofile 65536
* hard nofile 65536
* soft nproc 65536
* hard nproc 65536
```

### Optimize Docker Compose

```yaml
# In docker-compose.prod.yml
services:
  email-api:
    # Increase resource limits if needed
    deploy:
      resources:
        limits:
          cpus: '2'
          memory: 2G
        reservations:
          cpus: '1'
          memory: 1G
```

### Enable Swap (if low RAM)

```bash
# Create 2GB swap file
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile

# Make permanent
echo "/swapfile none swap sw 0 0" | sudo tee -a /etc/fstab
```

---

## 🔑 Step 11: Secure Credentials

### Use Environment File

```bash
# Create secure .env file
sudo mkdir -p /opt/email-api/.secrets
sudo nano /opt/email-api/.secrets/prod.env

# Set permissions
sudo chmod 600 /opt/email-api/.secrets/prod.env
sudo chown root:root /opt/email-api/.secrets/prod.env
```

### Use Docker Secrets (Advanced)

```bash
# Create secrets
echo "your-email@example.com" | docker secret create email_user -
echo "your-password" | docker secret create email_password -
echo "your-api-key" | docker secret create api_key -

# Reference in docker-compose
# services:
#   email-api:
#     secrets:
#       - email_user
#       - email_password
#       - api_key
```

---

## 📝 Useful Commands

### Restart Container

```bash
cd /opt/email-api
docker-compose -f docker-compose.prod.yml restart email-api
```

### Stop Container

```bash
docker-compose -f docker-compose.prod.yml down
```

### Update Application

```bash
# Pull latest code
git pull origin main

# Rebuild image
docker build -t email-api:1.0.2 .

# Stop old container
docker-compose down

# Update tag in docker-compose.prod.yml
# Start new container
docker-compose -f docker-compose.prod.yml up -d
```

### View Container Shell

```bash
docker exec -it email-api /bin/sh
```

### Update Dependencies

```bash
docker exec email-api npm update
docker-compose restart email-api
```

---

## 🐛 Troubleshooting

### Container Won't Start

```bash
# Check logs
docker-compose logs email-api

# Check if port is in use
sudo lsof -i :3000

# Check environment variables
docker inspect email-api | grep -A 20 "Env"
```

### High Memory Usage

```bash
# Check memory consumption
docker stats email-api

# Restart container
docker-compose restart email-api

# Increase limits in docker-compose.prod.yml
```

### Email Connection Issues

```bash
# Test SMTP connection from inside container
docker exec email-api \
  node -e "require('./src/services/EmailService.js').ping()"

# Check logs for connection errors
docker-compose logs email-api | grep -i error
```

---

## ✅ VPS Deployment Checklist

Before going live:

- [ ] Docker and Docker Compose installed
- [ ] Email API cloned/uploaded to VPS
- [ ] .env file configured with real credentials
- [ ] API key generated (40+ characters)
- [ ] Docker image built successfully
- [ ] Container starts and health check passes
- [ ] Nginx configured as reverse proxy
- [ ] SSL certificate installed (Let's Encrypt)
- [ ] Firewall rules configured
- [ ] Backups scheduled
- [ ] Health monitoring setup
- [ ] Domain points to VPS IP
- [ ] Test full workflow (send/read email)
- [ ] Monitor logs for errors

---

## 📞 Support Commands

```bash
# Get VPS IP
curl https://api.ipify.org

# Check Docker version
docker --version

# Check all services
systemctl status docker
systemctl status nginx

# Tail logs in real-time
tail -f /var/log/syslog | grep email-api

# Monitor all containers
watch docker ps
```

---

**Last Updated:** April 16, 2026  
**Version:** 1.0.1
