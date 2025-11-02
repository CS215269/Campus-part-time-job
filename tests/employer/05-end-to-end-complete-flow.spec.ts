import path from "node:path"
import { expect, test } from "@playwright/test"

test.describe("企业用户端到端完整流程测试", () => {
  test.describe.serial("从注册到资质认证的完整流程", () => {
    let pageContext: any
    let companyUsername: string
    let companyPassword: string

    test.beforeAll(async ({ browser }) => {
      // 创建新的浏览器上下文
      pageContext = await browser.newContext({
        viewport: { width: 1280, height: 720 }
      })

      // 生成测试用的企业用户信息
      companyUsername = `testcompany${Date.now()}`
      companyPassword = "Test123456!"
    })

    test.beforeEach(async ({ page }) => {
      // 确保每次测试都从首页开始
      await page.goto("/")
    })

    test.afterAll(async () => {
      // 清理测试数据（可选）
      if (pageContext) {
        await pageContext.close()
      }
    })

    test("步骤1: 企业用户注册流程", async ({ page }) => {
      // 从首页跳转到注册页面
      await page.click("[data-testid=\"nav-register\"]")
      await expect(page).toHaveURL("/#/register")

      // 填写注册表单
      await page.fill("[data-testid=\"register-username\"]", companyUsername)
      await page.fill("[data-testid=\"register-password\"]", companyPassword)
      await page.fill("[data-testid=\"register-confirm-password\"]", companyPassword)

      // 选择企业角色
      await page.click("[data-testid=\"register-role-employer\"]")

      // 处理验证码
      await page.click("[data-testid=\"register-captcha-image\"]")
      await page.waitForTimeout(1000)
      await page.fill("[data-testid=\"register-captcha\"]", "it1knq")

      // 同意协议并提交
      await page.click("[data-testid=\"register-agree-checkbox\"]")
      await page.click("[data-testid=\"register-submit\"]")

      // 验证注册成功
      await expect(page.locator("text=注册成功，请登录")).toBeVisible()
      await expect(page).toHaveURL("/#/login")

      // 保存企业用户信息用于后续测试
      console.log(`企业用户 ${companyUsername} 注册成功`)
    })

    test("步骤2: 企业用户登录流程", async ({ page }) => {
      // 确保在登录页面
      await expect(page).toHaveURL("/#/login")

      // 填写登录表单
      await page.fill("[data-testid=\"login-username\"]", companyUsername)
      await page.fill("[data-testid=\"login-password\"]", companyPassword)

      // 处理验证码
      await page.click("[data-testid=\"login-captcha-image\"]")
      await page.waitForTimeout(1000)
      await page.fill("[data-testid=\"login-captcha\"]", "it1knq")

      // 选择记住密码并登录
      await page.click("[data-testid=\"login-remember\"]")
      await page.click("[data-testid=\"login-submit\"]")

      // 验证登录成功
      await expect(page).toHaveURL("/#/dashboard")
      await expect(page.locator("text=企业仪表板")).toBeVisible()

      // 验证企业特有功能可见
      await expect(page.locator("[data-testid=\"employer-create-job-btn\"]")).toBeVisible()
      await expect(page.locator("[data-testid=\"employer-dashboard-jobs\"]")).toBeVisible()
      await expect(page.locator("[data-testid=\"employer-dashboard-applications\"]")).toBeVisible()
    })

    test("步骤3: 导航到企业信息完善页面", async ({ page }) => {
      // 从仪表板导航到企业信息页面
      await page.click("[data-testid=\"nav-profile\"]")
      await expect(page).toHaveURL("/#/profile/employer")

      // 验证企业信息页面加载完成
      await expect(page.locator("[data-testid=\"employer-profile-name\"]")).toBeVisible()
      await expect(page.locator("text=用人单位信息")).toBeVisible()

      // 验证首次访问时处于编辑模式
      await expect(page.locator("[data-testid=\"employer-profile-name\"]")).toBeEnabled()
      await expect(page.locator("[data-testid=\"employer-profile-save-btn\"]")).toBeVisible()
      await expect(page.locator("[data-testid=\"employer-profile-edit-btn\"]")).not.toBeVisible()
    })

    test("步骤4: 完善企业基本信息", async ({ page }) => {
      // 等待企业信息页面加载完成
      await page.waitForSelector("[data-testid=\"employer-profile-name\"]")

      // 填写企业基本信息
      await page.fill("[data-testid=\"employer-profile-name\"]", `${companyUsername}测试科技有限公司`)
      await page.fill("[data-testid=\"employer-profile-email\"]", `${companyUsername}@test.com`)
      await page.fill("[data-testid=\"employer-profile-phone\"]", "13800138000")
      await page.fill("[data-testid=\"employer-profile-address\"]", "北京市海淀区中关村科技园A座101室")

      // 选择行业
      await page.click("[data-testid=\"employer-profile-industry\"]")
      await page.click("[data-testid=\"employer-profile-industry-internet\"]")

      // 填写企业介绍
      await page.fill("[data-testid=\"employer-profile-introduction\"]", `我们是一家专注于互联网技术服务的创新型企业，用户名为${companyUsername}。公司成立于2020年，拥有专业的技术团队和丰富的项目经验。现因业务发展需要，诚邀各类人才加入。`)

      // 填写官方网站
      await page.fill("[data-testid=\"employer-profile-website\"]", `https://www.${companyUsername}.com`)

      // 保存企业信息
      await page.click("[data-testid=\"employer-profile-save-btn\"]")

      // 验证保存成功
      await expect(page.locator("text=企业信息创建成功")).toBeVisible()

      // 验证表单变为只读模式
      await expect(page.locator("[data-testid=\"employer-profile-name\"]")).toBeDisabled()
      await expect(page.locator("[data-testid=\"employer-profile-edit-btn\"]")).toBeVisible()

      // 验证信息完成状态
      await expect(page.locator(".el-tag--success")).toBeVisible()
      await expect(page.locator(".el-tag--success")).toHaveText("已完善")
    })

    test("步骤5: 导航到资质认证页面", async ({ page }) => {
      // 从企业信息页面导航到资质认证页面
      await page.goto("/#/profile/certificates")

      // 验证资质认证页面加载完成
      await expect(page.locator("[data-testid=\"certificates-submit-btn\"]")).toBeVisible()
      await expect(page.locator("text=我的资质证书")).toBeVisible()

      // 验证状态卡片显示
      await expect(page.locator("text=资质审核状态")).toBeVisible()
      await expect(page.locator("text=证书统计")).toBeVisible()
      await expect(page.locator("text=审核意见")).toBeVisible()

      // 验证空状态（首次访问应该没有证书）
      await expect(page.locator("text=暂无资质证书")).toBeVisible()
    })

    test("步骤6: 提交营业执照资质认证", async ({ page }) => {
      // 等待资质认证页面加载完成
      await page.waitForSelector("[data-testid=\"certificates-submit-btn\"]")

      // 点击提交资质证书按钮
      await page.click("[data-testid=\"certificates-submit-btn\"]")

      // 验证对话框显示
      await expect(page.locator("[data-testid=\"certificates-form-name\"]")).toBeVisible()
      await expect(page.locator("text=提交资质证书")).toBeVisible()

      // 填写营业执照信息
      await page.fill("[data-testid=\"certificates-form-name\"]", `${companyUsername}科技有限公司营业执照`)

      // 选择营业执照类型
      await page.click("[data-testid=\"certificates-form-type\"]")
      await page.click("[data-testid=\"certificates-form-type-BUSINESS_LICENSE\"]")

      // 模拟选择营业执照文件
      const testFilePath = path.join(__dirname, "test-files/business-license.pdf")
      const fileInput = page.locator("[data-testid=\"certificates-form-file-upload\"] input[type=\"file\"]")
      await fileInput.setInputFiles(testFilePath)

      // 填写营业执照描述
      await page.fill("[data-testid=\"certificates-form-description\"]", `公司营业执照扫描件，已加盖公章。企业名称：${companyUsername}科技有限公司`)

      // 提交资质证书
      await page.click("[data-testid=\"certificates-form-submit-btn\"]")

      // 验证提交成功
      await expect(page.locator("text=资质证书提交成功")).toBeVisible()

      // 验证对话框关闭
      await expect(page.locator("[data-testid=\"certificates-form-name\"]")).not.toBeVisible()

      // 验证表格中显示新提交的营业执照
      await expect(page.locator("text=营业执照")).toBeVisible()
      await expect(page.locator("text=待审核")).toBeVisible()
    })

    test("步骤7: 提交税务登记证", async ({ page }) => {
      // 等待页面刷新
      await page.waitForTimeout(1000)

      // 再次点击提交资质证书按钮
      await page.click("[data-testid=\"certificates-submit-btn\"]")

      // 填写税务登记证信息
      await page.fill("[data-testid=\"certificates-form-name\"]", `${companyUsername}科技有限公司税务登记证`)

      // 选择税务登记证类型
      await page.click("[data-testid=\"certificates-form-type\"]")
      await page.click("[data-testid=\"certificates-form-type-TAX_REGISTRATION\"]")

      // 模拟选择税务登记证文件
      const testFilePath = path.join(__dirname, "test-files/tax-registration.pdf")
      const fileInput = page.locator("[data-testid=\"certificates-form-file-upload\"] input[type=\"file\"]")
      await fileInput.setInputFiles(testFilePath)

      // 填写税务登记证描述
      await page.fill("[data-testid=\"certificates-form-description\"]", `公司税务登记证扫描件。纳税人识别号：91110108XXXXXXXXXXXX`)

      // 提交资质证书
      await page.click("[data-testid=\"certificates-form-submit-btn\"]")

      // 验证提交成功
      await expect(page.locator("text=资质证书提交成功")).toBeVisible()

      // 验证表格中显示新提交的税务登记证
      await expect(page.locator("text=税务登记证")).toBeVisible()
    })

    test("步骤8: 验证证书统计更新", async ({ page }) => {
      // 等待页面刷新
      await page.waitForTimeout(1000)

      // 验证证书统计更新
      await expect(page.locator("text=证书统计")).toBeVisible()

      // 验证统计格式（应该显示 0 / 2 或类似格式）
      const statsValue = page.locator(".status-value").nth(1)
      const statsText = await statsValue.textContent()
      expect(statsText).toMatch(/\d+ \/ \d+/)

      // 验证审核状态为待审核
      await expect(page.locator(".el-tag--warning")).toBeVisible()
      await expect(page.locator(".el-tag--warning")).toHaveText("待审核")
    })

    test("步骤9: 尝试查看和编辑已提交的证书", async ({ page }) => {
      // 等待页面加载完成
      await page.waitForSelector("[data-testid=\"certificates-submit-btn\"]")

      // 查找未通过的证书进行编辑
      const editButton = page.locator("[data-testid^=\"certificates-edit-\"]").first()

      if (await editButton.isVisible()) {
        await editButton.click()

        // 验证编辑对话框显示
        await expect(page.locator("[data-testid=\"certificates-form-name\"]")).toBeVisible()
        await expect(page.locator("text=编辑资质证书")).toBeVisible()

        // 验证当前信息正确
        const certificateName = await page.locator("[data-testid=\"certificates-form-name\"]").inputValue()
        expect(certificateName).toContain(companyUsername)

        // 取消编辑
        await page.click("[data-testid=\"certificates-form-cancel-btn\"]")
      }
    })

    test("步骤10: 验证页面导航和持久化", async ({ page }) => {
      // 从资质认证页面导航到其他页面
      await page.goto("/#/dashboard")

      // 等待仪表板加载
      await expect(page.locator("[data-testid=\"employer-dashboard-jobs\"]")).toBeVisible()

      // 返回到企业信息页面
      await page.goto("/#/profile/employer")

      // 验证企业信息保存完整
      await expect(page.locator("[data-testid=\"employer-profile-name\"]")).toHaveValue(new RegExp(companyUsername))
      await expect(page.locator("[data-testid=\"employer-profile-email\"]")).toHaveValue(new RegExp(companyUsername))

      // 返回到资质认证页面
      await page.goto("/#/profile/certificates")

      // 验证提交的资质证书仍然存在
      await expect(page.locator("text=营业执照")).toBeVisible()
      await expect(page.locator("text=税务登记证")).toBeVisible()
    })

    test("步骤11: 退出登录", async ({ page }) => {
      // 点击退出登录按钮
      await page.click("[data-testid=\"nav-logout\"]")

      // 确认退出
      await expect(page.locator("text=确定要退出登录吗？")).toBeVisible()
      await page.click("[data-testid=\"logout-confirm-btn\"]")

      // 验证退出成功，跳转到登录页面
      await expect(page).toHaveURL("/#/login")
      await expect(page.locator("[data-testid=\"login-username\"]")).toBeVisible()

      // 验证记住的凭据仍然存在
      await expect(page.locator("[data-testid=\"login-username\"]")).toHaveValue(companyUsername)
      await expect(page.locator("[data-testid=\"login-password\"]")).toHaveValue(companyPassword)
      await expect(page.locator("[data-testid=\"login-remember\"]")).toBeChecked()
    })

    test("步骤12: 重新登录验证所有数据", async ({ page }) => {
      // 使用记住的凭据重新登录
      await page.click("[data-testid=\"login-submit\"]")

      // 处理验证码
      await page.click("[data-testid=\"login-captcha-image\"]")
      await page.waitForTimeout(1000)
      await page.fill("[data-testid=\"login-captcha\"]", "it1knq")

      await page.click("[data-testid=\"login-submit\"]")

      // 验证重新登录成功
      await expect(page).toHaveURL("/#/dashboard")

      // 导航到企业信息页面
      await page.goto("/#/profile/employer")

      // 验证所有企业信息仍然存在
      await expect(page.locator("[data-testid=\"employer-profile-name\"]")).toHaveValue(new RegExp(companyUsername))
      await expect(page.locator("[data-testid=\"employer-profile-email\"]")).toHaveValue(new RegExp(companyUsername))

      // 导航到资质认证页面
      await page.goto("/#/profile/certificates")

      // 验证所有资质证书仍然存在
      await expect(page.locator("text=营业执照")).toBeVisible()
      await expect(page.locator("text=税务登记证")).toBeVisible()

      console.log(`企业用户 ${companyUsername} 的完整注册和信息完善流程测试完成！`)
    })
  })

  test.describe.serial("错误处理和边界情况", () => {
    test("注册用户名重复检测", async ({ page }) => {
      await page.goto("/#/register")

      // 尝试注册已存在的用户名
      await page.fill("[data-testid=\"register-username\"]", "existingcompany")
      await page.fill("[data-testid=\"register-password\"]", "Test123456!")
      await page.fill("[data-testid=\"register-confirm-password\"]", "Test123456!")

      await page.click("[data-testid=\"register-role-employer\"]")
      await page.click("[data-testid=\"register-captcha-image\"]")
      await page.waitForTimeout(1000)
      await page.fill("[data-testid=\"register-captcha\"]", "it1knq")
      await page.click("[data-testid=\"register-agree-checkbox\"]")
      await page.click("[data-testid=\"register-submit\"]")

      // 验证错误提示
      await expect(page.locator("text=用户名已存在")).toBeVisible()
    })

    test("登录密码错误处理", async ({ page }) => {
      await page.goto("/#/login")

      // 使用错误的密码
      await page.fill("[data-testid=\"login-username\"]", "testcompany")
      await page.fill("[data-testid=\"login-password\"]", "WrongPassword123!")

      await page.click("[data-testid=\"login-captcha-image\"]")
      await page.waitForTimeout(1000)
      await page.fill("[data-testid=\"login-captcha\"]", "it1knq")
      await page.click("[data-testid=\"login-submit\"]")

      // 验证错误提示
      await expect(page.locator("text=用户名或密码错误")).toBeVisible()
    })

    test("企业信息表单验证", async ({ page }) => {
      // 登录
      await page.goto("/#/login")
      await page.fill("[data-testid=\"login-username\"]", "testcompany")
      await page.fill("[data-testid=\"login-password\"]", "Test123456!")
      await page.fill("[data-testid=\"login-captcha\"]", "it1knq")
      await page.click("[data-testid=\"login-submit\"]")

      // 导航到企业信息页面并编辑
      await page.goto("/#/profile/employer")
      await page.click("[data-testid=\"employer-profile-edit-btn\"]")

      // 清空必填字段
      await page.fill("[data-testid=\"employer-profile-name\"]", "")
      await page.fill("[data-testid=\"employer-profile-email\"]", "")
      await page.click("[data-testid=\"employer-profile-save-btn\"]")

      // 验证表单验证错误
      await expect(page.locator("text=请输入企业名称")).toBeVisible()
      await expect(page.locator("text=请输入企业邮箱")).toBeVisible()
    })

    test("资质认证文件验证", async ({ page }) => {
      // 登录
      await page.goto("/#/login")
      await page.fill("[data-testid=\"login-username\"]", "testcompany")
      await page.fill("[data-testid=\"login-password\"]", "Test123456!")
      await page.fill("[data-testid=\"login-captcha\"]", "it1knq")
      await page.click("[data-testid=\"login-submit\"]")

      // 导航到资质认证页面
      await page.goto("/#/profile/certificates")
      await page.click("[data-testid=\"certificates-submit-btn\"]")

      // 尝试不填写必填字段
      await page.click("[data-testid=\"certificates-form-submit-btn\"]")

      // 验证验证错误
      await expect(page.locator("text=请填写必填字段")).toBeVisible()
    })
  })
})
