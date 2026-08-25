import { FrameLocator, Locator, Page, expect } from '@playwright/test';

export type CostRow = {
  Service: string;
  cost: number;
  percentage: number;
};

export class CostMonitoringPage {
  private page: Page;
  private app: FrameLocator;
  private downloadSection: Locator;
  private dataGrids: Locator;

  constructor(page: Page) {
    this.page = page;
    this.app = page.frameLocator('iframe[title="streamlitApp"]');

    this.downloadSection = this.app
      .locator('details > summary')
      .filter({ hasText: 'Download Service Breakdown Data' });

    this.dataGrids = this.app.locator(
      'div[data-testid="stDataFrame"] table[role="grid"]'
    );
  }

  async goto(): Promise<void> {
    await this.page.goto('/Cost_Monitoring', {
      waitUntil: 'domcontentloaded'
    });

    await expect(
      this.page.locator('iframe[title="streamlitApp"]')
    ).toBeVisible({ timeout: 30000 });

    await expect(this.downloadSection).toBeVisible({
      timeout: 30000
    });
  }

  async openServiceBreakdown(): Promise<void> {
    const details = this.downloadSection.locator('..');

    if ((await details.getAttribute('open')) === null) {
      await this.downloadSection.click();
    }

    await expect(details).toHaveAttribute('open', '');
  }

  async getServiceBreakdownRows(): Promise<CostRow[]> {
    await expect(this.dataGrids.first()).toHaveCount(1, {
      timeout: 30000
    });

    const costGrid = await this.findCostGrid();

    const headers = await costGrid
      .locator('thead th')
      .allTextContents();

    console.log('Headers:', headers);

    expect(headers).toEqual(
      expect.arrayContaining(['Service', 'cost'])
    );

    const rows = costGrid.locator('tbody tr');

    await expect(rows).toHaveCount(6);

    await this.scrollGridHorizontally(costGrid);

    await expect(rows.first().locator('td')).toHaveCount(4);

    const capturedRows: CostRow[] = [];

    for (let index = 0; index < await rows.count(); index++) {
      const cells = await rows
        .nth(index)
        .locator('td')
        .allTextContents();

      expect(cells).toHaveLength(4);

      const row: CostRow = {
        Service: cells[1].trim(),
        cost: Number(cells[2]),
        percentage: Number(cells[3])
      };

      expect(row.Service).not.toBe('');
      expect(Number.isFinite(row.cost)).toBeTruthy();
      expect(Number.isFinite(row.percentage)).toBeTruthy();

      capturedRows.push(row);

      console.log(`Row ${index + 1}:`, row);
    }

    return capturedRows;
  }

  private async findCostGrid(): Promise<Locator> {
    let costGrid = this.dataGrids.first();

    for (let index = 0; index < await this.dataGrids.count(); index++) {
      const grid = this.dataGrids.nth(index);

      const headers = (await grid
        .locator('thead th')
        .allTextContents())
        .map(header => header.trim());

      console.log(`Grid ${index + 1}:`, headers);

      if (
        headers.includes('Service') &&
        headers.includes('cost')
      ) {
        costGrid = grid;
        break;
      }
    }

    const headers = (await costGrid
      .locator('thead th')
      .allTextContents())
      .map(header => header.trim());

    expect(headers).toEqual(
      expect.arrayContaining(['Service', 'cost'])
    );

    return costGrid;
  }

  private async scrollGridHorizontally(
    costGrid: Locator
  ): Promise<void> {
    await costGrid
      .locator(
        'xpath=ancestor::div[contains(@class, "stDataFrame")]'
      )
      .locator('div.dvn-scroller.stDataFrameGlideDataEditor')
      .evaluate((element: HTMLElement) => {
        element.scrollLeft = element.scrollWidth;
      });
  }
}