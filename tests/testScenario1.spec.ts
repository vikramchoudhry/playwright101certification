import { test, expect, chromium } from '@playwright/test';

test('Test Scenario 1', async () => {

  const capabilities = {
    "browserName": "Chrome",
    "browserVersion": "dev",
    "LT:Options": {
      "username": "vikramchoudhry",
      "accessKey": "LT_Oi1iSpK5pKOg6qUlDDdGbvVRkzbDGPUk4YcbsPwNuIkaMfq",
      "platformName": "Windows 11",
      "visual": true,
      "video": true,
      "console": true,
      "network": true,
      "project": "Playwright Certification 101 LT_9540186",
      "selenium_version": "4.0.0",
      "name": "Test scenario 1",
      "build": "Play101Build_Final",
      "w3c": true
    }
  }

  const browser = await chromium.connect({
    wsEndpoint: `wss://cdp.lambdatest.com/playwright?capabilities=${encodeURIComponent(JSON.stringify(capabilities))}`
  })

  const page = await browser.newPage()

  await page.goto('https://www.testmuai.com/selenium-playground/');

  await page.getByRole('link', { name: 'Simple Form Demo' }).click()
  await expect(page).toHaveURL(/simple-form-demo/)

  try {
    await page.waitForLoadState('networkidle', {
      timeout: 5000,
    });
  } catch {
    console.log('Network did not become idle within 5 seconds. Continuing...');
  }

  const welcomeText = 'Welcome to TestMu AI'
  const targetTextBox = page.getByPlaceholder('Please enter your Message')
  const checkValueButton = page.getByRole('button', { name: 'Get Checked Value' })

  //Actions
  await targetTextBox.fill(welcomeText)
  await expect(targetTextBox).toHaveValue(welcomeText);
  await checkValueButton.click()

  //Assertions
  const messageLocator = page.locator('#message')
  await expect(messageLocator).toHaveText(welcomeText)
});
