import { test, expect } from '@playwright/test';
import { CostMonitoringPage, CostRow } from '../pages/CostMonitoringPage';

/**
 * Test Scenario: Validate service cost data between API and UI.
 *
 * Description:
 * Verify that service breakdown data from the API
 * is displayed correctly on the Cost Monitoring page.
 *
 * Test Flow:
 * 1. Get service breakdown data from the API.
 * 2. Validate API response and data.
 * 3. Open the Cost Monitoring page.
 * 4. Open the service breakdown section.
 * 5. Capture service data from the UI.
 * 6. Compare API data with UI data.
 */

test('validate cost data between API and UI', async ({ page, request }) => {

  const costDataUrl =
    'https://finops-demo.streamlit.app/~/+/media/7cdddbf6a3435f17a3faef9636d3a97d.json';

  // Get data from API
  const response = await request.get(costDataUrl);

  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('application/json');

  const apiRows: CostRow[] = await response.json();

  expect(apiRows).toHaveLength(6);

  // Validate API data
  for (const row of apiRows) {
    expect(row.Service).not.toBe('');
    expect(Number.isFinite(row.cost)).toBeTruthy();
    expect(Number.isFinite(row.percentage)).toBeTruthy();

    expect(row.cost).toBeGreaterThanOrEqual(0);
    expect(row.percentage).toBeGreaterThanOrEqual(0);
    expect(row.percentage).toBeLessThanOrEqual(100);
  }

  // Open Cost Monitoring page
  const costPage = new CostMonitoringPage(page);

  await costPage.goto();
  await costPage.openServiceBreakdown();

  // Get data from UI
  const uiRows = await costPage.getServiceBreakdownRows();

  expect(uiRows).toHaveLength(apiRows.length);

  // Compare API and UI data
  for (let i = 0; i < apiRows.length; i++) {

    expect(uiRows[i].Service).toBe(apiRows[i].Service);

    expect(uiRows[i].cost).toBeCloseTo(
      apiRows[i].cost,
      9
    );

    expect(uiRows[i].percentage).toBeCloseTo(
      apiRows[i].percentage,
      9
    );
  }
});