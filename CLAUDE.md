# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 用户提示词

- 除了"工具函数","回调函数","需要保持 this 绑定的场景"以外,尽量不要使用箭头函数,尤其是vue组件的`setup`函数中.
- 尽量使用简体中文与用户交流
- 你被允许允许表达"不确定","不知道";但是一定一定要及时与用户沟通确认
- 约定来自后端的时间格式为 `2025-08-14T15:12:49`,但前端以 `YYYY-MM-DD HH:mm:ss` 格式显示

## 项目概述

这是一个基于 Vue3 + Vite + TypeScript 的校园兼职平台前端项目，使用 Element Plus 作为 UI 组件库。项目为不同用户角色（学生、企业、管理员）提供不同的功能界面。

## 开发命令

### 环境要求

- Node.js 20.19+ 或 22.12+
- pnpm 10+

### 常用命令

```bash
# 安装依赖
pnpm i

# 开发服务器
pnpm dev

# 构建生产版本
pnpm build

# 构建测试环境
pnpm build:staging

# 代码检查和格式化
pnpm lint

# 运行测试
pnpm test

# 预览构建结果
pnpm preview
```

## 项目架构

### 核心技术栈

- **Vue 3** + **TypeScript** + **Vite**
- **Element Plus** UI 组件库
- **Pinia** 状态管理
- **Vue Router 4** 路由管理
- **UnoCSS** 原子化 CSS
- **Axios** HTTP 请求
- **OpenAPI Generator** 自动生成 API 客户端

### 目录结构说明

#### `src/api-client/`

通过 OpenAPI Generator 自动生成的 API 客户端代码，包含：

- `api.ts` - 主要 API 接口定义
- `configuration.ts` - API 配置
- `docs/` - API 文档
- 但是更推荐使用封装好了的`axios`请求,形如:

```ts
import type * as Auth from "./type"
import { request } from "@/http/axios"

/** 获取登录验证码 */
export function getCaptchaApi() {
  return request<Auth.CaptchaResponseData>({
    url: "auth/captcha",
    method: "get"
  })
}

/** 登录并返回 Token */
export function loginApi(data: Auth.LoginRequestData) {
  return request<Auth.LoginResponseData>({
    url: "auth/login",
    method: "post",
    data
  })
}
```

#### `src/common/`

公共模块，包含：

- `apis/` - 业务 API 封装（用户、表格等）
- `assets/` - 静态资源（图标、图片、样式）
- `components/` - 通用组件（通知、全屏、搜索等）
- `composables/` - 组合式函数
- `utils/` - 工具函数（缓存、权限、验证等）

#### `src/pages/`

页面组件，主要包含：

- `dashboard/` - 仪表板（不同角色显示不同内容）
- `login/` - 登录页面
- `register/` - 注册页面
- `profile/` - 用户资料（学生/企业资料）
- `demo/` - 示例页面（权限演示、组件示例等）

#### `src/pinia/`

状态管理，包含：

- `stores/user.ts` - 用户状态（登录、权限）
- `stores/settings.ts` - 应用设置
- `stores/permission.ts` - 权限管理
- `stores/tags-view.ts` - 标签页导航

### 路由系统

#### 路由配置 (`src/router/`)

- `config.ts` - 路由全局配置
- `index.ts` - 路由定义（常驻路由 + 动态路由）
- `guard.ts` - 路由守卫
- `whitelist.ts` - 路由白名单

#### 路由类型

- **常驻路由** - 所有用户可访问的基础路由
- **动态路由** - 基于用户角色的权限路由

### 权限系统

#### 权限级别

1. **页面级权限** - 通过路由 `roles` 属性控制
2. **按钮级权限** - 通过权限指令和函数控制

#### 权限实现

- 路由守卫 (`src/router/guard.ts`)
- 权限指令 (`src/plugins/permission-directive.ts`)
- 用户状态管理 (`src/pinia/stores/user.ts`)

### 主题系统

支持多种主题：

- 默认主题
- 深色主题
- 深蓝主题

主题配置在 `src/common/assets/styles/theme/` 目录。

### 布局系统

支持多种布局模式：

- 左侧布局
- 顶部布局
- 混合布局

布局配置在 `src/layouts/` 目录。

## API 集成

### OpenAPI 集成

- 使用 OpenAPI Generator 自动生成 API 客户端
- 配置文件：`openapi-generator-cli.jar`
- 生成的 API 客户端位于 `src/api-client/`

### 业务 API 封装

在 `src/common/apis/` 目录下按业务模块封装：

- `users/` - 用户相关 API
- `tables/` - 表格相关 API

## 开发注意事项

### 代码规范

- 使用 ESLint 进行代码检查
- 提交前自动运行 `pnpm lint`
- 使用 TypeScript 严格模式

### 组件开发

- 优先使用 Element Plus 组件
- 自定义组件放在 `src/common/components/`
- 使用组合式 API (Composition API)

### 样式开发

- 使用 SCSS 预处理器
- 支持 UnoCSS 原子化样式
- 主题变量在 `src/common/assets/styles/theme/`

### 状态管理

- 使用 Pinia 进行状态管理
- 模块化状态存储
- 支持持久化存储

## 部署相关

### 环境配置

- 开发环境：`.env.development`
- 生产环境：`.env.production`
- 测试环境：`.env.staging`

### 构建输出

- 构建结果：`dist/` 目录
- 支持静态部署
