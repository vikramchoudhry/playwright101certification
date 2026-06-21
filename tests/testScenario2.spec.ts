import { test, expect, chromium } from '@playwright/test';

test('Test Scenario 2', async () => {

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
      "name": "Test scenario 2",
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

  await page.getByRole('link', { name: 'Drag & Drop Sliders' }).click();

  //Wait for page to load
  try {
    await page.waitForLoadState('networkidle', {
      timeout: 5000,
    });
  } catch {
    console.log('Network did not become idle within 5 seconds. Continuing...');
  }

  const slider = page.locator('#slider3 input[type="range"]');

  const bBox = await slider.boundingBox();
  if (!bBox) throw new Error('Slider bounding box not found');

  const sliderMinRange = Number(await slider.getAttribute('min'));
  const sliderMaxRange = Number(await slider.getAttribute('max'));
  const targetValue = 95;
  const midPoint = sliderMinRange + (sliderMaxRange - sliderMinRange) / 2; // e.g. 50.5 for 1-100

  const widthPerUnit = bBox.width / (sliderMaxRange - sliderMinRange);
  const startY = bBox.y + bBox.height / 2;

  // Decide starting value: jump straight to midpoint if target is past it
  const currentValue = Number(await slider.inputValue());
  const jumpStartValue = targetValue > midPoint
    ? Math.ceil(midPoint) // land just after midpoint
    : currentValue;       // otherwise start from wherever it currently is

  const startX = bBox.x + widthPerUnit * (jumpStartValue - sliderMinRange);
  const targetX = bBox.x + widthPerUnit * (targetValue - sliderMinRange);

  console.log('jumpStartValue =', jumpStartValue, 'startX =', startX, 'targetX =', targetX);

  // Step 1: jump directly to the midpoint (single click, no stepping needed)
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  // small settle move so the browser registers the down+initial position
  await page.mouse.move(startX, startY);

  // Step 2: walk the rest of the way in 4px steps, polling value every 2nd step
  const pixelStep = 4;
  const pollEvery = 2; // only check inputValue() every Nth step to cut round trips
  const direction = targetX > startX ? 1 : -1;
  let x = startX;
  let iterations = 0;
  const maxIterations = Math.ceil(Math.abs(targetX - startX) / pixelStep) + 5;

  while (iterations < maxIterations) {
    iterations++;
    x += pixelStep * direction;

    if ((direction > 0 && x >= targetX) || (direction < 0 && x <= targetX)) {
      x = targetX;
    }

    await page.mouse.move(x, startY);

    const shouldPoll = iterations % pollEvery === 0 || x === targetX;

    if (shouldPoll) {
      const liveValue = Number(await slider.inputValue());
      console.log(`x=${x.toFixed(1)} value=${liveValue}`);
      if (liveValue === targetValue) break;
    } else {
      console.log(`x=${x.toFixed(1)} (skipped poll)`);
    }

    if (x === targetX) break;
  }

  await page.mouse.up();

  const finalValue = await slider.inputValue();
  console.log('Final value:', finalValue, 'iterations:', iterations);
  expect(Number(finalValue)).toBe(targetValue);

  const rangeValue = page.locator('#rangeSuccess')
  expect(rangeValue).toHaveText(String(targetValue))
})
