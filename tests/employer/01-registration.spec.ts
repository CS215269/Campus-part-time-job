import { expect, test } from "@playwright/test"

test.describe("企业用户注册流程", () => {
  test.beforeEach(async ({ page }) => {
    // 每次测试前导航到注册页面（使用 hash 路由格式）
    await page.goto("/#/register")
  })

  test("成功注册企业账户", async ({ page }) => {
    // 等待页面加载完成
    await page.waitForSelector("[data-testid=\"register-username\"]")

    // 填写注册表单
    await page.fill("[data-testid=\"register-username\"]", "testcompany")
    await page.fill("[data-testid=\"register-password\"]", "Test123456!")
    await page.fill("[data-testid=\"register-confirm-password\"]", "Test123456!")

    // 选择企业角色
    const employerRoleButton = page.locator(
      "[data-testid=\"register-role-section\"] [data-testid=\"register-role-employer\"]"
    )
    await employerRoleButton.click()

    // 模拟点击验证码图片（实际应用中需要手动处理验证码）
    const captchaImage = page.locator("[data-testid=\"register-captcha-image\"]")
    await captchaImage.click()

    // 等待验证码刷新
    await page.waitForTimeout(1000)

    // 录入验证码
    await page.fill("[data-testid=\"register-captcha\"]", "it1knq")

    // 同意协议
    const agreeCheckbox = page.locator("[data-testid=\"register-agree-checkbox\"]")
    if (!(await agreeCheckbox.isChecked())) {
      await agreeCheckbox.click()
    }

    // 提交注册
    const submitButton = page.locator("[data-testid=\"register-submit\"]")
    await submitButton.click()

    // 验证注册成功，跳转到登录页面
    await page.waitForURL("/#/login")
    await expect(page.locator("text=注册成功，请登录")).toBeVisible()
  })

  test("密码验证功能", async ({ page }) => {
    // 测试密码强度验证
    await page.fill("[data-testid=\"register-username\"]", "weakuser")
    await page.fill("[data-testid=\"register-password\"]", "123")

    // 检查密码强度提示
    const passwordStrength = page.locator("[data-testid=\"register-password-strength\"]")
    await expect(passwordStrength).toBeVisible()
    await expect(passwordStrength).toHaveText("弱")

    // 检查确认密码匹配验证
    await page.fill("[data-testid=\"register-confirm-password\"]", "123456")
    const confirmPasswordError = page.locator("[data-testid=\"register-confirm-password-error\"]")
    await expect(confirmPasswordError).toBeVisible()
  })

  test("用户名重复检测", async ({ page }) => {
    // 尝试注册已存在的用户名
    await page.fill("[data-testid=\"register-username\"]", "existingcompany")
    await page.fill("[data-testid=\"register-password\"]", "Test123456!")
    await page.fill("[data-testid=\"register-confirm-password\"]", "Test123456!")

    // 选择企业角色
    const employerRoleButton = page.locator(
      "[data-testid=\"register-role-section\"] [data-testid=\"register-role-employer\"]"
    )
    await employerRoleButton.click()

    await page.fill("[data-testid=\"register-captcha\"]", "it1knq")

    // 同意协议
    const agreeCheckbox = page.locator("[data-testid=\"register-agree-checkbox\"]")
    await agreeCheckbox.click()

    // 提交注册
    const submitButton = page.locator("[data-testid=\"register-submit\"]")
    await submitButton.click()

    // 检查错误提示
    await expect(page.locator("text=用户名已存在")).toBeVisible()
  })

  test("必填字段验证", async ({ page }) => {
    // 不填写任何必填字段，直接提交
    const submitButton = page.locator("[data-testid=\"register-submit\"]")
    await submitButton.click()

    // 验证所有必填字段的错误提示
    await expect(page.locator("[data-testid=\"register-username-error\"]")).toBeVisible()
    await expect(page.locator("[data-testid=\"register-password-error\"]")).toBeVisible()
    await expect(page.locator("[data-testid=\"register-confirm-password-error\"]")).toBeVisible()
    await expect(page.locator("[data-testid=\"register-captcha-error\"]")).toBeVisible()
  })

  test("验证码错误处理", async ({ page }) => {
    // 填写表单
    await page.fill("[data-testid=\"register-username\"]", "newcompany")
    await page.fill("[data-testid=\"register-password\"]", "Test123456!")
    await page.fill("[data-testid=\"register-confirm-password\"]", "Test123456!")

    // 选择企业角色
    const employerRoleButton = page.locator(
      "[data-testid=\"register-role-section\"] [data-testid=\"register-role-employer\"]"
    )
    await employerRoleButton.click()

    // 输入错误的验证码
    await page.fill("[data-testid=\"register-captcha\"]", "0000")

    // 同意协议
    const agreeCheckbox = page.locator("[data-testid=\"register-agree-checkbox\"]")
    await agreeCheckbox.click()

    // 提交注册
    const submitButton = page.locator("[data-testid=\"register-submit\"]")
    await submitButton.click()

    // 检查验证码错误提示
    await expect(page.locator("text=验证码错误")).toBeVisible()

    // 检查验证码是否刷新
    await expect(page.locator("[data-testid=\"register-captcha-image\"]")).toBeVisible()
  })

  test("协议同意验证", async ({ page }) => {
    // 填写表单但不同意协议
    await page.fill("[data-testid=\"register-username\"]", "agreecomp")
    await page.fill("[data-testid=\"register-password\"]", "Test123456!")
    await page.fill("[data-testid=\"register-confirm-password\"]", "Test123456!")

    // 选择企业角色
    const employerRoleButton = page.locator(
      "[data-testid=\"register-role-section\"] [data-testid=\"register-role-employer\"]"
    )
    await employerRoleButton.click()

    await page.fill("[data-testid=\"register-captcha\"]", "it1knq")

    // 提交注册（未勾选同意协议）
    const submitButton = page.locator("[data-testid=\"register-submit\"]")
    await submitButton.click()

    // 检查协议错误提示
    await expect(page.locator("text=请同意用户协议")).toBeVisible()
  })

  test("角色切换功能", async ({ page }) => {
    // 测试默认选中的是学生角色
    const studentRoleButton = page.locator(
      "[data-testid=\"register-role-section\"] [data-testid=\"register-role-student\"]"
    )
    await expect(studentRoleButton).toHaveClass(/selected/)

    // 切换到企业角色
    const employerRoleButton = page.locator(
      "[data-testid=\"register-role-section\"] [data-testid=\"register-role-employer\"]"
    )
    await employerRoleButton.click()

    // 验证企业角色被选中
    await expect(employerRoleButton).toHaveClass(/selected/)
    await expect(studentRoleButton).not.toHaveClass(/selected/)

    // 再切换回学生角色
    await studentRoleButton.click()
    await expect(studentRoleButton).toHaveClass(/selected/)
    await expect(employerRoleButton).not.toHaveClass(/selected/)
  })

  test("密码显示/隐藏功能", async ({ page }) => {
    // 填写密码
    await page.fill("[data-testid=\"register-password\"]", "Test123456!")

    // 检查密码字段默认是隐藏的
    const passwordInput = page.locator("[data-testid=\"register-password\"]")
    await expect(passwordInput).toHaveAttribute("type", "password")

    // 点击显示密码按钮
    const showPasswordButton = page.locator("[data-testid=\"register-show-password\"]")
    await showPasswordButton.click()

    // 验证密码现在可见
    await expect(passwordInput).toHaveAttribute("type", "text")

    // 再次点击隐藏密码
    await showPasswordButton.click()
    await expect(passwordInput).toHaveAttribute("type", "password")
  })

  test("从登录页面跳转到注册页面", async ({ page }) => {
    // 先导航到登录页面（使用 hash 路由格式）
    await page.goto("/#/login")

    // 点击注册链接
    const registerLink = page.locator("[data-testid=\"login-register-link\"]")
    await registerLink.click()

    // 验证跳转到注册页面
    await expect(page).toHaveURL("/#/register")
    await expect(page.locator("[data-testid=\"register-username\"]")).toBeVisible()
  })

  test("表单重置功能", async ({ page }) => {
    // 填写表单
    await page.fill("[data-testid=\"register-username\"]", "resetcomp")
    await page.fill("[data-testid=\"register-password\"]", "Test123456!")
    await page.fill("[data-testid=\"register-confirm-password\"]", "Test123456!")

    // 选择企业角色
    const employerRoleButton = page.locator(
      "[data-testid=\"register-role-section\"] [data-testid=\"register-role-employer\"]"
    )
    await employerRoleButton.click()

    // 点击重置按钮（如果有的话）
    const resetButton = page.locator("[data-testid=\"register-reset\"]")
    if (await resetButton.isVisible()) {
      await resetButton.click()

      // 验证表单被重置
      await expect(page.locator("[data-testid=\"register-username\"]")).toHaveValue("")
      await expect(page.locator("[data-testid=\"register-password\"]")).toHaveValue("")
      await expect(page.locator("[data-testid=\"register-confirm-password\"]")).toHaveValue("")
    }
  })
})
