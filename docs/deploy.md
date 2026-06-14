# 云部署指南

## 推荐方案

- 云服务器：腾讯云 / 阿里云 轻量应用服务器（2核2G 即可）
- 数据库：同机安装 MySQL，或使用云数据库 RDS
- 进程管理：PM2
- 反向代理：Nginx

## 部署步骤

### 1. 上传代码

将 `cloud-ledger` 上传到服务器，例如 `/var/www/cloud-ledger`。

### 2. 安装环境

```bash
# Ubuntu 示例
sudo apt update
sudo apt install -y nginx mysql-server
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pm2
```

### 3. 初始化数据库

```bash
mysql -u root -p < sql/schema.sql
cd server && npm install && npm run seed
```

修改 `server/.env` 中的数据库密码和 JWT 密钥。

### 4. 构建前端

```bash
cd client
npm install
npm run build
```

构建产物在 `client/dist/`。

### 5. 启动后端

```bash
cd server
pm2 start src/app.js --name cloud-ledger
pm2 save
```

### 6. 配置 Nginx

```nginx
server {
    listen 80;
    server_name your-domain-or-ip;

    root /var/www/cloud-ledger/client/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

```bash
sudo nginx -t
sudo systemctl reload nginx
```

### 7. 演示视频建议录制内容

1. 登录系统（demo 账号）
2. 记一笔账，展示自动分类
3. 打开统计页和规划页
4. 在问答页提问「下个月要花多少」
5. 展示模型测试页
6. 简单说明云服务器 + MySQL + Nginx 部署架构

## 防火墙

确保安全组放行 80 端口（HTTP）。
