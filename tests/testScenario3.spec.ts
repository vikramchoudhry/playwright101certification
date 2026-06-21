import { test, expect, chromium } from '@playwright/test';

test('Test Scenario 3', async () => {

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
      "name": "Test scenario 3",
      "build": "Play101Build_Final",
      "w3c": true
    }
  }

  const browser = await chromium.connect({
    wsEndpoint: `wss://cdp.lambdatest.com/playwright?capabilities=${encodeURIComponent(JSON.stringify(capabilities))}`
  })

  const page = await browser.newPage()

  await page.goto('https://www.testmuai.com/selenium-playground/');

  await expect(page).toHaveTitle(/Selenium Grid Online | Run Selenium Test On Cloud/);

  await page.getByRole('link', { name: 'Input Form Submit' }).click()

  //Wait for page to load
  try {
    await page.waitForLoadState('networkidle', {
      timeout: 5000,
    });
  } catch {
    console.log('Network did not become idle within 5 seconds. Continuing...');
  }
  
  const nameField = page.getByRole('textbox', { name: 'name' });
  await page.getByRole('button', { name: 'Submit' }).click()

  //Validate failure message
  const errorMessage = await nameField.evaluate((el: HTMLInputElement) => el.validationMessage);
  expect(errorMessage).toContain('Please fill out this field');

  //Fill form
  await page.getByRole('textbox', { name: 'name' }).fill('Vikram')
  await page.getByRole('textbox', { name: 'email' }).fill('vikramchoudhry@abc.net')
  await page.getByRole('textbox', { name: 'password' }).fill('abcdef')
  await page.getByRole('textbox', { name: 'company' }).fill('ABC PTY LTD')
  await page.getByRole('textbox', { name: 'website' }).fill('mystuff.com.au')
  await page.locator("[name='country']").selectOption('United States')
  await page.getByPlaceholder('City').fill('My City')
  await page.getByPlaceholder('Address 1').fill('Address Line 1 here')
  await page.getByPlaceholder('Address 2').fill('Address Line 2 here')
  await page.getByPlaceholder('State').fill('My State')
  await page.getByRole('textbox', { name: 'zip' }).fill('1234')

  await page.getByRole('button', { name: 'Submit' }).click()

  //Validate success message
  const successMessage = await page.locator("[class='success-msg hidden']")
  await expect(successMessage).toHaveText('Thanks for contacting us, we will get back to you shortly.')
})

