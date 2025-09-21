# 草莓电商微信小程序部署指南

## 项目概述

本项目是一个完整的草莓电商微信小程序解决方案，包含前端微信小程序和后端Node.js服务。项目采用现代化的技术栈，提供完整的电商功能。

### 技术栈

**前端（微信小程序）：**
- 微信小程序原生开发
- TypeScript
- SCSS样式
- 微信小程序API

**后端（Node.js）：**
- Node.js + Koa2
- MySQL数据库
- Sequelize ORM
- JWT身份验证
- 微信支付集成

## 环境要求

### 开发环境
- Node.js 16.0+ 
- MySQL 5.7+
- 微信开发者工具
- Git

### 生产环境
- Linux服务器（推荐Ubuntu 20.04+）
- Node.js 16.0+
- MySQL 5.7+
- Nginx（反向代理）
- PM2（进程管理）

## 部署步骤

### 1. 后端服务部署

#### 1.1 服务器准备

```bash
# 更新系统包
sudo apt update && sudo apt upgrade -y

# 安装Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 安装MySQL
sudo apt install mysql-server -y

# 安装Nginx
sudo apt install nginx -y

# 安装PM2
sudo npm install -g pm2
```

#### 1.2 数据库配置

```bash
# 登录MySQL
sudo mysql -u root -p

# 创建数据库
CREATE DATABASE strawberry_ecommerce CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# 创建用户（可选，建议使用专用用户）
CREATE USER 'strawberry_user'@'localhost' IDENTIFIED BY 'your_secure_password';
GRANT ALL PRIVILEGES ON strawberry_ecommerce.* TO 'strawberry_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

#### 1.3 后端代码部署

```bash
# 克隆项目
git clone <your-repository-url>
cd miniprogram-2

# 进入后端目录
cd backend

# 安装依赖
npm install

# 复制环境配置文件
cp env.example .env

# 编辑环境配置
nano .env
```

#### 1.4 环境配置

编辑 `.env` 文件，配置以下参数：

```env
# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_NAME=strawberry_ecommerce
DB_USER=strawberry_user
DB_PASSWORD=your_secure_password

# JWT配置
JWT_SECRET=your_very_secure_jwt_secret_key_here
JWT_EXPIRES_IN=7d

# 微信小程序配置
WECHAT_APPID=your_wechat_appid
WECHAT_SECRET=your_wechat_secret

# 微信支付配置
WECHAT_MCHID=your_merchant_id
WECHAT_KEY=your_merchant_key
WECHAT_NOTIFY_URL=https://yourdomain.com/api/payment/notify

# 服务器配置
PORT=3000
NODE_ENV=production

# 文件上传配置
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=5242880

# 其他配置
API_PREFIX=/api
```

#### 1.5 数据库初始化

```bash
# 同步数据库模型
npm run migrate

# 可选：导入初始数据
npm run seed
```

#### 1.6 启动服务

```bash
# 开发环境启动
npm run dev

# 生产环境启动
npm start

# 使用PM2管理进程
pm2 start src/app.js --name "strawberry-backend"
pm2 save
pm2 startup
```

### 2. 前端小程序部署

#### 2.1 微信开发者工具配置

1. 下载并安装[微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)

2. 打开微信开发者工具，选择"导入项目"

3. 选择项目目录：`miniprogram-2/miniprogram`

4. 填写项目信息：
   - AppID：你的微信小程序AppID
   - 项目名称：莓好时光
   - 开发模式：小程序

#### 2.2 配置API地址

编辑 `miniprogram/utils/util.ts` 文件，修改API地址：

```typescript
// 修改API基础地址
const API_BASE_URL = 'https://yourdomain.com/api'; // 生产环境API地址
```

#### 2.3 微信小程序配置

1. **配置服务器域名**
   - 登录[微信公众平台](https://mp.weixin.qq.com/)
   - 进入"开发" -> "开发管理" -> "开发设置"
   - 在"服务器域名"中添加你的API域名

2. **配置业务域名**
   - 在"业务域名"中添加你的域名（用于web-view组件）

3. **配置支付功能**
   - 在"功能" -> "微信支付"中配置支付参数
   - 确保商户号、密钥等配置正确

#### 2.4 上传代码

1. 在微信开发者工具中点击"上传"
2. 填写版本号和项目备注
3. 上传成功后，在微信公众平台提交审核

### 3. Nginx配置

#### 3.1 创建Nginx配置文件

```bash
sudo nano /etc/nginx/sites-available/strawberry-ecommerce
```

#### 3.2 Nginx配置内容

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    # 重定向到HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    # SSL证书配置
    ssl_certificate /path/to/your/certificate.crt;
    ssl_certificate_key /path/to/your/private.key;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES128-GCM-SHA256:ECDHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;

    # 安全头
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;

    # API代理
    location /api/ {
        proxy_pass http://localhost:3000/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
    }

    # 静态文件
    location /uploads/ {
        alias /path/to/your/project/backend/uploads/;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # 健康检查
    location /health {
        proxy_pass http://localhost:3000/health;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 默认页面
    location / {
        root /var/www/html;
        index index.html;
        try_files $uri $uri/ =404;
    }
}
```

#### 3.3 启用配置

```bash
# 创建软链接
sudo ln -s /etc/nginx/sites-available/strawberry-ecommerce /etc/nginx/sites-enabled/

# 测试配置
sudo nginx -t

# 重启Nginx
sudo systemctl restart nginx
sudo systemctl enable nginx
```

### 4. SSL证书配置

#### 4.1 使用Let's Encrypt（推荐）

```bash
# 安装Certbot
sudo apt install certbot python3-certbot-nginx -y

# 获取SSL证书
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# 设置自动续期
sudo crontab -e
# 添加以下行
0 12 * * * /usr/bin/certbot renew --quiet
```

