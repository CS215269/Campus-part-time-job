# 企业用户Playwright测试套件

## 概述

本测试套件为企业用户提供了全面的端到端测试，覆盖从注册到资质认证的完整流程。所有测试脚本基于 Playwright 框架编写，支持在 `localhost:3333` 环境下运行。

## 测试文件结构

```
tests/employer/
├── 01-registration.spec.ts      # 企业注册测试
├── 02-login.spec.ts             # 企业登录测试
├── 03-profile-completion.spec.ts # 企业信息完善测试
├── 04-certificate-verification.spec.ts # 企业资质认证测试
├── 05-end-to-end-complete-flow.spec.ts # 端到端完整流程测试
└── README.md                     # 本说明文档
```

## 测试覆盖范围

### 1. 企业注册测试 (01-registration.spec.ts)

- ✅ 成功注册企业账户
- ✅ 密码强度验证功能
- ✅ 用户名重复检测
- ✅ 必填字段验证
- ✅ 验证码错误处理
- ✅ 协议同意验证
- ✅ 角色切换功能
- ✅ 密码显示/隐藏功能
- ✅ 从登录页面跳转
- ✅ 表单重置功能

### 2. 企业登录测试 (02-login.spec.ts)

- ✅ 成功登录企业账户
- ✅ 忘记密码功能
- ✅ 密码错误处理
- ✅ 用户名不存在处理
- ✅ 验证码错误处理
- ✅ 必填字段验证
- ✅ 记住密码功能
- ✅ 密码显示/隐藏功能
- ✅ 验证码刷新功能
- ✅ 从注册页面跳转
- ✅ 角色检查和权限验证
- ✅ 登录成功后的重定向
- ✅ 未授权访问保护

### 3. 企业信息完善测试 (03-profile-completion.spec.ts)

- ✅ 首次完善企业信息
- ✅ 编辑已有企业信息
- ✅ 取消编辑功能
- ✅ 必填字段验证
- ✅ 邮箱格式验证
- ✅ 手机号格式验证
- ✅ 企业名称长度验证
- ✅ 行业选择功能
- ✅ 企业介绍字数限制
- ✅ 官网URL验证
- ✅ 信息完善度状态显示
- ✅ 保存时显示加载状态
- ✅ 导航后数据一致性

### 4. 企业资质认证测试 (04-certificate-verification.spec.ts)

- ✅ 查看资质认证状态页面
- ✅ 首次提交资质证书
- ✅ 编辑未通过的资质证书
- ✅ 删除未通过的资质证书
- ✅ 文件类型验证
- ✅ 文件大小限制验证
- ✅ 必填字段验证
- ✅ 证书类型选择功能
- ✅ 文件选择提示信息
- ✅ 编辑模式文件为可选
- ✅ 刷新功能
- ✅ 空状态提示
- ✅ 查看证书文件
- ✅ 审核状态显示
- ✅ 已通过证书的编辑和删除限制
- ✅ 取消对话框操作
- ✅ 证书统计显示
- ✅ 审核意见显示

### 5. 端到端完整流程测试 (05-end-to-end-complete-flow.spec.ts)

- ✅ 完整的注册→登录→完善信息→资质认证流程
- ✅ 企业用户数据持久化验证
- ✅ 页面导航和状态一致性
- ✅ 错误处理和边界情况
- ✅ 重新登录验证所有数据
- ✅ 退出登录和重新登录

## 环境配置

### 基础配置

- **Base URL**: `http://localhost:3333`
- **测试用户名**: `testcompany` + 时间戳（用于唯一性）
- **测试密码**: `Test123456!`
- **验证码**: 模拟输入 `it1knq`（实际应用中需要手动处理）

### 测试依赖

- Node.js 18+
- Playwright 最新版本
- 测试文件资源（位于 `tests/employer/test-files/`）

## 运行测试

### 安装依赖

```bash
pnpm install
npx playwright install
```

### 运行所有企业用户测试

```bash
npx playwright tests/employer/
```

### 运行特定测试文件

```bash
# 只运行注册测试
npx playwright tests/employer/01-registration.spec.ts

# 只运行登录测试
npx playwright tests/employer/02-login.spec.ts

# 运行端到端完整流程测试
npx playwright tests/employer/05-end-to-end-complete-flow.spec.ts
```

### 运行特定测试用例

```bash
# 只运行注册成功的测试
npx playwright tests/employer/01-registration.spec.ts --grep "成功注册企业账户"

# 运行所有验证相关的测试
npx playwright tests/employer/ --grep "验证"
```

### 查看测试报告

```bash
# 生成HTML报告
npx playwright show-report

# 在测试后自动打开报告
npx playwright tests/employer/ --headed
```

## 测试文件准备

### 测试文件目录

```
tests/employer/test-files/
├── business-license.pdf       # 营业执照测试文件
├── tax-registration.pdf      # 税务登记证测试文件
├── large-file.pdf            # 大文件测试用（>10MB）
└── invalid-file.exe          # 无效文件类型测试用
```

### 文件要求

- 营业执照文件：不超过10MB的PDF/图片文件
- 税务登记证文件：不超过10MB的PDF/图片文件
- 测试文件需要真实存在以支持文件上传测试

## 自定义测试配置

### 修改测试用户信息

```typescript
// 在测试文件中修改以下变量
const companyUsername = `yourtestcompany${Date.now()}`
const companyPassword = "YourSecurePassword123!"
```

### 修改基础URL

```typescript
// 在 playwright.config.ts 中修改
baseURL: "http://your-server:port"
```

### 添加自定义测试场景

可以基于现有测试文件扩展新的测试用例，参考现有的测试结构和最佳实践。

## 注意事项

1. **验证码处理**: 当前测试中验证码模拟输入 `it1knq`，实际应用中需要实现自动识别或手动输入
2. **测试数据**: 每次测试会生成唯一的用户名以避免冲突
3. **清理工作**: 测试完成后需要手动清理测试数据（可选功能）
4. **并发测试**: 端到端测试标记为 `serial` 以避免并发冲突
5. **文件上传**: 需要准备真实的测试文件以支持文件上传功能测试

## 故障排除

### 常见问题

1. **无法连接到服务**: 确保本地服务器在3333端口运行
2. **文件上传失败**: 检查测试文件是否存在且格式正确
3. **验证码错误**: 检查验证码处理逻辑，可能需要手动干预
4. **测试数据冲突**: 确保每次测试使用唯一的用户名

### 调试模式

```bash
# 显示浏览器窗口运行测试
npx playwright tests/employer/ --headed --debug

# 显示详细日志
npx playwright tests/employer/ --headed --debug --verbose
```

## 扩展建议

1. **移动端测试**: 可以添加移动设备的测试配置
2. **API集成测试**: 可以集成真实API测试
3. **性能测试**: 可以添加页面加载时间等性能指标测试
4. **数据库清理**: 可以添加测试后自动清理数据库的功能
5. **CI/CD集成**: 可以配置持续集成环境自动运行测试

## 贡献指南

如需添加新的测试用例或修改现有测试，请：

1. 确保测试逻辑清晰，命名规范
2. 添加必要的注释说明测试目的
3. 遵循现有的测试结构和最佳实践
4. 测试完成后确保所有测试通过
