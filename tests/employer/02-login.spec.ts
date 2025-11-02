import { expect, test } from "@playwright/test"

test.describe("企业用户登录流程", () => {
  test.beforeEach(async ({ page }) => {
    // 每次测试前导航到登录页面
    await page.goto("/#/login")
  })

  test("成功登录企业账户", async ({ page }) => {
    // 等待页面加载完成
    await page.waitForSelector("[data-testid=\"login-username\"]")

    // 填写登录表单
    await page.fill("[data-testid=\"login-username\"]", "testcompany")
    await page.fill("[data-testid=\"login-password\"]", "Test123456!")

    // 获取验证码
    const captchaImage = page.locator("[data-testid=\"login-captcha-image\"]")
    await captchaImage.click()

    // 等待验证码刷新
    await page.waitForTimeout(1000)

    // 假设验证码为1234（实际应用中需要OCR或手动输入）
    await page.fill("[data-testid=\"login-captcha\"]", "it1knq")

    // 记住密码（可选）
    const rememberCheckbox = page.locator("[data-testid=\"login-remember\"]")
    await rememberCheckbox.check()

    // 点击登录
    const loginButton = page.locator("[data-testid=\"login-submit\"]")
    await loginButton.click()

    // 验证登录成功，跳转到企业仪表板
    await page.waitForURL("/dashboard")
    await expect(page.locator("text=企业仪表板")).toBeVisible()

    // 验证企业相关的导航元素
    await expect(page.locator("[data-testid=\"nav-employer-dashboard\"]")).toBeVisible()
    await expect(page.locator("[data-testid=\"nav-job-list\"]")).toBeVisible()
  })

  test("忘记密码功能", async ({ page }) => {
    // 等待页面加载完成
    await page.waitForSelector("[data-testid=\"login-username\"]")

    // 点击忘记密码链接
    const forgetPasswordLink = page.locator("[data-testid=\"login-forget-password\"]")
    await forgetPasswordLink.click()

    // 验证跳转到忘记密码页面
    await expect(page).toHaveURL("/#/forget-password")
    await expect(page.locator("text=重置密码")).toBeVisible()

    // 测试忘记密码流程
    await page.fill("[data-testid=\"forget-password-username\"]", "testcompany")
    await page.fill("[data-testid=\"forget-password-email\"]", "testcompany@example.com")

    // 获取验证码
    await page.click("[data-testid=\"forget-password-get-code\"]")

    // 等待验证码发送成功提示
    await expect(page.locator("text=验证码已发送")).toBeVisible()

    // 输入验证码
    await page.fill("[data-testid=\"forget-password-code\"]", "it1knq")

    // 提交重置请求
    await page.click("[data-testid=\"forget-password-submit\"]")

    // 验证重置成功
    await expect(page.locator("text=密码重置链接已发送到您的邮箱")).toBeVisible()
  })

  test("密码错误处理", async ({ page }) => {
    // 填写正确的用户名，错误的密码
    await page.fill("[data-testid=\"login-username\"]", "testcompany")
    await page.fill("[data-testid=\"login-password\"]", "WrongPassword123!")

    // 获取验证码
    const captchaImage = page.locator("[data-testid=\"login-captcha-image\"]")
    await captchaImage.click()
    await page.waitForTimeout(1000)

    await page.fill("[data-testid=\"login-captcha\"]", "it1knq")

    // 点击登录
    const loginButton = page.locator("[data-testid=\"login-submit\"]")
    await loginButton.click()

    // 验证错误提示
    await expect(page.locator("text=用户名或密码错误")).toBeVisible()

    // 验证验证码刷新
    await expect(page.locator("[data-testid=\"login-captcha-image\"]")).toBeVisible()
  })

  test("用户名不存在处理", async ({ page }) => {
    // 填写不存在的用户名
    await page.fill("[data-testid=\"login-username\"]", "nonexistentcompany")
    await page.fill("[data-testid=\"login-password\"]", "Test123456!")

    // 获取验证码
    const captchaImage = page.locator("[data-testid=\"login-captcha-image\"]")
    await captchaImage.click()
    await page.waitForTimeout(1000)

    await page.fill("[data-testid=\"login-captcha\"]", "it1knq")

    // 点击登录
    const loginButton = page.locator("[data-testid=\"login-submit\"]")
    await loginButton.click()

    // 验证错误提示
    await expect(page.locator("text=用户不存在")).toBeVisible()
  })

  test("验证码错误处理", async ({ page }) => {
    // 填写正确的用户名和密码
    await page.fill("[data-testid=\"login-username\"]", "testcompany")
    await page.fill("[data-testid=\"login-password\"]", "Test123456!")

    // 输入错误的验证码
    await page.fill("[data-testid=\"login-captcha\"]", "0000")

    // 点击登录
    const loginButton = page.locator("[data-testid=\"login-submit\"]")
    await loginButton.click()

    // 验证验证码错误提示
    await expect(page.locator("text=验证码错误")).toBeVisible()

    // 验证验证码刷新
    await expect(page.locator("[data-testid=\"login-captcha-image\"]")).toBeVisible()
  })

  test("必填字段验证", async ({ page }) => {
    // 不填写任何必填字段，直接点击登录
    const loginButton = page.locator("[data-testid=\"login-submit\"]")
    await loginButton.click()

    // 验证必填字段的错误提示
    await expect(page.locator("[data-testid=\"login-username-error\"]")).toBeVisible()
    await expect(page.locator("[data-testid=\"login-password-error\"]")).toBeVisible()
    await expect(page.locator("[data-testid=\"login-captcha-error\"]")).toBeVisible()
  })

  test("记住密码功能", async ({ page }) => {
    // 填写登录表单
    await page.fill("[data-testid=\"login-username\"]", "testcompany")
    await page.fill("[data-testid=\"login-password\"]", "Test123456!")

    // 勾选记住密码
    const rememberCheckbox = page.locator("[data-testid=\"login-remember\"]")
    await rememberCheckbox.check()

    // 获取验证码
    const captchaImage = page.locator("[data-testid=\"login-captcha-image\"]")
    await captchaImage.click()
    await page.waitForTimeout(1000)

    await page.fill("[data-testid=\"login-captcha\"]", "it1knq")

    // 点击登录
    const loginButton = page.locator("[data-testid=\"login-submit\"]")
    await loginButton.click()

    // 验证登录成功
    await page.waitForURL("/dashboard")

    // 退出登录
    await page.click("[data-testid=\"nav-logout\"]")
    await page.waitForURL("/login")

    // 验证用户名和密码被记住
    await expect(page.locator("[data-testid=\"login-username\"]")).toHaveValue("testcompany")
    await expect(page.locator("[data-testid=\"login-password\"]")).toHaveValue("Test123456!")
    await expect(rememberCheckbox).toBeChecked()
  })

  test("密码显示/隐藏功能", async ({ page }) => {
    // 填写密码
    await page.fill("[data-testid=\"login-password\"]", "Test123456!")

    // 检查密码字段默认是隐藏的
    const passwordInput = page.locator("[data-testid=\"login-password\"]")
    await expect(passwordInput).toHaveAttribute("type", "password")

    // 点击显示密码按钮
    const showPasswordButton = page.locator("[data-testid=\"login-show-password\"]")
    await showPasswordButton.click()

    // 验证密码现在可见
    await expect(passwordInput).toHaveAttribute("type", "text")

    // 再次点击隐藏密码
    await showPasswordButton.click()
    await expect(passwordInput).toHaveAttribute("type", "password")
  })

  test("验证码刷新功能", async ({ page }) => {
    // 获取验证码图片的初始状态
    const captchaImage = page.locator("[data-testid=\"login-captcha-image\"]")
    const initialSrc = await captchaImage.getAttribute("src")

    // 点击刷新验证码
    await captchaImage.click()
    await page.waitForTimeout(1000)

    // 验证验证码已刷新（src应该改变）
    const newSrc = await captchaImage.getAttribute("src")
    await expect(initialSrc).not.toBe(newSrc)
  })

  test("从注册页面跳转到登录页面", async ({ page }) => {
    // 先导航到注册页面
    await page.goto("/#/register")

    // 点击已有账号登录链接
    const loginLink = page.locator("[data-testid=\"register-login-link\"]")
    await loginLink.click()

    // 验证跳转到登录页面
    await expect(page).toHaveURL("/#/login")
    await expect(page.locator("[data-testid=\"login-username\"]")).toBeVisible()
  })

  test("角色检查 - 企业用户登录后显示企业功能", async ({ page }) => {
    // 填写登录表单
    await page.fill("[data-testid=\"login-username\"]", "testcompany")
    await page.fill("[data-testid=\"login-password\"]", "Test123456!")

    // 获取验证码
    const captchaImage = page.locator("[data-testid=\"login-captcha-image\"]")
    await captchaImage.click()
    await page.waitForTimeout(1000)

    await page.fill("[data-testid=\"login-captcha\"]", "it1knq")

    // 点击登录
    const loginButton = page.locator("[data-testid=\"login-submit\"]")
    await loginButton.click()

    // 验证登录成功
    await page.waitForURL("/dashboard")

    // 验证企业特有的功能可见
    await expect(page.locator("[data-testid=\"employer-dashboard-jobs\"]")).toBeVisible()
    await expect(page.locator("[data-testid=\"employer-dashboard-applications\"]")).toBeVisible()
    await expect(page.locator("[data-testid=\"employer-create-job-btn\"]")).toBeVisible()

    // 验证学生特有的功能不可见
    await expect(page.locator("[data-testid=\"student-dashboard-jobs\"]")).not.toBeVisible()
  })

  test("登录成功后的重定向", async ({ page }) => {
    // 填写登录表单
    await page.fill("[data-testid=\"login-username\"]", "testcompany")
    await page.fill("[data-testid=\"login-password\"]", "Test123456!")

    // 获取验证码
    const captchaImage = page.locator("[data-testid=\"login-captcha-image\"]")
    await captchaImage.click()
    await page.waitForTimeout(1000)

    await page.fill("[data-testid=\"login-captcha\"]", "it1knq")

    // 点击登录
    const loginButton = page.locator("[data-testid=\"login-submit\"]")
    await loginButton.click()

    // 验证重定向到企业仪表板
    await page.waitForURL("/#/dashboard")
    await expect(page).toHaveURL(/\/dashboard$/)
  })

  test("未授权访问保护页面", async ({ page }) => {
    // 尝试直接访问企业专用页面
    await page.goto("/#/profile/employer")

    // 验证被重定向到登录页面
    await expect(page).toHaveURL(/\/#\/login$/)
  })
})
