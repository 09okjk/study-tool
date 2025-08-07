# 学习记录助手 - 部署指南

## 项目概述

学习记录助手是一个基于 Web 的学习时间跟踪和记录系统，支持多终端共享数据。系统使用 SQLite 数据库存储共享内容，包括学习记录、共享资源和留言。

## 系统架构

- **前端**: HTML + CSS + JavaScript
- **后端**: Python Flask + SQLite
- **数据库**: SQLite (轻量级，适合小型部署)
- **部署环境**: Ubuntu Server

## 功能特性

### 共享功能 (使用 SQLite 数据库)
- ✅ 学习记录管理 (增删改查)
- ✅ 共享学习资源链接
- ✅ 学习留言板
- ✅ 应用设置存储

### 本地功能 (仍使用 localStorage)
- 计时器状态
- 临时数据缓存

## 部署步骤

### 1. 环境准备

```bash
# 更新系统
sudo apt update && sudo apt upgrade -y

# 安装 Python 和 pip
sudo apt install python3 python3-pip python3-venv -y

# 安装 Git (如果需要)
sudo apt install git -y
```

### 2. 项目部署

```bash
# 创建项目目录
mkdir -p /opt/study-tool
cd /opt/study-tool

# 复制项目文件到服务器
# (使用 scp, rsync 或 git clone)

# 创建 Python 虚拟环境
python3 -m venv venv
source venv/bin/activate

# 安装依赖
cd backend
pip install -r requirements.txt
```

### 3. 启动后端服务

#### 方法一: 直接启动 (测试用)
```bash
cd backend
python3 start_server.py
```

#### 方法二: 使用 systemd (生产环境推荐)

创建服务文件:
```bash
sudo nano /etc/systemd/system/study-tool.service
```

添加以下内容:
```ini
[Unit]
Description=Study Tool Backend API
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/opt/study-tool/backend
Environment=PATH=/opt/study-tool/venv/bin
ExecStart=/opt/study-tool/venv/bin/python app.py
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

启动服务:
```bash
sudo systemctl daemon-reload
sudo systemctl enable study-tool
sudo systemctl start study-tool
sudo systemctl status study-tool
```

### 4. 配置 Web 服务器 (Nginx)

安装 Nginx:
```bash
sudo apt install nginx -y
```

创建站点配置:
```bash
sudo nano /etc/nginx/sites-available/study-tool
```

添加配置:
```nginx
server {
    listen 80;
    server_name your-domain.com;  # 替换为你的域名或IP
    
    # 静态文件服务
    location / {
        root /opt/study-tool;
        index index.html;
        try_files $uri $uri/ =404;
    }
    
    # API 代理
    location /api/ {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

启用站点:
```bash
sudo ln -s /etc/nginx/sites-available/study-tool /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### 5. 防火墙配置

```bash
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp  # 如果使用 HTTPS
sudo ufw enable
```

## 本地开发和测试

### 启动后端
```bash
cd backend
python3 start_server.py
```

### 访问应用
- 前端: 直接打开 `index.html` 或 `study.html`
- 后端 API: http://localhost:5000
- 健康检查: http://localhost:5000/api/health

## API 端点

| 方法 | 端点 | 描述 |
|------|------|------|
| GET | `/api/health` | 健康检查 |
| GET/POST | `/api/shared-resources` | 共享学习资源 |
| GET/POST | `/api/messages` | 学习留言 |
| GET/POST | `/api/study-records` | 学习记录 |
| DELETE | `/api/study-records/<id>` | 删除学习记录 |
| GET/POST | `/api/settings/<key>` | 应用设置 |

## 数据库结构

### shared_resources 表
- `id`: 主键
- `content`: 共享资源内容 (HTML)
- `updated_at`: 更新时间

### study_messages 表
- `id`: 主键
- `message`: 留言内容
- `timestamp`: 时间戳
- `author`: 作者

### study_records 表
- `id`: 记录ID (字符串)
- `subject`: 学科
- `duration`: 时长
- `date`: 日期
- `time`: 时间
- `summary`: 总结
- `created_at`: 创建时间

### app_settings 表
- `key`: 设置键
- `value`: 设置值
- `updated_at`: 更新时间

## 故障排除

### 后端无法启动
1. 检查 Python 版本: `python3 --version`
2. 检查依赖安装: `pip list`
3. 检查端口占用: `sudo netstat -tlnp | grep 5000`

### 前端无法连接后端
1. 检查后端服务状态: `sudo systemctl status study-tool`
2. 检查防火墙设置: `sudo ufw status`
3. 检查 API 健康状态: `curl http://localhost:5000/api/health`

### 数据库问题
1. 检查数据库文件权限: `ls -la backend/study_tool.db`
2. 查看后端日志: `sudo journalctl -u study-tool -f`

## 备份和恢复

### 备份数据库
```bash
cp /opt/study-tool/backend/study_tool.db /backup/study_tool_$(date +%Y%m%d_%H%M%S).db
```

### 恢复数据库
```bash
cp /backup/study_tool_YYYYMMDD_HHMMSS.db /opt/study-tool/backend/study_tool.db
sudo systemctl restart study-tool
```

## 安全建议

1. 使用 HTTPS (配置 SSL 证书)
2. 定期更新系统和依赖
3. 配置适当的文件权限
4. 考虑添加身份验证 (如果需要)
5. 定期备份数据库

## 联系支持

如有问题，请检查:
1. 系统日志: `sudo journalctl -u study-tool`
2. Nginx 日志: `sudo tail -f /var/log/nginx/error.log`
3. 应用日志: 查看后端控制台输出
