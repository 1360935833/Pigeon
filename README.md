# 🕊️ 时空信鸽 — Time Pigeon

穿越岁月长河，把信送到该送到的人手中。

## 项目简介

时空信鸽是一个情感化时间胶囊应用。你可以：

- ✉️ **写给未来的自己** — 设定一个未来日期，信鸽在岁月长河中飞行，到达那天提醒你
- 📜 **写给在乎的人** — 写下想说的话，设定送达时间，生成链接分享给对方
- 🕊️ **追踪信鸽旅程** — 实时查看信鸽穿越岁月长河的飞行轨迹
- 📖 **开启时光信封** — 复古信封展开动画，手写字体，仪式感满满

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | Vue 3 + TypeScript + Vite + Tailwind CSS |
| 后端 | Node.js + Express + TypeScript |
| 数据库 | PostgreSQL (Neon) + Prisma ORM |
| 部署 | Vercel (前端 + 后端) |
| 认证 | JWT (Access + Refresh Token) |
| 动画 | Canvas API + GSAP |
| 邮件 | Resend (Transactional Email) |

## 快速开始

### 1. 环境准备

```bash
# Node.js >= 18
node --version

# npm
npm --version
```

### 2. 数据库配置

本项目使用 PostgreSQL（推荐 [Neon](https://neon.tech) 云数据库，免费额度足够 MVP）。

1. 注册 [Neon](https://neon.tech) 账号
2. 创建一个新项目，获取连接字符串
3. 配置环境变量

```bash
cd packages/server
cp .env.example .env
# 编辑 .env，填入你的 DATABASE_URL
```

### 3. 安装依赖

```bash
# 在根目录安装所有依赖
npm install
```

### 4. 初始化数据库

```bash
npm run db:migrate
```

### 5. 启动开发服务器

```bash
# 同时启动前后端
npm run dev

# 或者分别启动
npm run dev:server  # 后端 → http://localhost:3001
npm run dev:client  # 前端 → http://localhost:5173
```

### 6. 打开浏览器

访问 http://localhost:5173 🕊️

## 项目结构

```
time-pigeon/
├── packages/
│   ├── server/           # 后端 API 服务
│   │   ├── prisma/       # 数据库 Schema & 迁移
│   │   ├── src/
│   │   │   ├── routes/     # API 路由
│   │   │   ├── controllers/ # 请求处理
│   │   │   ├── services/   # 业务逻辑
│   │   │   ├── middleware/  # 中间件
│   │   │   └── utils/      # 工具函数
│   │   └── package.json
│   └── client/           # 前端 SPA
│       ├── src/
│       │   ├── pages/      # 页面组件
│       │   ├── components/ # 可复用组件
│       │   ├── stores/     # 状态管理
│       │   ├── router/     # 路由配置
│       │   └── services/   # API 客户端
│       └── package.json
├── vercel.json           # 部署配置
└── package.json          # 根 workspace
```

## API 文档

### 认证
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/v1/auth/register` | 注册 |
| POST | `/api/v1/auth/login` | 登录 |
| POST | `/api/v1/auth/refresh` | 刷新令牌 |
| GET | `/api/v1/auth/me` | 当前用户信息 |

### 信件
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/v1/letters` | 信件列表 |
| POST | `/api/v1/letters` | 写信 |
| GET | `/api/v1/letters/:id` | 信件详情 |
| DELETE | `/api/v1/letters/:id` | 撤回信件 |
| GET | `/api/v1/letters/unlock/:key` | 密钥开信 |
| GET | `/api/v1/letters/random` | 随机漂流记忆 |

### 旅程
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/v1/journeys` | 旅程列表 |
| GET | `/api/v1/journeys/:id` | 旅程详情 |

## 部署

```bash
# 部署到 Vercel
npm run deploy
```

部署前需要配置环境变量：
- `DATABASE_URL` — PostgreSQL 连接字符串
- `JWT_SECRET` — JWT 密钥
- `JWT_REFRESH_SECRET` — 刷新令牌密钥
- `RESEND_API_KEY` — Resend API 密钥（可选）
- `CORS_ORIGIN` — 允许的跨域来源

## 许可证

MIT