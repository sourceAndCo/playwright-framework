import { FrameLocator, Page, Locator, expect } from '@playwright/test';

export class OptimizationPage {

  readonly page: Page;
  readonly app: FrameLocator;

  readonly pageHeading: Locator;
  readonly totalPotentialSavings: Locator;
  readonly highPriorityItems: Locator;
  readonly quickWins: Locator;
  readonly annualSavings: Locator;

  readonly highPriorityTab: Locator;
  readonly quickWinsTab: Locator;
  readonly allRecommendationsTab: Locator;
  readonly implementationPlanTab: Locator;

  readonly refreshButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.app = page.frameLocator('iframe[title="streamlitApp"]');

    this.pageHeading = this.app.getByText(
      'Cost Optimization Recommendations',
      { exact: false }
    );

    this.totalPotentialSavings =
      this.app.getByText('Total Potential Savings');

    this.highPriorityItems =
      this.app.getByText('High Priority Items');

    this.quickWins =
      this.app.getByText('Quick Wins');

    this.annualSavings =
      this.app.getByText('Annual Savings');

    this.highPriorityTab =
      this.app.getByText('High Priority', { exact: true });

    this.quickWinsTab =
      this.app.getByText('Quick Wins', { exact: true });

    this.allRecommendationsTab =
      this.app.getByText('All Recommendations', { exact: true });

    this.implementationPlanTab =
      this.app.getByText('Implementation Plan', { exact: true });

    this.refreshButton =
      this.app.getByRole('button', {
        name: /Refresh Recommendations/i
      });
  }

  async goto() {
    await this.page.goto('/Optimization');
    await expect(this.pageHeading).toBeVisible();
  }

  async verifyPageLoaded() {
    await expect(this.pageHeading).toBeVisible();

    await expect(
      this.app.getByText('Optimization Recommendations')
    ).toBeVisible();
  }

  async verifyKPIs() {
    await expect(this.totalPotentialSavings).toBeVisible();
    await expect(this.highPriorityItems).toBeVisible();
    await expect(this.quickWins).toBeVisible();
    await expect(this.annualSavings).toBeVisible();
  }

  async clickHighPriorityTab() {
    await this.highPriorityTab.click();
  }

  async clickQuickWinsTab() {
    await this.quickWinsTab.click();
  }

  async clickAllRecommendationsTab() {
    await this.allRecommendationsTab.click();
  }

  async clickImplementationPlanTab() {
    await this.implementationPlanTab.click();
  }

  async refreshRecommendations() {
    await this.refreshButton.click();
  }
}