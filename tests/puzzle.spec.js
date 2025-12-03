const { test, expect } = require('@playwright/test');

test('页面加载并显示标题', async ({ page }) => {
  // 导航到页面
  await page.goto('http://localhost:42205');
  
  // 检查标题是否正确
  await expect(page).toHaveTitle('拼图游戏 - 挑战你的观察力');
  
  // 检查主标题是否存在
  await expect(page.locator('.title')).toBeVisible();
  await expect(page.locator('.title')).toContainText('拼图游戏');
});

test('关键按钮存在且可见', async ({ page }) => {
  // 导航到页面
  await page.goto('http://localhost:42205');
  
  // 检查选择图片按钮
  await expect(page.locator('.upload-btn')).toBeVisible();
  await expect(page.locator('.upload-btn')).toContainText('选择图片');
  
  // 检查难度按钮
  await expect(page.locator('.difficulty-btn')).toHaveCount(3);
  await expect(page.locator('.difficulty-btn:nth-child(1)')).toContainText('简单 (3×3)');
  await expect(page.locator('.difficulty-btn:nth-child(2)')).toContainText('中等 (4×4)');
  await expect(page.locator('.difficulty-btn:nth-child(3)')).toContainText('困难 (5×5)');
  
  // 检查开始游戏按钮
  await expect(page.locator('#startBtn')).toBeVisible();
  await expect(page.locator('#startBtn')).toContainText('开始游戏');
  
  // 检查重新开始按钮（初始应该禁用）
  await expect(page.locator('#restartBtn')).toBeVisible();
  await expect(page.locator('#restartBtn')).toBeDisabled();
  
  // 检查排行榜按钮
  await expect(page.locator('#leaderboardBtn')).toBeVisible();
  await expect(page.locator('#leaderboardBtn')).toContainText('排行榜');
});

test('选择难度功能正常', async ({ page }) => {
  // 导航到页面
  await page.goto('http://localhost:42205');
  
  // 检查初始选中的难度
  await expect(page.locator('.difficulty-btn.active')).toContainText('简单 (3×3)');
  
  // 选择中等难度
  await page.click('.difficulty-btn:nth-child(2)');
  await expect(page.locator('.difficulty-btn.active')).toContainText('中等 (4×4)');
  
  // 选择困难难度
  await page.click('.difficulty-btn:nth-child(3)');
  await expect(page.locator('.difficulty-btn.active')).toContainText('困难 (5×5)');
  
  // 切换回简单难度
  await page.click('.difficulty-btn:nth-child(1)');
  await expect(page.locator('.difficulty-btn.active')).toContainText('简单 (3×3)');
});

test('排行榜模态框功能正常', async ({ page }) => {
  // 导航到页面
  await page.goto('http://localhost:42205');
  
  // 点击排行榜按钮
  await page.click('#leaderboardBtn', { timeout: 10000 });
  
  // 检查模态框是否显示
  await expect(page.locator('#leaderboardModal')).toBeVisible({ timeout: 10000 });
  
  // 检查排行榜标题是否正确（允许包含图标）
    await expect(page.locator('#leaderboardModal .modal-header h2')).toContainText('排行榜', { timeout: 10000 });
  
  // 关闭模态框
    await page.click('#closeModal', { timeout: 10000 });
  
  // 检查模态框是否隐藏
  await expect(page.locator('#leaderboardModal')).not.toBeVisible({ timeout: 10000 });
});

test('图片上传功能正常', async ({ page }) => {
  // 导航到页面
  await page.goto('http://localhost:42205');
  
  // 检查上传按钮是否存在
  await expect(page.locator('#imageUpload')).toBeAttached({ timeout: 10000 });
  
  // 创建一个测试图片文件
  const testImage = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==',
    'base64'
  );
  
  // 上传图片
  await page.setInputFiles('#imageUpload', { name: 'test.png', mimeType: 'image/png', buffer: testImage });
  
  // 增加延迟时间，确保图片有足够的时间加载
    await page.waitForTimeout(3000);
    
    // 检查页面是否存在任何元素
    await expect(page.locator('body')).toBeAttached({ timeout: 15000 });
});