#### 4.2 手动配置SSL证书

如果你有自己的SSL证书，将证书文件上传到服务器并配置Nginx。

### 5. 监控和日志

#### 5.1 PM2监控

```bash
# 查看PM2状态
pm2 status

# 查看日志
pm2 logs strawberry-backend

# 监控面板
pm2 monit
```

#### 5.2 日志配置

```bash
# 创建日志目录
mkdir -p /var/log/strawberry-ecommerce

# 配置日志轮转
sudo nano /etc/logrotate.d/strawberry-ecommerce
```

日志轮转配置：

```
/var/log/strawberry-ecommerce/*.log {
    daily
    missingok
    rotate 52
    compress
    delaycompress
    notifempty
    create 644 www-data www-data
    postrotate
        pm2 reload strawberry-backend
    endscript
}
```

### 6. 安全配置

#### 6.1 防火墙配置

```bash
# 启用UFW防火墙
sudo ufw enable

# 允许SSH
sudo ufw allow ssh

# 允许HTTP和HTTPS
sudo ufw allow 80
sudo ufw allow 443

# 查看状态
sudo ufw status
```

#### 6.2 MySQL安全配置

```bash
# 运行安全脚本
sudo mysql_secure_installation
```

#### 6.3 定期备份

创建备份脚本：

```bash
sudo nano /usr/local/bin/backup-strawberry.sh
```

```bash
#!/bin/bash
BACKUP_DIR="/backup/strawberry-ecommerce"
DATE=$(date +%Y%m%d_%H%M%S)

# 创建备份目录
mkdir -p $BACKUP_DIR

# 备份数据库
mysqldump -u strawberry_user -p strawberry_ecommerce > $BACKUP_DIR/db_backup_$DATE.sql

# 备份代码
tar -czf $BACKUP_DIR/code_backup_$DATE.tar.gz /path/to/your/project

# 删除7天前的备份
find $BACKUP_DIR -name "*.sql" -mtime +7 -delete
find $BACKUP_DIR -name "*.tar.gz" -mtime +7 -delete

echo "Backup completed: $DATE"
```

设置定时任务：

```bash
sudo crontab -e
# 添加以下行（每天凌晨2点备份）
0 2 * * * /usr/local/bin/backup-strawberry.sh
```

### 7. 性能优化

#### 7.1 数据库优化

```sql
-- 为常用查询字段添加索引
CREATE INDEX idx_products_category_status ON products(category_id, status);
CREATE INDEX idx_products_hot_new ON products(is_hot, is_new);
CREATE INDEX idx_orders_user_status ON orders(user_id, status);
CREATE INDEX idx_carts_user_product ON carts(user_id, product_id);
```

#### 7.2 Redis缓存（可选）

```bash
# 安装Redis
sudo apt install redis-server -y

# 配置Redis
sudo nano /etc/redis/redis.conf
```

在后端代码中添加Redis缓存支持。

#### 7.3 CDN配置

对于图片等静态资源，建议使用CDN服务：

1. 注册CDN服务商（如阿里云CDN、腾讯云CDN）
2. 配置域名和源站
3. 修改小程序中的图片URL

### 8. 故障排除

#### 8.1 常见问题

1. **服务无法启动**
   ```bash
   # 检查端口占用
   sudo netstat -tlnp | grep :3000
   
   # 检查PM2状态
   pm2 status
   pm2 logs strawberry-backend
   ```

2. **数据库连接失败**
   ```bash
   # 检查MySQL状态
   sudo systemctl status mysql
   
   # 测试数据库连接
   mysql -u strawberry_user -p strawberry_ecommerce
   ```

3. **Nginx配置错误**
   ```bash
   # 测试Nginx配置
   sudo nginx -t
   
   # 查看Nginx错误日志
   sudo tail -f /var/log/nginx/error.log
   ```

#### 8.2 日志查看

```bash
# PM2日志
pm2 logs strawberry-backend

# Nginx日志
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# 系统日志
sudo journalctl -u nginx -f
```

### 9. 更新部署

#### 9.1 代码更新

```bash
# 拉取最新代码
cd /path/to/your/project
git pull origin main

# 更新后端依赖
cd backend
npm install

# 重启服务
pm2 restart strawberry-backend
```

#### 9.2 数据库迁移

```bash
# 运行数据库迁移
npm run migrate
```

### 10. 微信小程序发布

#### 10.1 代码审核

1. 在微信开发者工具中上传代码
2. 在微信公众平台提交审核
3. 等待审核通过

#### 10.2 发布上线

1. 审核通过后，在微信公众平台点击"发布"
2. 用户即可在微信中搜索并使用小程序

## 维护建议

### 日常维护

1. **监控服务状态**
   - 定期检查PM2进程状态
   - 监控服务器资源使用情况
   - 查看错误日志

2. **数据备份**
   - 定期备份数据库
   - 备份代码和配置文件
   - 测试备份恢复流程

3. **安全更新**
   - 定期更新系统包
   - 更新Node.js和依赖包
   - 检查安全漏洞

### 性能监控

1. **服务器监控**
   - CPU使用率
   - 内存使用率
   - 磁盘空间
   - 网络流量

2. **应用监控**
   - API响应时间
   - 错误率
   - 用户访问量
   - 数据库性能

## 联系支持

如果在部署过程中遇到问题，请：

1. 查看相关日志文件
2. 检查配置文件是否正确
3. 确认服务器环境是否满足要求
4. 联系技术支持团队

---

**注意：** 本部署指南基于Ubuntu 20.04系统编写，其他Linux发行版可能需要调整相应的命令和配置。

