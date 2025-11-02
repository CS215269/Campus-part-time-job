import { expect, test } from "@playwright/test"

test.describe("企业用户个人信息完善流程", () => {
  test.beforeEach(async ({ page }) => {
    // 模拟登录获取token
    await page.goto("/#/login")
    await page.fill("[data-testid=\"login-username\"]", "testcompany")
    await page.fill("[data-testid=\"login-password\"]", "Test123456!")
    await page.fill("[data-testid=\"login-captcha\"]", "it1knq")
    await page.click("[data-testid=\"login-submit\"]")

    // 等待登录成功
    await page.waitForURL("/dashboard")

    // 导航到企业信息页面
    await page.goto("/#/profile/employer")
  })

  test("首次完善企业信息", async ({ page }) => {
    // 等待页面加载完成
    await page.waitForSelector("[data-testid=\"employer-profile-name\"]")

    // 验证页面处于编辑模式（首次访问时）
    const editButton = page.locator("[data-testid=\"employer-profile-edit-btn\"]")
    await expect(editButton).not.toBeVisible()

    // 填写企业基本信息
    await page.fill("[data-testid=\"employer-profile-name\"]", "测试科技有限公司")
    await page.fill("[data-testid=\"employer-profile-email\"]", "company@test.com")
    await page.fill("[data-testid=\"employer-profile-phone\"]", "13800138000")
    await page.fill("[data-testid=\"employer-profile-address\"]", "北京市海淀区中关村科技园A座101室")

    // 选择行业
    await page.click("[data-testid=\"employer-profile-industry\"]")
    await page.click("[data-testid=\"employer-profile-industry-internet\"]")

    // 填写企业介绍
    await page.fill("[data-testid=\"employer-profile-introduction\"]", "我们是一家专注于互联网技术服务的创新型企业，致力于为客户提供最优质的技术解决方案。公司成立于2020年，拥有专业的技术团队和丰富的项目经验。")

    // 填写官方网站
    await page.fill("[data-testid=\"employer-profile-website\"]", "https://www.testcompany.com")

    // 保存信息
    await page.click("[data-testid=\"employer-profile-save-btn\"]")

    // 验证保存成功
    await expect(page.locator("text=企业信息创建成功")).toBeVisible()

    // 验证表单处于只读模式
    await expect(page.locator("[data-testid=\"employer-profile-name\"]")).toBeDisabled()
    await expect(page.locator("[data-testid=\"employer-profile-edit-btn\"]")).toBeVisible()

    // 验证信息完成状态
    await expect(page.locator(".el-tag--success")).toBeVisible()
    await expect(page.locator(".el-tag--success")).toHaveText("已完善")

    // 验证进度条显示100%
    await expect(page.locator(".el-progress")).toBeVisible()
    await expect(page.locator(".el-progress")).toHaveAttribute("aria-valuenow", "100")
  })

  test("编辑已有企业信息", async ({ page }) => {
    // 等待页面加载完成
    await page.waitForSelector("[data-testid=\"employer-profile-name\"]")

    // 点击编辑按钮
    await page.click("[data-testid=\"employer-profile-edit-btn\"]")

    // 验证表单变为可编辑状态
    await expect(page.locator("[data-testid=\"employer-profile-name\"]")).toBeEnabled()
    await expect(page.locator("[data-testid=\"employer-profile-edit-btn\"]")).not.toBeVisible()

    // 修改企业信息
    await page.fill("[data-testid=\"employer-profile-name\"]", "测试科技集团有限公司")
    await page.fill("[data-testid=\"employer-profile-introduction\"]", "我们是一家专注于互联网技术服务的创新型企业，致力于为客户提供最优质的技术解决方案。公司成立于2020年，拥有专业的技术团队和丰富的项目经验。现因业务发展需要，诚邀各类人才加入。")

    // 保存修改
    await page.click("[data-testid=\"employer-profile-save-btn\"]")

    // 验证更新成功
    await expect(page.locator("text=企业信息更新成功")).toBeVisible()

    // 验证修改后的信息正确显示
    await expect(page.locator("[data-testid=\"employer-profile-name\"]")).toHaveValue("测试科技集团有限公司")
    await expect(page.locator("[data-testid=\"employer-profile-introduction\"]")).toHaveText(/诚邀各类人才加入/)
  })

  test("取消编辑功能", async ({ page }) => {
    // 等待页面加载完成
    await page.waitForSelector("[data-testid=\"employer-profile-name\"]")

    // 获取原始数据
    const originalName = await page.locator("[data-testid=\"employer-profile-name\"]").inputValue()
    const originalEmail = await page.locator("[data-testid=\"employer-profile-email\"]").inputValue()

    // 点击编辑按钮
    await page.click("[data-testid=\"employer-profile-edit-btn\"]")

    // 修改信息
    await page.fill("[data-testid=\"employer-profile-name\"]", "临时修改的名称")
    await page.fill("[data-testid=\"employer-profile-email\"]", "temp@test.com")

    // 点击取消按钮
    await page.click("[data-testid=\"employer-profile-cancel-btn\"]")

    // 验证数据恢复到原始状态
    await expect(page.locator("[data-testid=\"employer-profile-name\"]")).toHaveValue(originalName)
    await expect(page.locator("[data-testid=\"employer-profile-email\"]")).toHaveValue(originalEmail)

    // 验证表单恢复为只读模式
    await expect(page.locator("[data-testid=\"employer-profile-name\"]")).toBeDisabled()
    await expect(page.locator("[data-testid=\"employer-profile-edit-btn\"]")).toBeVisible()
  })

  test("必填字段验证", async ({ page }) => {
    // 等待页面加载完成
    await page.waitForSelector("[data-testid=\"employer-profile-name\"]")

    // 清空所有必填字段
    await page.fill("[data-testid=\"employer-profile-name\"]", "")
    await page.fill("[data-testid=\"employer-profile-email\"]", "")
    await page.fill("[data-testid=\"employer-profile-phone\"]", "")
    await page.fill("[data-testid=\"employer-profile-address\"]", "")

    // 清空行业选择
    await page.click("[data-testid=\"employer-profile-industry\"]")
    await page.click("[data-testid=\"employer-profile-industry-other\"]") // 先选择一个值
    await page.click("[data-testid=\"employer-profile-industry\"]")
    await page.press("[data-testid=\"employer-profile-industry\"]", "Delete") // 清空选择

    // 尝试保存
    await page.click("[data-testid=\"employer-profile-save-btn\"]")

    // 验证所有必填字段显示错误提示
    await expect(page.locator("text=请输入企业名称")).toBeVisible()
    await expect(page.locator("text=请输入企业邮箱")).toBeVisible()
    await expect(page.locator("text=请输入联系电话")).toBeVisible()
    await expect(page.locator("text=请输入企业地址")).toBeVisible()
    await expect(page.locator("text=请选择所属行业")).toBeVisible()
  })

  test("邮箱格式验证", async ({ page }) => {
    // 等待页面加载完成
    await page.waitForSelector("[data-testid=\"employer-profile-name\"]")

    // 点击编辑按钮
    await page.click("[data-testid=\"employer-profile-edit-btn\"]")

    // 输入无效的邮箱格式
    await page.fill("[data-testid=\"employer-profile-email\"]", "invalid-email")

    // 失去焦点触发验证
    await page.click("[data-testid=\"employer-profile-name\"]")

    // 验证邮箱格式错误提示
    await expect(page.locator("text=请输入正确的邮箱地址")).toBeVisible()

    // 修改为有效邮箱
    await page.fill("[data-testid=\"employer-profile-email\"]", "valid@test.com")

    // 验证错误提示消失
    await expect(page.locator("text=请输入正确的邮箱地址")).not.toBeVisible()
  })

  test("手机号格式验证", async ({ page }) => {
    // 等待页面加载完成
    await page.waitForSelector("[data-testid=\"employer-profile-name\"]")

    // 点击编辑按钮
    await page.click("[data-testid=\"employer-profile-edit-btn\"]")

    // 输入无效的手机号格式
    await page.fill("[data-testid=\"employer-profile-phone\"]", "12345")

    // 失去焦点触发验证
    await page.click("[data-testid=\"employer-profile-name\"]")

    // 验证手机号格式错误提示
    await expect(page.locator("text=请输入正确的手机号码")).toBeVisible()

    // 修改为有效手机号
    await page.fill("[data-testid=\"employer-profile-phone\"]", "13800138000")

    // 验证错误提示消失
    await expect(page.locator("text=请输入正确的手机号码")).not.toBeVisible()
  })

  test("企业名称长度验证", async ({ page }) => {
    // 等待页面加载完成
    await page.waitForSelector("[data-testid=\"employer-profile-name\"]")

    // 点击编辑按钮
    await page.click("[data-testid=\"employer-profile-edit-btn\"]")

    // 输入过短的企业名称
    await page.fill("[data-testid=\"employer-profile-name\"]", "A")

    // 失去焦点触发验证
    await page.click("[data-testid=\"employer-profile-email\"]")

    // 验证长度错误提示
    await expect(page.locator("text=企业名称长度在 2 到 50 个字符")).toBeVisible()

    // 输入过长的企业名称（超过50个字符）
    const longName = "A".repeat(51)
    await page.fill("[data-testid=\"employer-profile-name\"]", longName)

    // 失去焦点触发验证
    await page.click("[data-testid=\"employer-profile-email\"]")

    // 验证长度错误提示
    await expect(page.locator("text=企业名称长度在 2 到 50 个字符")).toBeVisible()

    // 输入正确长度的企业名称
    await page.fill("[data-testid=\"employer-profile-name\"]", "测试科技有限公司")

    // 验证错误提示消失
    await expect(page.locator("text=企业名称长度在 2 到 50 个字符")).not.toBeVisible()
  })

  test("行业选择功能", async ({ page }) => {
    // 等待页面加载完成
    await page.waitForSelector("[data-testid=\"employer-profile-name\"]")

    // 点击编辑按钮
    await page.click("[data-testid=\"employer-profile-edit-btn\"]")

    // 打开行业选择下拉框
    await page.click("[data-testid=\"employer-profile-industry\"]")

    // 验证所有行业选项可见
    await expect(page.locator("[data-testid=\"employer-profile-industry-internet\"]")).toBeVisible()
    await expect(page.locator("[data-testid=\"employer-profile-industry-education\"]")).toBeVisible()
    await expect(page.locator("[data-testid=\"employer-profile-industry-finance\"]")).toBeVisible()
    await expect(page.locator("[data-testid=\"employer-profile-industry-medical\"]")).toBeVisible()
    await expect(page.locator("[data-testid=\"employer-profile-industry-retail\"]")).toBeVisible()
    await expect(page.locator("[data-testid=\"employer-profile-industry-manufacturing\"]")).toBeVisible()
    await expect(page.locator("[data-testid=\"employer-profile-industry-service\"]")).toBeVisible()
    await expect(page.locator("[data-testid=\"employer-profile-industry-other\"]")).toBeVisible()

    // 选择"互联网/IT"行业
    await page.click("[data-testid=\"employer-profile-industry-internet\"]")

    // 验证选择成功
    await expect(page.locator("[data-testid=\"employer-profile-industry\"]")).toHaveValue("internet")

    // 再次打开下拉框，选择其他行业
    await page.click("[data-testid=\"employer-profile-industry\"]")
    await page.click("[data-testid=\"employer-profile-industry-education\"]")

    // 验证选择成功
    await expect(page.locator("[data-testid=\"employer-profile-industry\"]")).toHaveValue("education")
  })

  test("企业介绍字数限制", async ({ page }) => {
    // 等待页面加载完成
    await page.waitForSelector("[data-testid=\"employer-profile-name\"]")

    // 点击编辑按钮
    await page.click("[data-testid=\"employer-profile-edit-btn\"]")

    // 验证文本域的字数限制提示
    const textArea = page.locator("[data-testid=\"employer-profile-introduction\"]")
    await expect(textArea).toHaveAttribute("maxlength", "500")
    await expect(page.locator("[data-testid=\"employer-profile-introduction\"] + .el-input__count")).toBeVisible()

    // 输入接近500字符的内容
    const longText = "这是一段测试文本。".repeat(100) // 100 * 6 = 600字符，会被截断
    await page.fill("[data-testid=\"employer-profile-introduction\"]", longText)

    // 验证字数统计显示正确
    const currentText = await textArea.inputValue()
    await expect(currentText.length).toBeLessThanOrEqual(500)
  })

  test("官网URL验证（可选字段）", async ({ page }) => {
    // 等待页面加载完成
    await page.waitForSelector("[data-testid=\"employer-profile-name\"]")

    // 点击编辑按钮
    await page.click("[data-testid=\"employer-profile-edit-btn\"]")

    // 输入有效的官网URL
    await page.fill("[data-testid=\"employer-profile-website\"]", "https://www.company.com")

    // 保存信息
    await page.click("[data-testid=\"employer-profile-save-btn\"]")

    // 验证保存成功
    await expect(page.locator("text=企业信息更新成功")).toBeVisible()

    // 再次编辑，清空官网URL
    await page.click("[data-testid=\"employer-profile-edit-btn\"]")
    await page.fill("[data-testid=\"employer-profile-website\"]", "")

    // 保存信息（可选字段应该允许为空）
    await page.click("[data-testid=\"employer-profile-save-btn\"]")

    // 验证保存成功
    await expect(page.locator("text=企业信息更新成功")).toBeVisible()

    // 验证官网URL为空
    await expect(page.locator("[data-testid=\"employer-profile-website\"]")).toHaveValue("")
  })

  test("信息完善度状态显示", async ({ page }) => {
    // 等待页面加载完成
    await page.waitForSelector("[data-testid=\"employer-profile-name\"]")

    // 验证未完善状态的显示
    await expect(page.locator(".el-tag--warning")).toBeVisible()
    await expect(page.locator(".el-tag--warning")).toHaveText("未完善")

    // 验证进度条显示0%
    await expect(page.locator(".el-progress")).toBeVisible()
    await expect(page.locator(".el-progress")).toHaveAttribute("aria-valuenow", "0")

    // 填写所有必填字段
    await page.fill("[data-testid=\"employer-profile-name\"]", "测试科技有限公司")
    await page.fill("[data-testid=\"employer-profile-email\"]", "company@test.com")
    await page.fill("[data-testid=\"employer-profile-phone\"]", "13800138000")
    await page.fill("[data-testid=\"employer-profile-address\"]", "北京市海淀区中关村科技园")
    await page.click("[data-testid=\"employer-profile-industry\"]")
    await page.click("[data-testid=\"employer-profile-industry-internet\"]")

    // 保存信息
    await page.click("[data-testid=\"employer-profile-save-btn\"]")

    // 验证状态变更为已完善
    await expect(page.locator(".el-tag--success")).toBeVisible()
    await expect(page.locator(".el-tag--success")).toHaveText("已完善")

    // 验证进度条显示100%
    await expect(page.locator(".el-progress")).toBeVisible()
    await expect(page.locator(".el-progress")).toHaveAttribute("aria-valuenow", "100")
  })

  test("保存时显示加载状态", async ({ page }) => {
    // 等待页面加载完成
    await page.waitForSelector("[data-testid=\"employer-profile-name\"]")

    // 点击编辑按钮
    await page.click("[data-testid=\"employer-profile-edit-btn\"]")

    // 修改信息
    await page.fill("[data-testid=\"employer-profile-name\"]", "新公司名称")

    // 点击保存按钮
    await page.click("[data-testid=\"employer-profile-save-btn\"]")

    // 验证保存按钮显示加载状态
    await expect(page.locator("[data-testid=\"employer-profile-save-btn\"]")).toHaveAttribute("aria-disabled", "true")

    // 等待保存完成
    await expect(page.locator("[data-testid=\"employer-profile-save-btn\"]")).not.toHaveAttribute("aria-disabled", "true")
    await expect(page.locator("text=企业信息更新成功")).toBeVisible()
  })

  test("导航到其他页面后返回数据保持一致", async ({ page }) => {
    // 等待页面加载完成
    await page.waitForSelector("[data-testid=\"employer-profile-name\"]")

    // 获取原始数据
    const originalName = await page.locator("[data-testid=\"employer-profile-name\"]").inputValue()

    // 导航到其他页面
    await page.goto("/#/dashboard")
    await page.waitForSelector("[data-testid=\"employer-dashboard-jobs\"]")

    // 返回到企业信息页面
    await page.goto("/#/profile/employer")
    await page.waitForSelector("[data-testid=\"employer-profile-name\"]")

    // 验证数据保持一致
    await expect(page.locator("[data-testid=\"employer-profile-name\"]")).toHaveValue(originalName)
  })
})
