import path from "node:path"
import { expect, test } from "@playwright/test"

test.describe("企业用户资质认证流程", () => {
  test.beforeEach(async ({ page }) => {
    // 模拟登录获取token
    await page.goto("/#/login")
    await page.fill("[data-testid=\"login-username\"]", "testcompany")
    await page.fill("[data-testid=\"login-password\"]", "Test123456!")
    await page.fill("[data-testid=\"login-captcha\"]", "it1knq")
    await page.click("[data-testid=\"login-submit\"]")

    // 等待登录成功
    await page.waitForURL("/dashboard")

    // 导航到资质认证页面
    await page.goto("/#/profile/certificates")
  })

  test("查看资质认证状态页面", async ({ page }) => {
    // 等待页面加载完成
    await page.waitForSelector("[data-testid=\"certificates-submit-btn\"]")

    // 验证页面标题
    await expect(page.locator("text=我的资质证书")).toBeVisible()

    // 验证状态卡片显示
    await expect(page.locator("text=资质审核状态")).toBeVisible()
    await expect(page.locator("text=证书统计")).toBeVisible()
    await expect(page.locator("text=审核意见")).toBeVisible()

    // 验证操作按钮
    await expect(page.locator("[data-testid=\"certificates-submit-btn\"]")).toBeVisible()
    await expect(page.locator("[data-testid=\"certificates-refresh-btn\"]")).toBeVisible()

    // 验证表格列标题
    await expect(page.locator("text=证书名称")).toBeVisible()
    await expect(page.locator("text=证书类型")).toBeVisible()
    await expect(page.locator("text=审核状态")).toBeVisible()
    await expect(page.locator("text=审核意见")).toBeVisible()
    await expect(page.locator("text=描述")).toBeVisible()
    await expect(page.locator("text=操作")).toBeVisible()
  })

  test("首次提交资质证书", async ({ page }) => {
    // 等待页面加载完成
    await page.waitForSelector("[data-testid=\"certificates-submit-btn\"]")

    // 点击提交资质证书按钮
    await page.click("[data-testid=\"certificates-submit-btn\"]")

    // 验证对话框显示
    await expect(page.locator("[data-testid=\"certificates-form-name\"]")).toBeVisible()
    await expect(page.locator("text=提交资质证书")).toBeVisible()

    // 填写证书信息
    await page.fill("[data-testid=\"certificates-form-name\"]", "测试科技有限公司营业执照")

    // 选择证书类型
    await page.click("[data-testid=\"certificates-form-type\"]")
    await page.click("[data-testid=\"certificates-form-type-BUSINESS_LICENSE\"]")

    // 选择文件
    const testFilePath = path.join(__dirname, "test-files/business-license.pdf")

    // 创建文件上传
    const fileInput = page.locator("[data-testid=\"certificates-form-file-upload\"] input[type=\"file\"]")
    await fileInput.setInputFiles(testFilePath)

    // 填写描述
    await page.fill("[data-testid=\"certificates-form-description\"]", "公司营业执照扫描件，已加盖公章")

    // 提交表单
    await page.click("[data-testid=\"certificates-form-submit-btn\"]")

    // 验证提交成功
    await expect(page.locator("text=资质证书提交成功")).toBeVisible()

    // 验证对话框关闭
    await expect(page.locator("[data-testid=\"certificates-form-name\"]")).not.toBeVisible()

    // 验证表格中显示新提交的证书
    await expect(page.locator("text=测试科技有限公司营业执照")).toBeVisible()
    await expect(page.locator("text=营业执照")).toBeVisible()
  })

  test("编辑未通过的资质证书", async ({ page }) => {
    // 等待页面加载完成
    await page.waitForSelector("[data-testid=\"certificates-submit-btn\"]")

    // 查找未通过的证书
    const editButton = page.locator("[data-testid^=\"certificates-edit-\"]").first()
    if (await editButton.isVisible()) {
      await editButton.click()

      // 验证编辑对话框显示
      await expect(page.locator("[data-testid=\"certificates-form-name\"]")).toBeVisible()
      await expect(page.locator("text=编辑资质证书")).toBeVisible()

      // 修改证书信息
      await page.fill("[data-testid=\"certificates-form-name\"]", "更新后的营业执照")
      await page.fill("[data-testid=\"certificates-form-description\"]", "更新后的营业执照描述")

      // 提交修改
      await page.click("[data-testid=\"certificates-form-submit-btn\"]")

      // 验证更新成功
      await expect(page.locator("text=资质证书更新成功")).toBeVisible()
    }
  })

  test("删除未通过的资质证书", async ({ page }) => {
    // 等待页面加载完成
    await page.waitForSelector("[data-testid=\"certificates-submit-btn\"]")

    // 查找未通过的证书
    const deleteButton = page.locator("[data-testid^=\"certificates-delete-\"]").first()
    if (await deleteButton.isVisible()) {
      await deleteButton.click()

      // 确认删除
      await expect(page.locator("text=确定要删除该资质证书吗？")).toBeVisible()
      await page.locator("text=确定").click()

      // 验证删除成功
      await expect(page.locator("text=资质证书删除成功")).toBeVisible()
    }
  })

  test("文件类型验证", async ({ page }) => {
    // 等待页面加载完成
    await page.waitForSelector("[data-testid=\"certificates-submit-btn\"]")

    // 点击提交资质证书按钮
    await page.click("[data-testid=\"certificates-submit-btn\"]")

    // 尝试上传不支持的文件类型
    const invalidFilePath = path.join(__dirname, "test-files/invalid-file.exe")
    const fileInput = page.locator("[data-testid=\"certificates-form-file-upload\"] input[type=\"file\"]")
    await fileInput.setInputFiles(invalidFilePath)

    // 验证错误提示
    await expect(page.locator("text=只支持图片文件、PDF文件和Word文档")).toBeVisible()
  })

  test("文件大小限制验证", async ({ page }) => {
    // 等待页面加载完成
    await page.waitForSelector("[data-testid=\"certificates-submit-btn\"]")

    // 点击提交资质证书按钮
    await page.click("[data-testid=\"certificates-submit-btn\"]")

    // 尝试上传超过10MB的文件
    const largeFilePath = path.join(__dirname, "test-files/large-file.pdf")
    const fileInput = page.locator("[data-testid=\"certificates-form-file-upload\"] input[type=\"file\"]")
    await fileInput.setInputFiles(largeFilePath)

    // 验证错误提示
    await expect(page.locator("text=文件大小不能超过10MB")).toBeVisible()
  })

  test("必填字段验证", async ({ page }) => {
    // 等待页面加载完成
    await page.waitForSelector("[data-testid=\"certificates-submit-btn\"]")

    // 点击提交资质证书按钮
    await page.click("[data-testid=\"certificates-submit-btn\"]")

    // 直接提交而不填写必填字段
    await page.click("[data-testid=\"certificates-form-submit-btn\"]")

    // 验证必填字段错误提示
    await expect(page.locator("text=请填写必填字段")).toBeVisible()
  })

  test("证书类型选择功能", async ({ page }) => {
    // 等待页面加载完成
    await page.waitForSelector("[data-testid=\"certificates-submit-btn\"]")

    // 点击提交资质证书按钮
    await page.click("[data-testid=\"certificates-submit-btn\"]")

    // 打开证书类型下拉框
    await page.click("[data-testid=\"certificates-form-type\"]")

    // 验证所有证书类型选项可见
    await expect(page.locator("[data-testid=\"certificates-form-type-BUSINESS_LICENSE\"]")).toBeVisible()
    await expect(page.locator("[data-testid=\"certificates-form-type-TAX_REGISTRATION\"]")).toBeVisible()
    await expect(page.locator("[data-testid=\"certificates-form-type-ORGANIZATION_CODE\"]")).toBeVisible()
    await expect(page.locator("[data-testid=\"certificates-form-type-UNIFIED_SOCIAL_CREDIT_CODE\"]")).toBeVisible()
    await expect(page.locator("[data-testid=\"certificates-form-type-OTHER\"]")).toBeVisible()

    // 选择不同类型的证书
    await page.click("[data-testid=\"certificates-form-type-TAX_REGISTRATION\"]")
    await expect(page.locator("[data-testid=\"certificates-form-type\"]")).toHaveValue("TAX_REGISTRATION")

    // 再次选择
    await page.click("[data-testid=\"certificates-form-type\"]")
    await page.click("[data-testid=\"certificates-form-type-UNIFIED_SOCIAL_CREDIT_CODE\"]")
    await expect(page.locator("[data-testid=\"certificates-form-type\"]")).toHaveValue("UNIFIED_SOCIAL_CREDIT_CODE")
  })

  test("文件选择提示信息", async ({ page }) => {
    // 等待页面加载完成
    await page.waitForSelector("[data-testid=\"certificates-submit-btn\"]")

    // 点击提交资质证书按钮
    await page.click("[data-testid=\"certificates-submit-btn\"]")

    // 验证文件选择提示信息
    await expect(page.locator("text=支持图片文件、PDF文件和Word文档 (jpg, jpeg, png, pdf, doc, docx)，大小不超过10MB")).toBeVisible()
  })

  test("编辑模式文件为可选", async ({ page }) => {
    // 等待页面加载完成
    await page.waitForSelector("[data-testid=\"certificates-submit-btn\"]")

    // 查找现有证书进行编辑
    const editButton = page.locator("[data-testid^=\"certificates-edit-\"]").first()
    if (await editButton.isVisible()) {
      await editButton.click()

      // 验证编辑模式下文件不是必填
      await expect(page.locator("text=编辑时文件为选填，不选择则保持原文件不变")).toBeVisible()
    }
  })

  test("刷新功能", async ({ page }) => {
    // 等待页面加载完成
    await page.waitForSelector("[data-testid=\"certificates-submit-btn\"]")

    // 点击刷新按钮
    await page.click("[data-testid=\"certificates-refresh-btn\"]")

    // 验证页面刷新（表格重新加载）
    await expect(page.locator("[data-testid=\"certificates-submit-btn\"]")).toBeVisible()
  })

  test("空状态提示", async ({ page }) => {
    // 等待页面加载完成
    await page.waitForSelector("[data-testid=\"certificates-submit-btn\"]")

    // 检查是否有空状态提示
    const emptyState = page.locator("[data-testid=\"certificates-empty-submit-btn\"]")
    if (await emptyState.isVisible()) {
      await expect(page.locator("text=暂无资质证书")).toBeVisible()
      await expect(emptyState).toBeVisible()

      // 测试从空状态点击提交
      await emptyState.click()
      await expect(page.locator("[data-testid=\"certificates-form-name\"]")).toBeVisible()
    }
  })

  test("查看证书文件", async ({ page }) => {
    // 等待页面加载完成
    await page.waitForSelector("[data-testid=\"certificates-submit-btn\"]")

    // 查找有文件的证书
    const viewFileButton = page.locator("[data-testid^=\"certificates-view-file-\"]").first()
    if (await viewFileButton.isVisible()) {
      // 获取新页面句柄
      const [newPage] = await Promise.all([
        page.waitForEvent("popup"),
        viewFileButton.click()
      ])

      // 验证新页面打开
      await expect(newPage).toBeTruthy()

      // 关闭新页面
      await newPage.close()
    }
  })

  test("审核状态显示", async ({ page }) => {
    // 等待页面加载完成
    await page.waitForSelector("[data-testid=\"certificates-submit-btn\"]")

    // 验证不同审核状态的显示
    await expect(page.locator("text=待审核").first()).toBeVisible()

    // 检查已通过状态
    const approvedTag = page.locator(".el-tag--success")
    if (await approvedTag.isVisible()) {
      await expect(approvedTag).toHaveText(/已通过/)
    }

    // 检查已拒绝状态
    const rejectedTag = page.locator(".el-tag--danger")
    if (await rejectedTag.isVisible()) {
      await expect(rejectedTag).toHaveText(/已拒绝/)
    }
  })

  test("已通过证书的编辑和删除限制", async ({ page }) => {
    // 等待页面加载完成
    await page.waitForSelector("[data-testid=\"certificates-submit-btn\"]")

    // 查找已通过的证书行
    const rows = page.locator("el-table .el-table__row")
    const rowCount = await rows.count()

    for (let i = 0; i < rowCount; i++) {
      const row = rows.nth(i)
      const statusTag = row.locator(".el-tag--success")

      if (await statusTag.isVisible()) {
        // 验证已通过的证书没有编辑和删除按钮
        const editButton = row.locator("[data-testid^=\"certificates-edit-\"]")
        const deleteButton = row.locator("[data-testid^=\"certificates-delete-\"]")

        await expect(editButton).not.toBeVisible()
        await expect(deleteButton).not.toBeVisible()

        break
      }
    }
  })

  test("取消对话框操作", async ({ page }) => {
    // 等待页面加载完成
    await page.waitForSelector("[data-testid=\"certificates-submit-btn\"]")

    // 点击提交资质证书按钮
    await page.click("[data-testid=\"certificates-submit-btn\"]")

    // 填写部分信息
    await page.fill("[data-testid=\"certificates-form-name\"]", "测试证书")

    // 点击取消按钮
    await page.click("[data-testid=\"certificates-form-cancel-btn\"]")

    // 验证对话框关闭
    await expect(page.locator("[data-testid=\"certificates-form-name\"]")).not.toBeVisible()

    // 重新打开对话框，验证之前填写的信息没有保存
    await page.click("[data-testid=\"certificates-submit-btn\"]")
    await expect(page.locator("[data-testid=\"certificates-form-name\"]")).toHaveValue("")
  })

  test("证书统计显示", async ({ page }) => {
    // 等待页面加载完成
    await page.waitForSelector("[data-testid=\"certificates-submit-btn\"]")

    // 验证证书统计显示
    const statsCard = page.locator("text=证书统计")
    await expect(statsCard).toBeVisible()

    // 验证统计格式（X / Y）
    const statsValue = page.locator(".status-value").nth(1)
    const statsText = await statsValue.textContent()
    await expect(statsText).toMatch(/\d+ \/ \d+/)
  })

  test("审核意见显示", async ({ page }) => {
    // 等待页面加载完成
    await page.waitForSelector("[data-testid=\"certificates-submit-btn\"]")

    // 验证审核意见区域
    await expect(page.locator("text=审核意见")).toBeVisible()
    await expect(page.locator(".status-comment")).toBeVisible()
  })
})
